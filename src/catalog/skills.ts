import type { SkillCatalogEntry } from "../types.js";

/**
 * Skills that the vendor of a tool publishes for it.
 *
 * A skill is an instruction that an agent follows with the permissions of its
 * user, so the vendor's name is not enough. To add one, or to move `ref`:
 *   - read SKILL.md and the files next to it at that commit
 *   - use rules in `when` that prove the repository uses the tool
 *   - add a sample to test/match.test.ts
 *
 * `npm run catalog:live` checks that every skill exists at its commit.
 *
 * The order matters when more than five skills match: frameworks come first.
 */
export const SKILLS_CATALOG: SkillCatalogEntry[] = [
  {
    when: ["npm:next"],
    repo: "vercel-labs/agent-skills",
    ref: "18e8440f8e9eebe072fe1617bf19af957e942a97",
    path: "skills/react-best-practices",
    skill: "vercel-react-best-practices",
  },
  {
    when: ["npm:@angular/core"],
    repo: "angular/angular",
    ref: "cc84d0dcd204001988a4ff0214d71c4066f46199",
    path: "skills/dev-skills/angular-developer",
    skill: "angular-developer",
  },
  {
    when: ["py:fastapi"],
    repo: "fastapi/fastapi",
    ref: "0a3e1fb457630be2825290c25cb681d915560c32",
    path: "fastapi/.agents/skills/fastapi",
    skill: "fastapi",
  },
  {
    when: ["dart:flutter"],
    repo: "flutter/agent-plugins",
    ref: "4525385100af3536abbe04230bcf2fea265ae56d",
    path: "skills/flutter-apply-architecture-best-practices",
    skill: "flutter-apply-architecture-best-practices",
  },
  {
    when: ["file:databricks.yml", "py:databricks-sdk", "py:databricks-connect", "npm:@databricks/appkit"],
    repo: "databricks/databricks-agent-skills",
    ref: "19aed08cae5e66dccb96082384ccd0ea3bf200c3",
    path: "skills/databricks-core",
    skill: "databricks-core",
  },
  {
    when: ["npm:@databricks/appkit"],
    repo: "databricks/databricks-agent-skills",
    ref: "19aed08cae5e66dccb96082384ccd0ea3bf200c3",
    path: "skills/databricks-apps",
    skill: "databricks-apps",
  },
  {
    when: ["file:app.yaml + py:databricks-sdk"],
    repo: "databricks/databricks-agent-skills",
    ref: "19aed08cae5e66dccb96082384ccd0ea3bf200c3",
    path: "skills/databricks-apps-python",
    skill: "databricks-apps-python",
  },
  {
    when: ["npm:@prisma/client"],
    repo: "prisma/skills",
    ref: "f55a9ed43bdd62cb51b6037c61618c8885151404",
    path: "prisma-client-api",
    skill: "prisma-client-api",
  },
  {
    when: ["npm:@supabase/*", "py:supabase", "file:supabase/config.toml"],
    repo: "supabase/agent-skills",
    ref: "c9be0e931b7930f7d02126d04774d904c381e7d7",
    path: "skills/supabase",
    skill: "supabase",
  },
  {
    when: ["npm:stripe", "npm:@stripe/*", "py:stripe"],
    repo: "stripe/ai",
    ref: "335fe82ee80360ef58431ed621446dcc5ecad105",
    path: "skills/stripe-best-practices",
    skill: "stripe-best-practices",
  },
  {
    when: ["npm:wrangler", "file:wrangler.{toml,json,jsonc}"],
    repo: "cloudflare/skills",
    ref: "632f781b4a1f889050af7dbf70e83375135ba1ad",
    path: "skills/wrangler",
    skill: "wrangler",
  },
  {
    when: ["npm:@playwright/test"],
    repo: "microsoft/playwright-cli",
    ref: "030f1f2d2e9462631507ec8a4957d79d5f9ae5c5",
    path: "skills/playwright-cli",
    skill: "playwright-cli",
  },
  {
    when: ["file:*.tf", "file:{terraform,infra,infrastructure}/**/*.tf"],
    repo: "hashicorp/agent-skills",
    ref: "5e30fa5c867ba6777c37e4206babfd08049c396f",
    path: "plugins/terraform/skills/terraform-style-guide",
    skill: "terraform-style-guide",
  },
];
