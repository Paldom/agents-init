import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { existsSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomBytes } from "node:crypto";
import {
  ensureDir,
  normalizeLF,
  atomicWriteFile,
  safeWriteFile,
  readFileIfExists,
  parseJsonSafe,
  deepMerge,
  truncate,
  formatList,
  dedupe,
  formatBytes,
} from "../utils.js";

describe("utils", () => {
  let testDir: string;

  beforeEach(() => {
    // Create a unique temp directory for each test
    testDir = join(tmpdir(), `agents-init-test-${randomBytes(8).toString("hex")}`);
    mkdirSync(testDir, { recursive: true });
  });

  afterEach(() => {
    // Clean up
    try {
      rmSync(testDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors
    }
  });

  describe("ensureDir", () => {
    it("should create nested directories", () => {
      const nested = join(testDir, "a", "b", "c");
      expect(existsSync(nested)).toBe(false);

      ensureDir(nested);
      expect(existsSync(nested)).toBe(true);
    });

    it("should not throw if directory exists", () => {
      expect(() => ensureDir(testDir)).not.toThrow();
    });
  });

  describe("normalizeLF", () => {
    it("should convert CRLF to LF", () => {
      expect(normalizeLF("foo\r\nbar\r\n")).toBe("foo\nbar\n");
    });

    it("should convert CR to LF", () => {
      expect(normalizeLF("foo\rbar\r")).toBe("foo\nbar\n");
    });

    it("should preserve LF", () => {
      expect(normalizeLF("foo\nbar\n")).toBe("foo\nbar\n");
    });

    it("should handle mixed line endings", () => {
      expect(normalizeLF("a\r\nb\rc\n")).toBe("a\nb\nc\n");
    });
  });

  describe("atomicWriteFile", () => {
    it("should write file atomically", () => {
      const filePath = join(testDir, "atomic.txt");
      const content = "test content\n";

      atomicWriteFile(filePath, content);

      expect(existsSync(filePath)).toBe(true);
      expect(readFileSync(filePath, "utf-8")).toBe(content);
    });

    it("should normalize line endings", () => {
      const filePath = join(testDir, "normalized.txt");

      atomicWriteFile(filePath, "foo\r\nbar\r\n");

      expect(readFileSync(filePath, "utf-8")).toBe("foo\nbar\n");
    });

    it("should create parent directories", () => {
      const filePath = join(testDir, "nested", "dir", "file.txt");

      atomicWriteFile(filePath, "content");

      expect(existsSync(filePath)).toBe(true);
    });

    it("should overwrite existing file", () => {
      const filePath = join(testDir, "overwrite.txt");
      writeFileSync(filePath, "old content");

      atomicWriteFile(filePath, "new content");

      expect(readFileSync(filePath, "utf-8")).toBe("new content");
    });
  });

  describe("safeWriteFile", () => {
    it("should write file with atomic write by default", () => {
      const filePath = join(testDir, "safe.txt");

      safeWriteFile(filePath, "content");

      expect(readFileSync(filePath, "utf-8")).toBe("content");
    });

    it("should create backup when requested", () => {
      const filePath = join(testDir, "backup.txt");
      writeFileSync(filePath, "original");

      const result = safeWriteFile(filePath, "updated", { backup: true });

      expect(result.backupPath).toBeDefined();
      expect(existsSync(result.backupPath!)).toBe(true);
      expect(readFileSync(result.backupPath!, "utf-8")).toBe("original");
      expect(readFileSync(filePath, "utf-8")).toBe("updated");
    });

    it("should not create backup if file does not exist", () => {
      const filePath = join(testDir, "new-file.txt");

      const result = safeWriteFile(filePath, "content", { backup: true });

      expect(result.backupPath).toBeUndefined();
    });
  });

  describe("readFileIfExists", () => {
    it("should return content if file exists", () => {
      const filePath = join(testDir, "exists.txt");
      writeFileSync(filePath, "content");

      expect(readFileIfExists(filePath)).toBe("content");
    });

    it("should return null if file does not exist", () => {
      const filePath = join(testDir, "does-not-exist.txt");

      expect(readFileIfExists(filePath)).toBeNull();
    });
  });

  describe("parseJsonSafe", () => {
    it("should parse valid JSON", () => {
      expect(parseJsonSafe('{"key": "value"}')).toEqual({ key: "value" });
    });

    it("should return null for invalid JSON", () => {
      expect(parseJsonSafe("not json")).toBeNull();
    });

    it("should return null for empty string", () => {
      expect(parseJsonSafe("")).toBeNull();
    });
  });

  describe("deepMerge", () => {
    it("should merge shallow objects", () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = deepMerge({ a: 1, b: 2 } as any, { b: 3, c: 4 } as any);
      expect(result).toEqual({ a: 1, b: 3, c: 4 });
    });

    it("should merge nested objects", () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = deepMerge(
        { a: { x: 1, y: 2 } } as any,
        { a: { y: 3, z: 4 } } as any
      );
      expect(result).toEqual({ a: { x: 1, y: 3, z: 4 } });
    });

    it("should not mutate original objects", () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const target = { a: 1 } as any;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const source = { b: 2 } as any;

      deepMerge(target, source);

      expect(target).toEqual({ a: 1 });
      expect(source).toEqual({ b: 2 });
    });

    it("should handle arrays (replace, not merge)", () => {
      const result = deepMerge({ a: [1, 2] }, { a: [3, 4, 5] });
      expect(result).toEqual({ a: [3, 4, 5] });
    });
  });

  describe("truncate", () => {
    it("should not truncate short strings", () => {
      expect(truncate("hello", 10)).toBe("hello");
    });

    it("should truncate long strings with ellipsis", () => {
      expect(truncate("hello world", 8)).toBe("hello...");
    });

    it("should handle edge case of exact length", () => {
      expect(truncate("hello", 5)).toBe("hello");
    });
  });

  describe("formatList", () => {
    it("should format short lists", () => {
      expect(formatList(["a", "b", "c"])).toBe("a, b, c");
    });

    it("should truncate long lists", () => {
      expect(formatList(["a", "b", "c", "d", "e", "f", "g"])).toBe(
        "a, b, c, d, e (+2 more)"
      );
    });

    it("should respect custom max items", () => {
      expect(formatList(["a", "b", "c", "d", "e"], 2)).toBe("a, b (+3 more)");
    });
  });

  describe("dedupe", () => {
    it("should remove duplicates", () => {
      expect(dedupe([1, 2, 2, 3, 3, 3])).toEqual([1, 2, 3]);
    });

    it("should preserve order", () => {
      expect(dedupe(["c", "a", "b", "a", "c"])).toEqual(["c", "a", "b"]);
    });

    it("should handle empty arrays", () => {
      expect(dedupe([])).toEqual([]);
    });
  });

  describe("formatBytes", () => {
    it("should format bytes", () => {
      expect(formatBytes(0)).toBe("0 B");
      expect(formatBytes(100)).toBe("100 B");
      expect(formatBytes(1024)).toBe("1 KB");
      expect(formatBytes(1536)).toBe("1.5 KB");
      expect(formatBytes(1048576)).toBe("1 MB");
    });
  });
});
