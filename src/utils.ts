import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

/** Backups live here. The folder ignores itself, so a backup is never committed. */
export const BACKUP_DIR = ".agents-init-backup";

function backupFile(filePath: string): void {
  const backupDir = join(dirname(filePath), BACKUP_DIR);
  mkdirSync(backupDir, { recursive: true });
  writeFileSync(join(backupDir, ".gitignore"), "*\n");
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  copyFileSync(filePath, join(backupDir, `${basename(filePath)}.${timestamp}`));
}

/**
 * Write a file in one step, so an interrupted run leaves the old version and
 * not half of the new one. The permissions of an existing file are kept, and a
 * symbolic link stays a link: its target is written, so nothing is copied.
 */
export function safeWriteFile(path: string, content: string, options: { backup?: boolean } = {}): void {
  const exists = existsSync(path);
  const filePath = exists ? realpathSync(path) : path;
  mkdirSync(dirname(filePath), { recursive: true });
  if (exists && options.backup) backupFile(filePath);

  const tempPath = join(dirname(filePath), `.tmp.${randomBytes(8).toString("hex")}`);
  try {
    writeFileSync(tempPath, content.replace(/\r\n?/g, "\n"), {
      mode: exists ? statSync(filePath).mode & 0o777 : undefined,
    });
    renameSync(tempPath, filePath);
  } catch (error) {
    rmSync(tempPath, { force: true });
    throw error;
  }
}

/**
 * Write a file this tool owns. A file that is already there stays as it is;
 * with `force` it is backed up first and then replaced.
 */
export function writeOwned(
  filePath: string,
  content: string,
  options: { force: boolean; dryRun: boolean }
): "create" | "replace" | "keep" {
  const exists = existsSync(filePath);
  if (exists && !options.force) return "keep";
  if (!options.dryRun) safeWriteFile(filePath, content, { backup: exists });
  return exists ? "replace" : "create";
}

/** Read a file, or return null when it does not exist. Any other problem is an error. */
export function readFileIfExists(filePath: string): string | null {
  try {
    return readFileSync(filePath, "utf-8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/** Run a command without a shell and collect its output */
export function runCommand(
  command: string,
  args: string[],
  options: { cwd: string; env?: Record<string, string>; timeout: number }
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return new Promise((resolve) => {
    const proc = spawn(command, args, {
      cwd: options.cwd,
      env: { ...process.env, ...options.env },
      timeout: options.timeout,
      // No stdin: a child that asks a question must fail instead of hanging
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    proc.stdout.on("data", (data) => (stdout += data));
    proc.stderr.on("data", (data) => (stderr += data));
    proc.on("close", (code) => resolve({ stdout, stderr, exitCode: code ?? 1 }));
    proc.on("error", (error) => resolve({ stdout, stderr: error.message, exitCode: 1 }));
  });
}
