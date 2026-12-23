import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Change, SelectionResult, SkillCatalogEntry } from "../types.js";
import { runCommand } from "../utils.js";

/** The skills CLI, at a version that was tried with the pinned catalog. */
export const SKILLS_CLI = "skills@1.12.2";

/**
 * Options for skill installation
 */
export interface SkillInstallerOptions {
  /** Root directory */
  root: string;
  /** Selected skills */
  selections: SelectionResult<SkillCatalogEntry>[];
  /** Dry run mode */
  dryRun: boolean;
  /** Allow telemetry of the skills CLI */
  telemetry: boolean;
}

/**
 * Install the selected skills into .claude/skills/ with the skills CLI,
 * with one call per source because each call clones the repository. A skill
 * that is already there is kept, also with --force: delete its folder to get it
 * again, or use `npx skills update`.
 */
export async function installSkills(
  options: SkillInstallerOptions
): Promise<{ changes: Change[] }> {
  const { root, selections, dryRun, telemetry } = options;
  const isInstalled = (name: string) =>
    existsSync(join(root, ".claude", "skills", name, "SKILL.md"));

  const changes: Change[] = [];
  const sources = new Map<string, string[]>();

  for (const { entry } of selections) {
    const target = `.claude/skills/${entry.skill}`;
    if (isInstalled(entry.skill)) {
      changes.push({ action: "keep", target });
    } else if (dryRun) {
      changes.push({ action: "install", target });
    } else {
      const source = `${entry.repo}@${entry.ref}`;
      sources.set(source, [...(sources.get(source) ?? []), entry.skill]);
    }
  }

  for (const [source, names] of sources) {
    const { exitCode, stderr } = await runCommand(
      "npx",
      [
        "-y",
        SKILLS_CLI,
        "add",
        source,
        ...names.flatMap((name) => ["--skill", name]),
        "--agent",
        "claude-code",
        "--yes",
      ],
      {
        cwd: root,
        env: telemetry ? {} : { DISABLE_TELEMETRY: "1" },
        timeout: 5 * 60 * 1000,
      }
    );

    for (const name of names) {
      const ok = exitCode === 0 && isInstalled(name);
      changes.push({
        action: ok ? "install" : "fail",
        target: `.claude/skills/${name}`,
        ...(!ok && { note: stderr.trim().split("\n").at(-1) || `skills CLI exited with ${exitCode}` }),
      });
    }
  }

  return { changes };
}
