/**
 * Signed-in tests create real accounts, Jobs and Services, and staff approval makes them public. They must therefore
 * never run against the live project. This runs once before the suite and refuses to start a signed-in run unless:
 *   1. E2E_SUPABASE_URL names the separate test project, and it is not the live project, and
 *   2. the app being tested really is built for that project (checked in the browser bundle, not just the variable).
 * Runs without E2E_PASSWORD (the public suite) are not signed in and are left alone.
 */
import type { FullConfig } from "@playwright/test";

/** The live project's reference. Signed-in tests must never touch it. */
export const LIVE_PROJECT_REF = "qguhqutloktoxbkgjhty";

export class UnsafeTestTargetError extends Error {}

/** Pure decision, unit-tested: may a signed-in run use this declared test URL? Returns the reason it may not, or null. */
export function refuseDeclaredTarget(testUrl: string | undefined): string | null {
  if (!testUrl) return "E2E_SUPABASE_URL is not set. Signed-in tests only run against the separate test project (see docs/testing.md).";
  if (testUrl.includes(LIVE_PROJECT_REF)) return "E2E_SUPABASE_URL is the LIVE project. Signed-in tests never run against it.";
  let host: string;
  try {
    host = new URL(testUrl).host;
  } catch {
    return "E2E_SUPABASE_URL is not a valid URL.";
  }
  return host.endsWith(".supabase.co") ? null : "E2E_SUPABASE_URL is not a Supabase project URL.";
}

export function isSignedInRun(env: Record<string, string | undefined>): boolean {
  return Object.keys(env).some((k) => k.startsWith("E2E_") && k.endsWith("_EMAIL")) || Boolean(env.E2E_EMAIL) || Boolean(env.E2E_PASSWORD);
}

/**
 * Asks the running app whether it is built for a Supabase host. The app's image endpoint only accepts hosts listed
 * in its build-time configuration (next.config.ts lists the one Supabase host it was built with), and answers
 * 400 "not allowed" for any other. So this reads the app's real configuration, not just an environment variable.
 */
async function appAcceptsHost(base: string, host: string): Promise<boolean> {
  const url = `${base}/_next/image?url=${encodeURIComponent(`https://${host}/storage/v1/object/public/media/x.png`)}&w=64&q=75`;
  const res = await fetch(url);
  const body = await res.text();
  return !(res.status === 400 && /not allowed/i.test(body));
}

export default async function globalSetup(config: FullConfig) {
  if (!isSignedInRun(process.env)) return;
  const declared = refuseDeclaredTarget(process.env.E2E_SUPABASE_URL);
  if (declared) throw new UnsafeTestTargetError(`Refusing to run signed-in tests: ${declared}`);

  const base = config.projects[0]?.use.baseURL ?? `http://localhost:${process.env.E2E_PORT ?? 3100}`;
  const testHost = new URL(process.env.E2E_SUPABASE_URL as string).host;
  if (await appAcceptsHost(base, `${LIVE_PROJECT_REF}.supabase.co`)) {
    throw new UnsafeTestTargetError(`Refusing to run signed-in tests: the app at ${base} is built for the LIVE project. Rebuild it with .env.test.local (scripts/e2e-signed-in.sh does this).`);
  }
  if (!(await appAcceptsHost(base, testHost))) {
    throw new UnsafeTestTargetError(`Refusing to run signed-in tests: the app at ${base} is not built for the test project ${testHost}.`);
  }
}
