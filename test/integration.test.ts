import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { analyzeRepo } from "../src/analyzer/index.js";
import { tagRepo } from "../src/tagger/index.js";
import { selectItems } from "../src/selector/index.js";
import { getCombinedCatalog } from "../src/catalog/index.js";
import type { Tag } from "../src/tags.js";

const FIXTURES_DIR = resolve(import.meta.dirname, "fixtures");

describe("integration tests", () => {
  describe("simple-node-project fixture", () => {
    const fixtureDir = resolve(FIXTURES_DIR, "simple-node-project");

    it("should analyze the project correctly", async () => {
      const profile = await analyzeRepo({ root: fixtureDir });

      expect(profile.dependencies).toContain("express");
      expect(profile.devDependencies).toContain("typescript");
      expect(profile.configFiles).toContain("tsconfig.json");
      expect(profile.frameworkHints).toContain("express");
    });

    it("should detect appropriate tags", async () => {
      const profile = await analyzeRepo({ root: fixtureDir });
      const tags = await tagRepo({ profile, useClaude: false });

      const tagNames = tags.tags.map((t) => t.tag);

      // Node/Express project should be detected
      expect(tagNames).toContain("express");
      expect(tagNames).toContain("node");
      expect(tagNames).toContain("javascript");
    });

    it("should select relevant items from catalog", async () => {
      const profile = await analyzeRepo({ root: fixtureDir });
      const tags = await tagRepo({ profile, useClaude: false });
      const catalog = getCombinedCatalog();

      const selections = selectItems({
        tags,
        catalog,
        minScore: 0.3,
      });

      // Should select backend-related items
      const selectedTags = new Set<Tag>();
      for (const skill of selections.skills) {
        for (const tag of skill.matchedTags) {
          selectedTags.add(tag);
        }
      }

      // Express project should have backend-related selections
      expect(
        selectedTags.has("express") ||
          selectedTags.has("node") ||
          selectedTags.has("typescript") ||
          selectedTags.has("backend")
      ).toBe(true);
    });
  });

  describe("typescript-react-project fixture", () => {
    const fixtureDir = resolve(FIXTURES_DIR, "typescript-react-project");

    it("should analyze the project correctly", async () => {
      const profile = await analyzeRepo({ root: fixtureDir });

      expect(profile.dependencies).toContain("next");
      expect(profile.dependencies).toContain("react");
      expect(profile.dependencies).toContain("tailwindcss");
      expect(profile.devDependencies).toContain("typescript");
      expect(profile.devDependencies).toContain("vitest");
      expect(profile.devDependencies).toContain("prisma");
      expect(profile.frameworkHints).toContain("next");
      expect(profile.frameworkHints).toContain("react");
    });

    it("should detect appropriate tags", async () => {
      const profile = await analyzeRepo({ root: fixtureDir });
      const tags = await tagRepo({ profile, useClaude: false });

      const tagNames = tags.tags.map((t) => t.tag);

      expect(tagNames).toContain("typescript");
      expect(tagNames).toContain("react");
      expect(tagNames).toContain("next");
      expect(tagNames).toContain("tailwind");
    });

    it("should select frontend-focused items", async () => {
      const profile = await analyzeRepo({ root: fixtureDir });
      const tags = await tagRepo({ profile, useClaude: false });
      const catalog = getCombinedCatalog();

      const selections = selectItems({
        tags,
        catalog,
        minScore: 0.3,
      });

      // Should have frontend-related selections
      const allMatchedTags = new Set<Tag>();
      for (const skill of selections.skills) {
        for (const tag of skill.matchedTags) {
          allMatchedTags.add(tag);
        }
      }
      for (const mcp of selections.mcp) {
        for (const tag of mcp.matchedTags) {
          allMatchedTags.add(tag);
        }
      }
      for (const subagent of selections.subagents) {
        for (const tag of subagent.matchedTags) {
          allMatchedTags.add(tag);
        }
      }

      // Next.js project should have relevant selections
      const frontendTags = ["react", "next", "typescript", "tailwind", "frontend"];
      const hasFrontendMatch = frontendTags.some((tag) =>
        allMatchedTags.has(tag as Tag)
      );
      expect(hasFrontendMatch).toBe(true);
    });

    it("should detect testing framework", async () => {
      const profile = await analyzeRepo({ root: fixtureDir });

      expect(profile.testingHints).toContain("vitest");
    });

    it("should detect database/ORM", async () => {
      const profile = await analyzeRepo({ root: fixtureDir });

      expect(profile.databaseHints).toContain("prisma");
    });
  });

  describe("determinism", () => {
    it("should produce identical results on repeated runs", async () => {
      const fixtureDir = resolve(FIXTURES_DIR, "typescript-react-project");

      // Run analysis twice
      const profile1 = await analyzeRepo({ root: fixtureDir });
      const profile2 = await analyzeRepo({ root: fixtureDir });

      // Profiles should be identical
      expect(profile1.dependencies).toEqual(profile2.dependencies);
      expect(profile1.devDependencies).toEqual(profile2.devDependencies);
      expect(profile1.frameworkHints).toEqual(profile2.frameworkHints);
      expect(profile1.languages).toEqual(profile2.languages);
      expect(profile1.configFiles).toEqual(profile2.configFiles);

      // Tags should be identical
      const tags1 = await tagRepo({ profile: profile1, useClaude: false });
      const tags2 = await tagRepo({ profile: profile2, useClaude: false });

      expect(tags1.tags.map((t) => t.tag).sort()).toEqual(
        tags2.tags.map((t) => t.tag).sort()
      );

      // Selections should be identical
      const catalog = getCombinedCatalog();
      const sel1 = selectItems({ tags: tags1, catalog });
      const sel2 = selectItems({ tags: tags2, catalog });

      expect(sel1.skills.map((s) => s.entry.id)).toEqual(
        sel2.skills.map((s) => s.entry.id)
      );
      expect(sel1.mcp.map((m) => m.entry.key)).toEqual(
        sel2.mcp.map((m) => m.entry.key)
      );
      expect(sel1.subagents.map((s) => s.entry.name)).toEqual(
        sel2.subagents.map((s) => s.entry.name)
      );
    });
  });
});
