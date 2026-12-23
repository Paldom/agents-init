import { existsSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, renameSync, statSync, unlinkSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { homedir, platform } from "node:os";
import { randomBytes } from "node:crypto";

/**
 * Ensure a directory exists, creating it recursively if needed
 */
export function ensureDir(dirPath: string): void {
  if (!existsSync(dirPath)) {
    mkdirSync(dirPath, { recursive: true });
  }
}

/** Backups live here. The folder ignores itself, so a backup is never committed. */
export const BACKUP_DIR = ".agents-init-backup";

/**
 * Create a backup of a file if it exists
 */
export function backupFile(filePath: string): string | null {
  if (!existsSync(filePath)) {
    return null;
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = join(dirname(filePath), BACKUP_DIR);
  ensureDir(backupDir);
  writeFileSync(join(backupDir, ".gitignore"), "*\n");
  const backupPath = join(backupDir, `${basename(filePath)}.${timestamp}`);
  copyFileSync(filePath, backupPath);
  return backupPath;
}

/**
 * Normalize line endings to LF for cross-platform consistency
 */
export function normalizeLF(content: string): string {
  return content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

/**
 * Generate a unique temporary file path in the same directory as target
 * This ensures atomic rename will work (same filesystem)
 */
function getTempPath(targetPath: string): string {
  const dir = dirname(targetPath);
  const randomSuffix = randomBytes(8).toString("hex");
  return join(dir, `.tmp.${randomSuffix}`);
}

/**
 * Atomic write: write to temp file then rename
 * This prevents partial writes on crash/interrupt
 */
export function atomicWriteFile(filePath: string, content: string): void {
  ensureDir(dirname(filePath));

  // Normalize line endings to LF for consistency
  const normalizedContent = normalizeLF(content);

  const tempPath = getTempPath(filePath);

  try {
    // Write to temp file, keeping the permissions of the file it replaces
    const mode = existsSync(filePath) ? statSync(filePath).mode & 0o777 : undefined;
    writeFileSync(tempPath, normalizedContent, { encoding: "utf-8", mode });

    // Atomic rename
    renameSync(tempPath, filePath);
  } catch (error) {
    // Clean up temp file on failure
    try {
      if (existsSync(tempPath)) {
        unlinkSync(tempPath);
      }
    } catch {
      // Ignore cleanup errors
    }
    throw error;
  }
}

/**
 * Safely write a file, creating directories and optionally backing up existing
 * Uses atomic write (temp + rename) to prevent partial writes
 */
export function safeWriteFile(
  filePath: string,
  content: string,
  options: { backup?: boolean; atomic?: boolean } = {}
): { backupPath?: string } {
  const result: { backupPath?: string } = {};

  ensureDir(dirname(filePath));

  if (options.backup) {
    const backupPath = backupFile(filePath);
    if (backupPath) {
      result.backupPath = backupPath;
    }
  }

  // Default to atomic writes for safety
  if (options.atomic !== false) {
    atomicWriteFile(filePath, content);
  } else {
    writeFileSync(filePath, normalizeLF(content), "utf-8");
  }

  return result;
}

/**
 * Write a file this tool owns. A file that is already there stays as it is;
 * with `force` it is backed up first and then replaced.
 */
export function writeOwned(
  filePath: string,
  content: string,
  options: { force: boolean; dryRun: boolean }
): { action: "create" | "replace" | "keep"; backupPath?: string } {
  if (!existsSync(filePath)) {
    if (!options.dryRun) safeWriteFile(filePath, content);
    return { action: "create" };
  }
  if (!options.force) return { action: "keep" };
  if (options.dryRun) return { action: "replace" };
  return { action: "replace", ...safeWriteFile(filePath, content, { backup: true }) };
}

/**
 * Read a file if it exists, return null otherwise
 */
export function readFileIfExists(filePath: string): string | null {
  try {
    return readFileSync(filePath, "utf-8");
  } catch {
    return null;
  }
}

/**
 * Parse JSON safely, return null on failure
 */
export function parseJsonSafe<T>(content: string): T | null {
  try {
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

/**
 * Deep merge two objects
 */
export function deepMerge<T extends Record<string, unknown>>(
  target: T,
  source: Partial<T>
): T {
  const result = { ...target };

  for (const key of Object.keys(source) as (keyof T)[]) {
    const sourceValue = source[key];
    const targetValue = target[key];

    if (
      sourceValue !== undefined &&
      typeof sourceValue === "object" &&
      sourceValue !== null &&
      !Array.isArray(sourceValue) &&
      typeof targetValue === "object" &&
      targetValue !== null &&
      !Array.isArray(targetValue)
    ) {
      result[key] = deepMerge(
        targetValue as Record<string, unknown>,
        sourceValue as Record<string, unknown>
      ) as T[keyof T];
    } else if (sourceValue !== undefined) {
      result[key] = sourceValue as T[keyof T];
    }
  }

  return result;
}

/**
 * Get relative path from root
 */
export function getRelativePath(rootDir: string, filePath: string): string {
  return relative(rootDir, filePath);
}

/**
 * Check if a path is inside another path
 */
export function isPathInside(parentPath: string, childPath: string): boolean {
  const rel = relative(parentPath, childPath);
  return !rel.startsWith("..") && !rel.startsWith("/");
}

/**
 * Expand ~ to home directory in paths
 */
export function expandPath(inputPath: string): string {
  if (inputPath.startsWith("~/")) {
    return join(homedir(), inputPath.slice(2));
  }
  return inputPath;
}

/**
 * Truncate a string with ellipsis
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 3)}...`;
}

/**
 * Format a list for display
 */
export function formatList(items: string[], maxItems = 5): string {
  if (items.length <= maxItems) {
    return items.join(", ");
  }
  const shown = items.slice(0, maxItems);
  const remaining = items.length - maxItems;
  return `${shown.join(", ")} (+${remaining} more)`;
}

/**
 * Deduplicate an array while preserving order
 */
export function dedupe<T>(arr: T[]): T[] {
  return [...new Set(arr)];
}

/**
 * Sleep for a given number of milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Run a command and capture output (using child_process)
 *
 * SECURITY: Uses spawn with shell: false by default to prevent shell injection.
 * Arguments are passed directly to the process, not interpreted by a shell.
 */
export async function runCommand(
  command: string,
  args: string[],
  options: {
    cwd?: string;
    env?: Record<string, string | undefined>;
    timeout?: number;
    shell?: boolean;
  } = {}
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  const { spawn } = await import("node:child_process");

  return new Promise((resolve) => {
    // Default to shell: false for security (no shell injection)
    // Only use shell: true when explicitly requested
    const useShell = options.shell ?? false;

    const proc = spawn(command, args, {
      cwd: options.cwd,
      env: { ...process.env, ...options.env },
      shell: useShell,
      timeout: options.timeout,
      // No stdin: a child that asks a question must fail instead of hanging
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";

    proc.stdout?.on("data", (data) => {
      stdout += data.toString();
    });

    proc.stderr?.on("data", (data) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      resolve({ stdout, stderr, exitCode: code ?? 1 });
    });

    proc.on("error", (err) => {
      resolve({ stdout, stderr: err.message, exitCode: 1 });
    });
  });
}

/**
 * Check if a command exists in PATH
 * Cross-platform: uses 'where' on Windows, 'which' on Unix
 */
export async function commandExists(command: string): Promise<boolean> {
  const isWindows = platform() === "win32";
  const checkCommand = isWindows ? "where" : "which";

  try {
    const { exitCode } = await runCommand(checkCommand, [command], {
      timeout: 5000,
      shell: isWindows, // Windows 'where' needs shell
    });
    return exitCode === 0;
  } catch {
    return false;
  }
}

/**
 * Format bytes to human readable
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}
