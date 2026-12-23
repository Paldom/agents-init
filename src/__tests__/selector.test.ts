import { describe, it, expect } from "vitest";
import {
  selectItems,
  explainSelection,
  calculateTagSimilarity,
  filterExisting,
} from "../selector/index.js";
import type {
  TaggingResult,
  SkillCatalogEntry,
  McpCatalogEntry,
  SubagentCatalogEntry,
  Catalog,
} from "../types.js";
import type { Tag } from "../tags.js";

describe("selector", () => {
  // Test fixtures
  const createTags = (
    tags: Array<{ tag: Tag; confidence: number }>,
    primary: Tag[] = [],
    roles: Tag[] = []
  ): TaggingResult => ({
    tags: tags.map((t) => ({ tag: t.tag, confidence: t.confidence })),
    primary,
    roles,
  });

  const createSkill = (
    id: string,
    tags: Tag[],
    repo = "test/repo"
  ): SkillCatalogEntry => ({
    id,
    repo,
    ref: "0".repeat(40),
    skill: id,
    tags,
  });

  const createMcp = (key: string, tags: Tag[]): McpCatalogEntry => ({
    key,
    server: { type: "http", url: `https://${key}.example/mcp` },
    docs: `https://${key}.example`,
    notes: key,
    tags,
  });

  const createSubagent = (
    name: string,
    tags: Tag[]
  ): SubagentCatalogEntry => ({
    name,
    source: { type: "inline", content: "test" },
    tags,
  });

  describe("selectItems", () => {
    it("should select items based on tag overlap", () => {
      const tags = createTags([
        { tag: "typescript", confidence: 0.9 },
        { tag: "react", confidence: 0.8 },
        { tag: "next", confidence: 0.7 },
      ]);

      const catalog: Catalog = {
        skills: [
          createSkill("ts-skill", ["typescript"]),
          createSkill("react-skill", ["react", "frontend"]),
          createSkill("python-skill", ["python"]),
        ],
        mcp: [
          createMcp("ts-mcp", ["typescript", "node"]),
          createMcp("python-mcp", ["python"]),
        ],
        subagents: [
          createSubagent("ts-agent", ["typescript"]),
          createSubagent("go-agent", ["go"]),
        ],
      };

      const result = selectItems({
        tags,
        catalog,
        minScore: 0.3,
      });

      // Should select TypeScript-related items, not Python/Go
      expect(result.skills.some((s) => s.entry.id === "ts-skill")).toBe(true);
      expect(result.skills.some((s) => s.entry.id === "python-skill")).toBe(
        false
      );
      expect(result.mcp.some((m) => m.entry.key === "ts-mcp")).toBe(true);
      expect(result.mcp.some((m) => m.entry.key === "python-mcp")).toBe(false);
      expect(result.subagents.some((s) => s.entry.name === "ts-agent")).toBe(
        true
      );
      expect(result.subagents.some((s) => s.entry.name === "go-agent")).toBe(
        false
      );
    });

    it("should boost primary tags", () => {
      const tags = createTags(
        [
          { tag: "typescript", confidence: 0.5 },
          { tag: "react", confidence: 0.5 },
        ],
        ["typescript"] // typescript is primary
      );

      const catalog: Catalog = {
        skills: [
          createSkill("ts-skill", ["typescript"]),
          createSkill("react-skill", ["react"]),
        ],
        mcp: [],
        subagents: [],
      };

      const result = selectItems({
        tags,
        catalog,
        minScore: 0.1,
      });

      // TypeScript skill should score higher due to primary boost
      const tsSkill = result.skills.find((s) => s.entry.id === "ts-skill");
      const reactSkill = result.skills.find((s) => s.entry.id === "react-skill");

      expect(tsSkill).toBeDefined();
      expect(reactSkill).toBeDefined();
      expect(tsSkill!.score).toBeGreaterThan(reactSkill!.score);
    });

    it("should boost role tags", () => {
      const tags = createTags(
        [
          { tag: "frontend-developer", confidence: 0.9 },
          { tag: "backend-developer", confidence: 0.9 },
        ],
        [],
        ["frontend-developer"] // frontend is a role
      );

      const catalog: Catalog = {
        skills: [],
        mcp: [],
        subagents: [
          createSubagent("frontend-dev", ["frontend-developer"]),
          createSubagent("backend-dev", ["backend-developer"]),
        ],
      };

      const result = selectItems({
        tags,
        catalog,
        minScore: 0.1,
      });

      // Frontend should score higher due to role boost
      const frontend = result.subagents.find(
        (s) => s.entry.name === "frontend-dev"
      );
      const backend = result.subagents.find(
        (s) => s.entry.name === "backend-dev"
      );

      expect(frontend).toBeDefined();
      expect(backend).toBeDefined();
      expect(frontend!.score).toBeGreaterThan(backend!.score);
    });

    it("should respect maxSkills limit", () => {
      const tags = createTags([{ tag: "typescript", confidence: 0.9 }]);

      const catalog: Catalog = {
        skills: Array.from({ length: 20 }, (_, i) =>
          createSkill(`skill-${i}`, ["typescript"])
        ),
        mcp: [],
        subagents: [],
      };

      const result = selectItems({
        tags,
        catalog,
        maxSkills: 5,
        minScore: 0.1,
      });

      expect(result.skills.length).toBeLessThanOrEqual(5);
    });

    it("should filter out items below minScore", () => {
      const tags = createTags([{ tag: "typescript", confidence: 0.3 }]);

      const catalog: Catalog = {
        skills: [createSkill("ts-skill", ["typescript"])],
        mcp: [],
        subagents: [],
      };

      // With high minScore, nothing should match
      const result = selectItems({
        tags,
        catalog,
        minScore: 0.9,
      });

      expect(result.skills.length).toBe(0);
    });

    it("should track matched tags", () => {
      const tags = createTags([
        { tag: "typescript", confidence: 0.9 },
        { tag: "react", confidence: 0.8 },
      ]);

      const catalog: Catalog = {
        skills: [createSkill("full-stack", ["typescript", "react", "node"])],
        mcp: [],
        subagents: [],
      };

      const result = selectItems({
        tags,
        catalog,
        minScore: 0.1,
      });

      const skill = result.skills[0];
      expect(skill.matchedTags).toContain("typescript");
      expect(skill.matchedTags).toContain("react");
      expect(skill.matchedTags).not.toContain("node"); // not in tags
    });

    it("should sort by score descending", () => {
      const tags = createTags([
        { tag: "typescript", confidence: 0.9 },
        { tag: "react", confidence: 0.8 },
        { tag: "python", confidence: 0.3 },
      ]);

      const catalog: Catalog = {
        skills: [
          createSkill("python-skill", ["python"]),
          createSkill("ts-skill", ["typescript"]),
          createSkill("react-skill", ["react"]),
        ],
        mcp: [],
        subagents: [],
      };

      const result = selectItems({
        tags,
        catalog,
        minScore: 0.1,
      });

      // Should be sorted by score
      for (let i = 1; i < result.skills.length; i++) {
        expect(result.skills[i - 1].score).toBeGreaterThanOrEqual(
          result.skills[i].score
        );
      }
    });
  });

  describe("explainSelection", () => {
    it("should generate readable explanation", () => {
      const tags = createTags(
        [
          { tag: "typescript", confidence: 0.9 },
          { tag: "react", confidence: 0.8 },
        ],
        ["typescript"],
        ["frontend-developer"]
      );

      const items = {
        skills: [
          {
            entry: createSkill("ts-skill", ["typescript"]),
            score: 0.85,
            matchedTags: ["typescript"] as Tag[],
          },
        ],
        mcp: [
          {
            entry: createMcp("github", ["git"]),
            score: 0.7,
            matchedTags: ["git"] as Tag[],
          },
        ],
        subagents: [
          {
            entry: createSubagent("frontend-dev", ["frontend-developer"]),
            score: 0.9,
            matchedTags: ["frontend-developer"] as Tag[],
          },
        ],
      };

      const explanation = explainSelection(items, tags);

      expect(explanation).toContain("Selection Summary");
      expect(explanation).toContain("typescript");
      expect(explanation).toContain("frontend-developer");
      expect(explanation).toContain("test/repo"); // Uses repo field, not id
      expect(explanation).toContain("github");
      expect(explanation).toContain("frontend-dev");
    });

    it("should handle empty selections", () => {
      const tags = createTags([]);
      const items = { skills: [], mcp: [], subagents: [] };

      const explanation = explainSelection(items, tags);

      expect(explanation).toContain("Selection Summary");
      expect(explanation).not.toContain("Selected Skills");
    });
  });

  describe("calculateTagSimilarity", () => {
    it("should return 1 for identical sets", () => {
      const tags1: Tag[] = ["typescript", "react", "node"];
      const tags2: Tag[] = ["typescript", "react", "node"];

      expect(calculateTagSimilarity(tags1, tags2)).toBe(1);
    });

    it("should return 0 for disjoint sets", () => {
      const tags1: Tag[] = ["typescript", "react"];
      const tags2: Tag[] = ["python", "django"];

      expect(calculateTagSimilarity(tags1, tags2)).toBe(0);
    });

    it("should return correct Jaccard similarity", () => {
      const tags1: Tag[] = ["typescript", "react", "node"];
      const tags2: Tag[] = ["typescript", "react", "python"];

      // Intersection: typescript, react (2)
      // Union: typescript, react, node, python (4)
      // Jaccard: 2/4 = 0.5
      expect(calculateTagSimilarity(tags1, tags2)).toBe(0.5);
    });

    it("should handle empty arrays", () => {
      // Empty arrays result in 0/0 = NaN, which is the expected behavior
      // for Jaccard similarity (undefined for empty sets)
      expect(calculateTagSimilarity([], [])).toBeNaN();
      expect(calculateTagSimilarity(["typescript"], [])).toBe(0);
    });
  });

  describe("filterExisting", () => {
    it("should filter out existing items", () => {
      const items = {
        skills: [
          {
            entry: createSkill("skill-1", ["typescript"]),
            score: 0.9,
            matchedTags: ["typescript"] as Tag[],
          },
          {
            entry: createSkill("skill-2", ["react"]),
            score: 0.8,
            matchedTags: ["react"] as Tag[],
          },
        ],
        mcp: [
          {
            entry: createMcp("github", ["git"]),
            score: 0.7,
            matchedTags: ["git"] as Tag[],
          },
          {
            entry: createMcp("slack", ["communication"]),
            score: 0.6,
            matchedTags: ["communication"] as Tag[],
          },
        ],
        subagents: [
          {
            entry: createSubagent("agent-1", ["typescript"]),
            score: 0.9,
            matchedTags: ["typescript"] as Tag[],
          },
        ],
      };

      const result = filterExisting(items, ["skill-1"], ["github"], []);

      expect(result.skills.length).toBe(1);
      expect(result.skills[0].entry.id).toBe("skill-2");
      expect(result.mcp.length).toBe(1);
      expect(result.mcp[0].entry.key).toBe("slack");
      expect(result.subagents.length).toBe(1);
    });

    it("should return all items if nothing exists", () => {
      const items = {
        skills: [
          {
            entry: createSkill("skill-1", ["typescript"]),
            score: 0.9,
            matchedTags: ["typescript"] as Tag[],
          },
        ],
        mcp: [],
        subagents: [],
      };

      const result = filterExisting(items, [], [], []);

      expect(result.skills.length).toBe(1);
    });
  });
});
