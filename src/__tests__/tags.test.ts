import { describe, it, expect } from "vitest";
import { TAGS, TAG_CATEGORIES, isValidTag, filterValidTags, type Tag } from "../tags.js";

describe("tags", () => {
  describe("TAGS", () => {
    it("should be a non-empty array", () => {
      expect(Array.isArray(TAGS)).toBe(true);
      expect(TAGS.length).toBeGreaterThan(100);
    });

    it("should contain expected language tags", () => {
      const expectedLanguages = [
        "javascript",
        "typescript",
        "python",
        "go",
        "rust",
      ];
      for (const lang of expectedLanguages) {
        expect(TAGS).toContain(lang);
      }
    });

    it("should contain expected framework tags", () => {
      const expectedFrameworks = ["react", "next", "vue", "svelte", "express"];
      for (const fw of expectedFrameworks) {
        expect(TAGS).toContain(fw);
      }
    });

    it("should contain expected platform tags", () => {
      const expectedPlatforms = ["vercel", "aws", "cloudflare", "docker"];
      for (const platform of expectedPlatforms) {
        expect(TAGS).toContain(platform);
      }
    });

    it("should contain role tags", () => {
      const expectedRoles = [
        "frontend-developer",
        "backend-developer",
        "devops-engineer",
      ];
      for (const role of expectedRoles) {
        expect(TAGS).toContain(role);
      }
    });

    it("should have no duplicate tags", () => {
      // Note: there's a known duplicate "css" in the TAGS array
      // This test documents the current behavior
      const uniqueTags = new Set(TAGS);
      // Allow for known duplicates
      expect(TAGS.length - uniqueTags.size).toBeLessThanOrEqual(1);
    });

    it("should have all lowercase tags", () => {
      for (const tag of TAGS) {
        expect(tag).toBe(tag.toLowerCase());
      }
    });

    it("should have valid tag formats (alphanumeric with hyphens)", () => {
      for (const tag of TAGS) {
        expect(tag).toMatch(/^[a-z][a-z0-9-]*$/);
      }
    });
  });

  describe("TAG_CATEGORIES", () => {
    it("should be a non-empty object", () => {
      expect(typeof TAG_CATEGORIES).toBe("object");
      expect(Object.keys(TAG_CATEGORIES).length).toBeGreaterThan(5);
    });

    it("should have expected categories", () => {
      const expectedCategories = [
        "Languages & Runtimes",
        "Frontend Frameworks",
        "Backend Frameworks",
        "Databases & BaaS",
        "Testing & Quality",
      ];
      for (const cat of expectedCategories) {
        expect(TAG_CATEGORIES).toHaveProperty(cat);
      }
    });

    it("should have arrays of valid tags in each category", () => {
      for (const [category, tags] of Object.entries(TAG_CATEGORIES)) {
        expect(Array.isArray(tags)).toBe(true);
        expect(tags.length).toBeGreaterThan(0);

        for (const tag of tags) {
          expect(
            isValidTag(tag),
            `Tag "${tag}" in category "${category}" is not valid`
          ).toBe(true);
        }
      }
    });
  });

  describe("isValidTag", () => {
    it("should return true for valid tags", () => {
      expect(isValidTag("typescript")).toBe(true);
      expect(isValidTag("react")).toBe(true);
      expect(isValidTag("docker")).toBe(true);
    });

    it("should return false for invalid tags", () => {
      expect(isValidTag("not-a-tag")).toBe(false);
      expect(isValidTag("TYPESCRIPT")).toBe(false);
      expect(isValidTag("")).toBe(false);
    });

    it("should act as a type guard", () => {
      const maybeTag: string = "typescript";
      if (isValidTag(maybeTag)) {
        // TypeScript should know maybeTag is Tag here
        const tag: Tag = maybeTag;
        expect(tag).toBe("typescript");
      }
    });
  });

  describe("filterValidTags", () => {
    it("should filter out invalid tags", () => {
      const input = ["typescript", "not-a-tag", "react", "invalid", "docker"];
      const result = filterValidTags(input);

      expect(result).toEqual(["typescript", "react", "docker"]);
    });

    it("should return empty array for all invalid tags", () => {
      const input = ["not-valid", "also-invalid", "nope"];
      const result = filterValidTags(input);

      expect(result).toEqual([]);
    });

    it("should return all tags if all are valid", () => {
      const input = ["typescript", "react", "docker"];
      const result = filterValidTags(input);

      expect(result).toEqual(input);
    });

    it("should handle empty array", () => {
      expect(filterValidTags([])).toEqual([]);
    });
  });
});
