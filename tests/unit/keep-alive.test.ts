import { execFile } from "node:child_process";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";

/**
 * scripts/keep-alive.sh is what the daily workflow runs (#26): request the site, make one light Supabase read.
 * Tested against a local server standing in for both, so no real project is touched.
 */
const SCRIPT = "scripts/keep-alive.sh";
let server: Server | undefined;
afterEach(() => new Promise<void>((done) => (server ? server.close(() => done()) : done())));

function run(env: Record<string, string>) {
  return new Promise<{ code: number | null; out: string }>((resolve) => {
    execFile("bash", [SCRIPT], { env: { KEEP_ALIVE_RETRIES: "0", ...env, PATH: process.env.PATH ?? "" } as unknown as NodeJS.ProcessEnv }, (error, stdout, stderr) => {
      resolve({ code: error ? (typeof error.code === "number" ? error.code : 1) : 0, out: `${stdout}${stderr}` });
    });
  });
}

async function fake(handler: (url: string, apikey: string | undefined) => number) {
  const seen: { url: string; apikey?: string }[] = [];
  server = createServer((req, res) => {
    const apikey = req.headers.apikey as string | undefined;
    seen.push({ url: req.url ?? "", apikey });
    res.statusCode = handler(req.url ?? "", apikey);
    res.end("[]");
  });
  await new Promise<void>((r) => server!.listen(0, "127.0.0.1", r));
  return { base: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, seen };
}

describe("keep-alive script", () => {
  it("fails and names every missing setting, without printing any value", async () => {
    const r = await run({});
    expect(r.code).toBe(1);
    expect(r.out).toContain("SITE_URL");
    expect(r.out).toContain("SUPABASE_URL");
    expect(r.out).toContain("SUPABASE_PUBLISHABLE_KEY");
    const partial = await run({ SITE_URL: "http://127.0.0.1:1", SUPABASE_URL: "http://127.0.0.1:1", SUPABASE_PUBLISHABLE_KEY: "" });
    expect(partial.code).toBe(1);
    expect(partial.out).toContain("SUPABASE_PUBLISHABLE_KEY");
    expect(partial.out).not.toContain("SITE_URL is missing");
  });

  it("requests the site and makes one small read with the publishable key", async () => {
    const { base, seen } = await fake(() => 200);
    const r = await run({ SITE_URL: base, SUPABASE_URL: base, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test" });
    expect(r.code).toBe(0);
    expect(seen.some((s) => s.url.startsWith("/en"))).toBe(true);
    const read = seen.find((s) => s.url.startsWith("/rest/v1/"));
    expect(read?.url).toMatch(/limit=1/);
    expect(read?.apikey).toBe("sb_publishable_test");
    expect(r.out).not.toContain("sb_publishable_test");
  });

  it("fails when the site or the database read does not answer 2xx", async () => {
    const siteDown = await fake((url) => (url.startsWith("/en") ? 503 : 200));
    const a = await run({ SITE_URL: siteDown.base, SUPABASE_URL: siteDown.base, SUPABASE_PUBLISHABLE_KEY: "k" });
    expect(a.code).toBe(1);
    expect(a.out).toMatch(/site/i);
    await new Promise<void>((r) => server!.close(() => r()));
    const dbDown = await fake((url) => (url.startsWith("/rest/") ? 401 : 200));
    const b = await run({ SITE_URL: dbDown.base, SUPABASE_URL: dbDown.base, SUPABASE_PUBLISHABLE_KEY: "k" });
    expect(b.code).toBe(1);
    expect(b.out).toMatch(/supabase/i);
  });
});
