import { execFile, execFileSync } from "node:child_process";
import { chmodSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * scripts/backup.sh is what the weekly workflow runs (#27): dump the database, encrypt it, leave only the encrypted file.
 * Tested with a stand-in pg_dump on PATH, so no real database is touched. The point of most tests: no plaintext dump is
 * ever left behind, in any outcome, and a missing secret or a failed dump fails the run.
 */
const SCRIPT = "scripts/backup.sh";
const PASS = "correct horse battery staple 9";
const MARKER = "SECRET-ROW-4f9a1c";

/** A directory with a fake pg_dump that prints the given text (or fails). */
function fakeBin(body: string, exitCode = 0) {
  const bin = mkdtempSync(join(tmpdir(), "bin-"));
  const file = join(bin, "pg_dump");
  writeFileSync(file, `#!/usr/bin/env bash\ncat <<'DUMP'\n${body}\nDUMP\nexit ${exitCode}\n`);
  chmodSync(file, 0o755);
  return bin;
}
const GOOD = `CREATE TABLE public.profiles (id uuid);\nCOPY public.profiles (id) FROM stdin;\n${MARKER}\n\\.`;

function run(env: Record<string, string>, bin: string) {
  const out = mkdtempSync(join(tmpdir(), "out-"));
  return new Promise<{ code: number | null; text: string; out: string }>((resolve) => {
    execFile(
      "bash",
      [SCRIPT],
      { env: { PATH: `${bin}:${process.env.PATH ?? ""}`, HOME: process.env.HOME ?? "", BACKUP_OUT_DIR: out, ...env } as unknown as NodeJS.ProcessEnv },
      (error, stdout, stderr) => resolve({ code: error ? (typeof error.code === "number" ? error.code : 1) : 0, text: `${stdout}${stderr}`, out }),
    );
  });
}

const decrypt = (file: string, pass: string) =>
  execFileSync("gpg", ["--batch", "--pinentry-mode", "loopback", "--passphrase", pass, "--decrypt", file], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

describe("backup script", () => {
  it("fails and names every missing secret, without printing any value, and writes nothing", async () => {
    const r = await run({}, fakeBin(GOOD));
    expect(r.code).toBe(1);
    expect(r.text).toContain("BACKUP_DATABASE_URL");
    expect(r.text).toContain("BACKUP_PASSPHRASE");
    expect(readdirSync(r.out)).toEqual([]);
  });

  it("fails when only one secret is set", async () => {
    const r = await run({ BACKUP_PASSPHRASE: PASS }, fakeBin(GOOD));
    expect(r.code).toBe(1);
    expect(r.text).toContain("BACKUP_DATABASE_URL");
    expect(r.text).not.toContain("BACKUP_PASSPHRASE is missing");
  });

  it("leaves exactly one encrypted file: no plaintext in it, none beside it, and only the passphrase opens it", async () => {
    const r = await run({ BACKUP_DATABASE_URL: "postgresql://u:dbpass-123@db.example.test:5432/postgres", BACKUP_PASSPHRASE: PASS }, fakeBin(GOOD));
    expect(r.code).toBe(0);
    const files = readdirSync(r.out);
    expect(files).toHaveLength(1);
    expect(files[0]!).toMatch(/^pixeljobs-\d{8}T\d{6}Z\.sql\.gpg$/);
    const path = join(r.out, files[0]!);
    expect(readFileSync(path).includes(MARKER)).toBe(false);
    expect(readFileSync(path).includes("CREATE TABLE")).toBe(false);
    expect(decrypt(path, PASS)).toContain(MARKER);
    expect(() => decrypt(path, "not the passphrase")).toThrow();
    expect(r.text).not.toContain(PASS);
    expect(r.text).not.toContain("dbpass-123");
  });

  it("restores into a database with triggers off, so profiles are not created twice", async () => {
    const r = await run({ BACKUP_DATABASE_URL: "postgresql://x", BACKUP_PASSPHRASE: PASS }, fakeBin(GOOD));
    const sql = decrypt(join(r.out, readdirSync(r.out)[0]!), PASS);
    expect(sql).toMatch(/set session_replication_role = replica;/i);
  });

  it("fails and leaves nothing behind when pg_dump fails", async () => {
    const r = await run({ BACKUP_DATABASE_URL: "postgresql://x", BACKUP_PASSPHRASE: PASS }, fakeBin(GOOD, 1));
    expect(r.code).not.toBe(0);
    expect(readdirSync(r.out)).toEqual([]);
  });

  it("fails and leaves nothing behind when the dump holds no tables", async () => {
    const r = await run({ BACKUP_DATABASE_URL: "postgresql://x", BACKUP_PASSPHRASE: PASS }, fakeBin("-- nothing here"));
    expect(r.code).not.toBe(0);
    expect(r.text).toMatch(/no tables|empty/i);
    expect(readdirSync(r.out)).toEqual([]);
  });
});
