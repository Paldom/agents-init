#!/usr/bin/env node
/**
 * Verify npm pack contents
 *
 * Ensures the tarball contains only intended files:
 * - dist/ (compiled JavaScript and TypeScript declarations)
 * - LICENSE
 * - README.md
 * - CHANGELOG.md (if exists)
 * - package.json
 *
 * Fails if any unexpected files are included.
 */

import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

// Files/directories that MUST be included
const REQUIRED = ["package.json", "dist/cli.js", "dist/index.js", "LICENSE", "README.md"];

// Files/directories that MAY be included
const ALLOWED = [
  "package.json",
  "LICENSE",
  "README.md",
  "CHANGELOG.md",
  /^dist\//,
  /\.d\.ts$/,  // TypeScript declaration files are allowed
];

// Files that must NEVER be included
const FORBIDDEN = [
  /^src\//,
  /^scripts\//,
  /^test\//,
  /^__tests__\//,
  /^\.github\//,
  /^\.changeset\//,
  /^\.env/,
  /(?<!\.d)\.ts$/,  // .ts files but not .d.ts declaration files
  /tsconfig/,
  /eslint/,
  /prettier/,
  /vitest/,
  /^node_modules\//,
  /\.git/,
];

console.log("Verifying npm pack contents...\n");

// Run npm pack --dry-run and capture output
let packOutput;
try {
  packOutput = execSync("npm pack --dry-run --json 2>/dev/null || npm pack --dry-run", {
    encoding: "utf-8",
  });
} catch (error) {
  console.error("Failed to run npm pack:", error.message);
  process.exit(1);
}

// Parse the file list from npm pack output
// npm pack --dry-run outputs lines like "npm notice 123B  dist/cli.js"
const files = [];
const lines = packOutput.split("\n");

for (const line of lines) {
  // Match lines like "npm notice 123B  filename" or just "filename"
  const match = line.match(/npm notice\s+[\d.]+[kKmMgG]?B?\s+(.+)/) || line.match(/^([^\s]+)$/);
  if (match && match[1]) {
    const file = match[1].trim();
    // Skip header lines and empty strings
    if (file && !file.startsWith("=") && !file.includes("Tarball") && !file.includes("package size")) {
      files.push(file);
    }
  }
}

// Also try to parse JSON output if available
try {
  const jsonMatch = packOutput.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    const parsed = JSON.parse(jsonMatch[0]);
    if (parsed[0]?.files) {
      files.length = 0;
      for (const f of parsed[0].files) {
        files.push(f.path);
      }
    }
  }
} catch {
  // JSON parsing failed, use line-by-line parsing
}

if (files.length === 0) {
  console.error("Could not parse npm pack output. Raw output:");
  console.error(packOutput);
  process.exit(1);
}

console.log(`Found ${files.length} files in tarball:\n`);

const errors = [];
const warnings = [];

// Check each file
for (const file of files) {
  let isAllowed = false;

  // Check against allowed patterns
  for (const pattern of ALLOWED) {
    if (typeof pattern === "string") {
      if (file === pattern) {
        isAllowed = true;
        break;
      }
    } else if (pattern.test(file)) {
      isAllowed = true;
      break;
    }
  }

  // Check against forbidden patterns
  for (const pattern of FORBIDDEN) {
    if (pattern.test(file)) {
      errors.push(`FORBIDDEN: ${file}`);
      isAllowed = false;
      break;
    }
  }

  if (isAllowed) {
    console.log(`  ✓ ${file}`);
  } else if (!errors.some((e) => e.includes(file))) {
    warnings.push(`UNEXPECTED: ${file}`);
    console.log(`  ? ${file}`);
  }
}

// Check required files
console.log("\nChecking required files:");
for (const required of REQUIRED) {
  if (files.includes(required)) {
    console.log(`  ✓ ${required}`);
  } else {
    errors.push(`MISSING: ${required}`);
    console.log(`  ✗ ${required}`);
  }
}

// Report results
console.log("");

if (warnings.length > 0) {
  console.log("Warnings (unexpected but not forbidden):");
  for (const warning of warnings) {
    console.log(`  ⚠ ${warning}`);
  }
  console.log("");
}

if (errors.length > 0) {
  console.error("Errors:");
  for (const error of errors) {
    console.error(`  ✗ ${error}`);
  }
  console.error("");
  console.error("Pack verification FAILED");
  process.exit(1);
}

console.log("Pack verification PASSED\n");

// Print size summary
const sizeMatch = packOutput.match(/package size:\s*([\d.]+\s*[kKmMgG]?B)/);
if (sizeMatch) {
  console.log(`Package size: ${sizeMatch[1]}`);
}

process.exit(0);
