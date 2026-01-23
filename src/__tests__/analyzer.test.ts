import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { existsSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomBytes } from "node:crypto";
import { analyzeRepo, isSecretFile } from "../analyzer/index.js";

describe("analyzer", () => {
  let testDir: string;

  beforeEach(() => {
    // Create a unique temp directory for each test
    testDir = join(
      tmpdir(),
      `agents-init-analyzer-test-${randomBytes(8).toString("hex")}`
    );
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

  describe("isSecretFile", () => {
    it("should detect .env files", () => {
      expect(isSecretFile(".env")).toBe(true);
      expect(isSecretFile(".env.local")).toBe(true);
      expect(isSecretFile(".env.production")).toBe(true);
      expect(isSecretFile("path/to/.env")).toBe(true);
    });

    it("should detect private keys", () => {
      expect(isSecretFile("server.pem")).toBe(true);
      expect(isSecretFile("private.key")).toBe(true);
      expect(isSecretFile("id_rsa")).toBe(true);
      expect(isSecretFile("id_rsa.pub")).toBe(true);
      expect(isSecretFile("id_ecdsa")).toBe(true);
      expect(isSecretFile("id_ed25519")).toBe(true);
      expect(isSecretFile("path/to/id_rsa")).toBe(true);
    });

    it("should detect credential files", () => {
      expect(isSecretFile("credentials.json")).toBe(true);
      expect(isSecretFile("aws_credentials")).toBe(true);
      expect(isSecretFile("service-credentials.json")).toBe(true);
    });

    it("should detect secret files", () => {
      expect(isSecretFile("secrets.yaml")).toBe(true);
      expect(isSecretFile("app.secret.json")).toBe(true);
      expect(isSecretFile("db.secrets.yml")).toBe(true);
    });

    it("should detect terraform state files", () => {
      expect(isSecretFile("terraform.tfstate")).toBe(true);
      expect(isSecretFile("terraform.tfstate.backup")).toBe(true);
      expect(isSecretFile("prod.tfvars")).toBe(true);
    });

    it("should detect token files", () => {
      expect(isSecretFile("github.token")).toBe(true);
      expect(isSecretFile("api.token")).toBe(true);
    });

    it("should detect certificate files", () => {
      expect(isSecretFile("cert.p12")).toBe(true);
      expect(isSecretFile("keystore.pfx")).toBe(true);
      expect(isSecretFile("app.keystore")).toBe(true);
      expect(isSecretFile("server.jks")).toBe(true);
    });

    it("should detect SSH key files", () => {
      expect(isSecretFile("user.ppk")).toBe(true);
    });

    it("should NOT flag regular source files", () => {
      expect(isSecretFile("index.ts")).toBe(false);
      expect(isSecretFile("package.json")).toBe(false);
      expect(isSecretFile("README.md")).toBe(false);
      expect(isSecretFile("src/app.tsx")).toBe(false);
      expect(isSecretFile("config.json")).toBe(false);
      expect(isSecretFile(".gitignore")).toBe(false);
    });

    it("should be case-insensitive", () => {
      expect(isSecretFile(".ENV")).toBe(true);
      expect(isSecretFile("ID_RSA")).toBe(true);
      expect(isSecretFile("Server.PEM")).toBe(true);
    });
  });

  describe("analyzeRepo", () => {
    it("should analyze a simple Node.js project", async () => {
      // Create a simple project structure
      writeFileSync(
        join(testDir, "package.json"),
        JSON.stringify({
          name: "test-project",
          dependencies: {
            express: "^4.18.0",
          },
          devDependencies: {
            typescript: "^5.0.0",
          },
        })
      );
      writeFileSync(join(testDir, "package-lock.json"), "{}");
      writeFileSync(
        join(testDir, "tsconfig.json"),
        JSON.stringify({ compilerOptions: {} })
      );
      mkdirSync(join(testDir, "src"));
      writeFileSync(join(testDir, "src", "index.ts"), "console.log('hello');");

      const profile = await analyzeRepo({ root: testDir });

      expect(profile.packageManagers).toContain("npm");
      expect(profile.languages).toContain("typescript");
      expect(profile.dependencies).toContain("express");
      expect(profile.devDependencies).toContain("typescript");
      expect(profile.configFiles).toContain("tsconfig.json");
      expect(profile.frameworkHints).toContain("express");
    });

    it("should exclude secret files from analysis", async () => {
      // Create project with secret files
      writeFileSync(
        join(testDir, "package.json"),
        JSON.stringify({ name: "test" })
      );
      writeFileSync(join(testDir, ".env"), "SECRET=value");
      writeFileSync(join(testDir, "id_rsa"), "private key content");
      writeFileSync(
        join(testDir, "credentials.json"),
        JSON.stringify({ key: "value" })
      );
      writeFileSync(join(testDir, "index.ts"), "code");

      const profile = await analyzeRepo({ root: testDir });

      // Secret files should NOT be in the files list
      expect(profile.files).not.toContain(".env");
      expect(profile.files).not.toContain("id_rsa");
      expect(profile.files).not.toContain("credentials.json");

      // Regular files should be included
      expect(profile.files).toContain("index.ts");
      expect(profile.files).toContain("package.json");
    });

    it("should detect package managers correctly", async () => {
      // npm
      writeFileSync(
        join(testDir, "package.json"),
        JSON.stringify({ name: "test" })
      );
      writeFileSync(join(testDir, "package-lock.json"), "{}");

      let profile = await analyzeRepo({ root: testDir });
      expect(profile.packageManagers).toContain("npm");

      // Clean up and test yarn
      rmSync(join(testDir, "package-lock.json"));
      writeFileSync(join(testDir, "yarn.lock"), "");

      profile = await analyzeRepo({ root: testDir });
      expect(profile.packageManagers).toContain("yarn");

      // Clean up and test pnpm
      rmSync(join(testDir, "yarn.lock"));
      writeFileSync(join(testDir, "pnpm-lock.yaml"), "");

      profile = await analyzeRepo({ root: testDir });
      expect(profile.packageManagers).toContain("pnpm");
    });

    it("should detect languages from file extensions", async () => {
      writeFileSync(
        join(testDir, "package.json"),
        JSON.stringify({ name: "test" })
      );
      mkdirSync(join(testDir, "src"));
      writeFileSync(join(testDir, "src", "index.ts"), "");
      writeFileSync(join(testDir, "src", "utils.js"), "");

      const profile = await analyzeRepo({ root: testDir });

      expect(profile.languages).toContain("typescript");
      expect(profile.languages).toContain("javascript");
    });

    it("should analyze directory structure", async () => {
      writeFileSync(
        join(testDir, "package.json"),
        JSON.stringify({ name: "test" })
      );
      mkdirSync(join(testDir, "src"));
      writeFileSync(join(testDir, "src", "index.ts"), "");

      const profile = await analyzeRepo({ root: testDir });

      // Check that directoryStructure is populated
      expect(profile.directoryStructure).toBeDefined();
      expect(typeof profile.directoryStructure.hasSrc).toBe("boolean");
      expect(typeof profile.directoryStructure.hasMonorepo).toBe("boolean");
    });

    it("should handle non-existent package.json gracefully", async () => {
      // Just create a simple file, no package.json
      writeFileSync(join(testDir, "index.ts"), "console.log('hello');");

      const profile = await analyzeRepo({ root: testDir });

      expect(profile.packageManagers).toEqual([]);
      expect(profile.dependencies).toEqual([]);
      expect(profile.devDependencies).toEqual([]);
    });

    it("should respect maxFiles limit", async () => {
      writeFileSync(
        join(testDir, "package.json"),
        JSON.stringify({ name: "test" })
      );

      // Create many files
      mkdirSync(join(testDir, "src"));
      for (let i = 0; i < 100; i++) {
        writeFileSync(join(testDir, "src", `file${i}.ts`), "");
      }

      const profile = await analyzeRepo({ root: testDir, maxFiles: 10 });

      expect(profile.files.length).toBeLessThanOrEqual(10);
    });

    it("should detect CI/CD configuration", async () => {
      writeFileSync(
        join(testDir, "package.json"),
        JSON.stringify({ name: "test" })
      );
      mkdirSync(join(testDir, ".github", "workflows"), { recursive: true });
      writeFileSync(join(testDir, ".github", "workflows", "ci.yml"), "");

      const profile = await analyzeRepo({ root: testDir });

      expect(profile.cicdHints).toContain("github-actions");
    });

    it("should detect testing frameworks", async () => {
      writeFileSync(
        join(testDir, "package.json"),
        JSON.stringify({
          name: "test",
          devDependencies: {
            vitest: "^1.0.0",
          },
        })
      );

      const profile = await analyzeRepo({ root: testDir });

      expect(profile.testingHints).toContain("vitest");
    });

    it("should be deterministic on repeated runs", async () => {
      writeFileSync(
        join(testDir, "package.json"),
        JSON.stringify({
          name: "test",
          dependencies: { react: "^18.0.0" },
        })
      );
      mkdirSync(join(testDir, "src"));
      writeFileSync(join(testDir, "src", "index.tsx"), "");
      writeFileSync(join(testDir, "src", "App.tsx"), "");

      const profile1 = await analyzeRepo({ root: testDir });
      const profile2 = await analyzeRepo({ root: testDir });

      // Results should be identical
      expect(profile1.languages).toEqual(profile2.languages);
      expect(profile1.dependencies).toEqual(profile2.dependencies);
      expect(profile1.frameworkHints).toEqual(profile2.frameworkHints);
      expect(profile1.configFiles).toEqual(profile2.configFiles);
    });
  });
});
