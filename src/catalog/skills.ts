import type { Tag } from "../tags.js";
import type { SkillCatalogEntry } from "../types.js";

/**
 * Skills catalog - comprehensive list of Claude Code skills with tag mappings
 *
 * Skills are installed via: npx add-skill <owner/repo> --skill "<skill>" -a claude-code -y
 * See https://skills.sh/docs/cli for more info
 *
 * Selection uses tag overlap scoring - skills with more matching tags rank higher
 */
export const SKILLS_CATALOG_SEED: SkillCatalogEntry[] = [
  // ═══════════════════════════════════════════════════════════════
  // Architecture & Full-Stack Development
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/senior-architect", repo: "sickn33/antigravity-awesome-skills", skill: "senior-architect", tags: ["api-designer", "data-architect", "database-expert", "full-stack", "fullstack-developer"] },
  { id: "sickn33/antigravity-awesome-skills/software-architecture", repo: "sickn33/antigravity-awesome-skills", skill: "software-architecture", tags: ["api-designer", "data-architect", "full-stack", "fullstack-developer"] },
  { id: "sickn33/antigravity-awesome-skills/architecture", repo: "sickn33/antigravity-awesome-skills", skill: "architecture", tags: ["api-designer", "data-architect", "full-stack", "fullstack-developer"] },
  { id: "sickn33/antigravity-awesome-skills/senior-fullstack", repo: "sickn33/antigravity-awesome-skills", skill: "senior-fullstack", tags: ["agents", "backend", "frontend", "full-stack", "fullstack-developer"] },
  { id: "sickn33/antigravity-awesome-skills/kaizen", repo: "sickn33/antigravity-awesome-skills", skill: "kaizen", tags: ["full-stack", "fullstack-developer"] },
  { id: "sickn33/antigravity-awesome-skills/app-builder", repo: "sickn33/antigravity-awesome-skills", skill: "app-builder", tags: ["agents", "backend", "frontend", "full-stack", "fullstack-developer"] },
  { id: "sickn33/antigravity-awesome-skills/personal-tool-builder", repo: "sickn33/antigravity-awesome-skills", skill: "personal-tool-builder", tags: ["full-stack", "fullstack-developer"] },
  { id: "sickn33/antigravity-awesome-skills/micro-saas-launcher", repo: "sickn33/antigravity-awesome-skills", skill: "micro-saas-launcher", tags: ["communication", "full-stack", "fullstack-developer", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/environment-setup-guide", repo: "sickn33/antigravity-awesome-skills", skill: "environment-setup-guide", tags: ["devops-engineer", "full-stack", "fullstack-developer"] },

  // ═══════════════════════════════════════════════════════════════
  // Backend Development
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/backend-dev-guidelines", repo: "sickn33/antigravity-awesome-skills", skill: "backend-dev-guidelines", tags: ["agents", "api", "backend", "backend-developer", "full-stack", "fullstack-developer"] },
  { id: "sickn33/antigravity-awesome-skills/nodejs-best-practices", repo: "sickn33/antigravity-awesome-skills", skill: "nodejs-best-practices", tags: ["agents", "api", "backend", "backend-developer", "javascript", "node"] },
  { id: "sickn33/antigravity-awesome-skills/nestjs-expert", repo: "sickn33/antigravity-awesome-skills", skill: "nestjs-expert", tags: ["agents", "api", "backend", "backend-developer", "nestjs", "node", "typescript"] },
  { id: "sickn33/antigravity-awesome-skills/backend-patterns", repo: "sickn33/antigravity-awesome-skills", skill: "backend-patterns", tags: ["api", "api-designer", "backend", "backend-developer"] },
  { id: "sickn33/antigravity-awesome-skills/python-patterns", repo: "sickn33/antigravity-awesome-skills", skill: "python-patterns", tags: ["api", "backend", "backend-developer", "python"] },
  { id: "sickn33/antigravity-awesome-skills/bullmq-specialist", repo: "sickn33/antigravity-awesome-skills", skill: "bullmq-specialist", tags: ["backend", "backend-developer", "node", "redis", "typescript"] },
  { id: "sickn33/antigravity-awesome-skills/trigger-dev", repo: "sickn33/antigravity-awesome-skills", skill: "trigger-dev", tags: ["backend", "devops-engineer", "node", "serverless", "typescript"] },
  { id: "sickn33/antigravity-awesome-skills/inngest", repo: "sickn33/antigravity-awesome-skills", skill: "inngest", tags: ["backend", "devops-engineer", "node", "serverless", "typescript"] },

  // ═══════════════════════════════════════════════════════════════
  // Frontend Development
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/frontend-dev-guidelines", repo: "sickn33/antigravity-awesome-skills", skill: "frontend-dev-guidelines", tags: ["frontend", "frontend-developer", "ui"] },
  { id: "sickn33/antigravity-awesome-skills/frontend-design", repo: "sickn33/antigravity-awesome-skills", skill: "frontend-design", tags: ["frontend", "frontend-developer", "ui", "ui-designer", "ux", "ux-designer"] },
  { id: "sickn33/antigravity-awesome-skills/frontend-patterns", repo: "sickn33/antigravity-awesome-skills", skill: "frontend-patterns", tags: ["frontend", "frontend-developer", "react", "ui"] },
  { id: "sickn33/antigravity-awesome-skills/browser-extension-builder", repo: "sickn33/antigravity-awesome-skills", skill: "browser-extension-builder", tags: ["frontend", "frontend-developer", "javascript", "typescript"] },
  { id: "sickn33/antigravity-awesome-skills/interactive-portfolio", repo: "sickn33/antigravity-awesome-skills", skill: "interactive-portfolio", tags: ["frontend", "frontend-developer", "ui", "ux", "ux-designer"] },
  { id: "sickn33/antigravity-awesome-skills/3d-web-experience", repo: "sickn33/antigravity-awesome-skills", skill: "3d-web-experience", tags: ["animation", "frontend", "frontend-developer", "ui"] },
  { id: "sickn33/antigravity-awesome-skills/scroll-experience", repo: "sickn33/antigravity-awesome-skills", skill: "scroll-experience", tags: ["animation", "frontend", "frontend-developer", "ui", "ui-designer", "ux", "ux-designer"] },

  // ═══════════════════════════════════════════════════════════════
  // React & Next.js
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/nextjs-best-practices", repo: "sickn33/antigravity-awesome-skills", skill: "nextjs-best-practices", tags: ["agents", "frontend", "frontend-developer", "next", "react", "ui", "vercel"] },
  { id: "sickn33/antigravity-awesome-skills/react-ui-patterns", repo: "sickn33/antigravity-awesome-skills", skill: "react-ui-patterns", tags: ["frontend", "frontend-developer", "react", "ui"] },
  { id: "sickn33/antigravity-awesome-skills/react-patterns", repo: "sickn33/antigravity-awesome-skills", skill: "react-patterns", tags: ["frontend", "frontend-developer", "react", "ui"] },
  { id: "sickn33/antigravity-awesome-skills/vercel-react-best-practices", repo: "sickn33/antigravity-awesome-skills", skill: "vercel-react-best-practices", tags: ["frontend", "frontend-developer", "next", "performance", "performance-engineer", "react", "vercel"] },
  { id: "sickn33/antigravity-awesome-skills/vercel-deployment", repo: "sickn33/antigravity-awesome-skills", skill: "vercel-deployment", tags: ["cd", "devops-engineer", "next", "react", "vercel"] },
  { id: "sickn33/antigravity-awesome-skills/remotion-best-practices", repo: "sickn33/antigravity-awesome-skills", skill: "remotion-best-practices", tags: ["animation", "frontend", "frontend-developer", "react", "ui"] },

  // ═══════════════════════════════════════════════════════════════
  // TypeScript & JavaScript
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/typescript-expert", repo: "sickn33/antigravity-awesome-skills", skill: "typescript-expert", tags: ["agents", "backend", "backend-developer", "frontend", "frontend-developer", "javascript", "node", "typescript"] },
  { id: "sickn33/antigravity-awesome-skills/javascript-mastery", repo: "sickn33/antigravity-awesome-skills", skill: "javascript-mastery", tags: ["backend", "frontend", "javascript"] },
  { id: "sickn33/antigravity-awesome-skills/bun-development", repo: "sickn33/antigravity-awesome-skills", skill: "bun-development", tags: ["agents", "bun", "javascript", "typescript"] },

  // ═══════════════════════════════════════════════════════════════
  // UI / Design Systems
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/ui-ux-pro-max", repo: "sickn33/antigravity-awesome-skills", skill: "ui-ux-pro-max", tags: ["design-system", "ui", "ui-designer", "ux", "ux-designer"] },
  { id: "sickn33/antigravity-awesome-skills/core-components", repo: "sickn33/antigravity-awesome-skills", skill: "core-components", tags: ["design-system", "frontend", "frontend-developer", "ui", "ui-designer", "ux", "ux-designer"] },
  { id: "sickn33/antigravity-awesome-skills/web-design-guidelines", repo: "sickn33/antigravity-awesome-skills", skill: "web-design-guidelines", tags: ["a11y", "frontend", "frontend-developer", "ui", "ui-designer", "ux", "ux-designer"] },
  { id: "sickn33/antigravity-awesome-skills/mobile-design", repo: "sickn33/antigravity-awesome-skills", skill: "mobile-design", tags: ["android", "ios", "mobile-developer", "ui", "ui-designer", "ux", "ux-designer"] },
  { id: "sickn33/antigravity-awesome-skills/canvas-design", repo: "sickn33/antigravity-awesome-skills", skill: "canvas-design", tags: ["ui", "ui-designer", "ux", "ux-designer"] },
  { id: "sickn33/antigravity-awesome-skills/theme-factory", repo: "sickn33/antigravity-awesome-skills", skill: "theme-factory", tags: ["design-system", "frontend", "ui"] },
  { id: "sickn33/antigravity-awesome-skills/tailwind-patterns", repo: "sickn33/antigravity-awesome-skills", skill: "tailwind-patterns", tags: ["css", "frontend", "frontend-developer", "tailwind", "ui"] },
  { id: "sickn33/antigravity-awesome-skills/web-artifacts-builder", repo: "sickn33/antigravity-awesome-skills", skill: "web-artifacts-builder", tags: ["design-system", "frontend", "frontend-developer", "react", "shadcn", "tailwind", "ui"] },
  { id: "sickn33/antigravity-awesome-skills/brand-guidelines", repo: "sickn33/antigravity-awesome-skills", skill: "brand-guidelines", tags: ["communication", "design-system", "ui"] },
  { id: "sickn33/antigravity-awesome-skills/algorithmic-art", repo: "sickn33/antigravity-awesome-skills", skill: "algorithmic-art", tags: ["animation", "frontend", "ui"] },

  // ═══════════════════════════════════════════════════════════════
  // Database & Data
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/database-design", repo: "sickn33/antigravity-awesome-skills", skill: "database-design", tags: ["data-architect", "database-expert", "postgres"] },
  { id: "sickn33/antigravity-awesome-skills/prisma-expert", repo: "sickn33/antigravity-awesome-skills", skill: "prisma-expert", tags: ["agents", "backend", "database-expert", "prisma", "typescript"] },
  { id: "sickn33/antigravity-awesome-skills/neon-postgres", repo: "sickn33/antigravity-awesome-skills", skill: "neon-postgres", tags: ["data-architect", "database-expert", "neon", "postgres"] },
  { id: "sickn33/antigravity-awesome-skills/clickhouse-io", repo: "sickn33/antigravity-awesome-skills", skill: "clickhouse-io", tags: ["backend", "backend-developer", "data-architect", "database-expert"] },
  { id: "sickn33/antigravity-awesome-skills/d3-viz", repo: "sickn33/antigravity-awesome-skills", skill: "d3-viz", tags: ["charting", "d3", "data-viz", "frontend"] },

  // ═══════════════════════════════════════════════════════════════
  // Authentication & BaaS
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/nextjs-supabase-auth", repo: "sickn33/antigravity-awesome-skills", skill: "nextjs-supabase-auth", tags: ["agents", "auth", "backend", "database-expert", "frontend", "next", "postgres", "react", "supabase"] },
  { id: "sickn33/antigravity-awesome-skills/firebase", repo: "sickn33/antigravity-awesome-skills", skill: "firebase", tags: ["auth", "backend", "database-expert", "firebase"] },
  { id: "sickn33/antigravity-awesome-skills/clerk-auth", repo: "sickn33/antigravity-awesome-skills", skill: "clerk-auth", tags: ["auth", "clerk", "oauth"] },

  // ═══════════════════════════════════════════════════════════════
  // Testing & QA
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/playwright-skill", repo: "sickn33/antigravity-awesome-skills", skill: "playwright-skill", tags: ["e2e", "playwright", "qa-engineer", "test-writer", "testing"] },
  { id: "sickn33/antigravity-awesome-skills/testing-patterns", repo: "sickn33/antigravity-awesome-skills", skill: "testing-patterns", tags: ["agents", "qa-engineer", "test-writer", "testing", "unit-tests"] },
  { id: "sickn33/antigravity-awesome-skills/test-driven-development", repo: "sickn33/antigravity-awesome-skills", skill: "test-driven-development", tags: ["agents", "qa-engineer", "test-writer", "testing", "unit-tests"] },
  { id: "sickn33/antigravity-awesome-skills/tdd-workflow", repo: "sickn33/antigravity-awesome-skills", skill: "tdd-workflow", tags: ["qa-engineer", "test-writer", "testing", "unit-tests"] },
  { id: "sickn33/antigravity-awesome-skills/test-fixing", repo: "sickn33/antigravity-awesome-skills", skill: "test-fixing", tags: ["qa-engineer", "test-writer", "testing"] },
  { id: "sickn33/antigravity-awesome-skills/webapp-testing", repo: "sickn33/antigravity-awesome-skills", skill: "webapp-testing", tags: ["e2e", "playwright", "qa-engineer", "test-writer", "testing"] },
  { id: "sickn33/antigravity-awesome-skills/browser-automation", repo: "sickn33/antigravity-awesome-skills", skill: "browser-automation", tags: ["automation", "e2e", "qa-engineer", "test-writer", "testing"] },
  { id: "sickn33/antigravity-awesome-skills/verification-before-completion", repo: "sickn33/antigravity-awesome-skills", skill: "verification-before-completion", tags: ["qa-engineer", "test-writer", "testing"] },
  { id: "sickn33/antigravity-awesome-skills/systematic-debugging", repo: "sickn33/antigravity-awesome-skills", skill: "systematic-debugging", tags: ["qa-engineer", "test-writer", "testing"] },

  // ═══════════════════════════════════════════════════════════════
  // Code Quality & Standards
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/clean-code", repo: "sickn33/antigravity-awesome-skills", skill: "clean-code", tags: ["agents", "full-stack", "fullstack-developer", "lint"] },
  { id: "sickn33/antigravity-awesome-skills/coding-standards", repo: "sickn33/antigravity-awesome-skills", skill: "coding-standards", tags: ["agents", "full-stack", "fullstack-developer", "lint"] },
  { id: "sickn33/antigravity-awesome-skills/code-review-checklist", repo: "sickn33/antigravity-awesome-skills", skill: "code-review-checklist", tags: ["agents", "communication", "docs", "git"] },
  { id: "sickn33/antigravity-awesome-skills/receiving-code-review", repo: "sickn33/antigravity-awesome-skills", skill: "receiving-code-review", tags: ["agents", "communication", "docs", "git"] },
  { id: "sickn33/antigravity-awesome-skills/requesting-code-review", repo: "sickn33/antigravity-awesome-skills", skill: "requesting-code-review", tags: ["agents", "communication", "docs", "git"] },

  // ═══════════════════════════════════════════════════════════════
  // DevOps & Infrastructure
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/docker-expert", repo: "sickn33/antigravity-awesome-skills", skill: "docker-expert", tags: ["agents", "devops-engineer", "docker"] },
  { id: "sickn33/antigravity-awesome-skills/github-workflow-automation", repo: "sickn33/antigravity-awesome-skills", skill: "github-workflow-automation", tags: ["cd", "ci", "devops-engineer", "git", "github-actions"] },
  { id: "sickn33/antigravity-awesome-skills/gcp-cloud-run", repo: "sickn33/antigravity-awesome-skills", skill: "gcp-cloud-run", tags: ["devops-engineer", "docker", "gcp", "serverless"] },
  { id: "sickn33/antigravity-awesome-skills/aws-serverless", repo: "sickn33/antigravity-awesome-skills", skill: "aws-serverless", tags: ["aws", "devops-engineer", "serverless"] },
  { id: "sickn33/antigravity-awesome-skills/azure-functions", repo: "sickn33/antigravity-awesome-skills", skill: "azure-functions", tags: ["azure", "devops-engineer", "serverless"] },
  { id: "sickn33/antigravity-awesome-skills/deployment-procedures", repo: "sickn33/antigravity-awesome-skills", skill: "deployment-procedures", tags: ["cd", "devops-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/server-management", repo: "sickn33/antigravity-awesome-skills", skill: "server-management", tags: ["devops-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/linux-production-shell-scripts", repo: "sickn33/antigravity-awesome-skills", skill: "linux production shell scripts", tags: ["devops-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/bash-linux", repo: "sickn33/antigravity-awesome-skills", skill: "bash-linux", tags: ["devops-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/powershell-windows", repo: "sickn33/antigravity-awesome-skills", skill: "powershell-windows", tags: ["devops-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/file-organizer", repo: "sickn33/antigravity-awesome-skills", skill: "file-organizer", tags: ["devops-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/workflow-automation", repo: "sickn33/antigravity-awesome-skills", skill: "workflow-automation", tags: ["api", "backend", "devops-engineer", "serverless"] },
  { id: "sickn33/antigravity-awesome-skills/upstash-qstash", repo: "sickn33/antigravity-awesome-skills", skill: "upstash-qstash", tags: ["api", "backend", "devops-engineer", "serverless"] },

  // ═══════════════════════════════════════════════════════════════
  // Git & Version Control
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/git-pushing", repo: "sickn33/antigravity-awesome-skills", skill: "git-pushing", tags: ["git"] },
  { id: "sickn33/antigravity-awesome-skills/using-git-worktrees", repo: "sickn33/antigravity-awesome-skills", skill: "using-git-worktrees", tags: ["git"] },
  { id: "sickn33/antigravity-awesome-skills/address-github-comments", repo: "sickn33/antigravity-awesome-skills", skill: "address-github-comments", tags: ["agents", "communication", "docs", "git"] },
  { id: "sickn33/antigravity-awesome-skills/finishing-a-development-branch", repo: "sickn33/antigravity-awesome-skills", skill: "finishing-a-development-branch", tags: ["git", "github-actions"] },

  // ═══════════════════════════════════════════════════════════════
  // Security & Compliance
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/top-100-web-vulnerabilities-reference", repo: "sickn33/antigravity-awesome-skills", skill: "top 100 web vulnerabilities reference", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/ethical-hacking-methodology", repo: "sickn33/antigravity-awesome-skills", skill: "ethical hacking methodology", tags: ["aws", "compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/aws-penetration-testing", repo: "sickn33/antigravity-awesome-skills", skill: "aws penetration testing", tags: ["aws", "compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/cloud-penetration-testing", repo: "sickn33/antigravity-awesome-skills", skill: "cloud penetration testing", tags: ["aws", "azure", "compliance", "gcp", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/file-path-traversal-testing", repo: "sickn33/antigravity-awesome-skills", skill: "file path traversal testing", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/html-injection-testing", repo: "sickn33/antigravity-awesome-skills", skill: "html injection testing", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/sql-injection-testing", repo: "sickn33/antigravity-awesome-skills", skill: "sql injection testing", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/cross-site-scripting-and-html-injection-testing", repo: "sickn33/antigravity-awesome-skills", skill: "cross-site scripting and html injection testing", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/idor-vulnerability-testing", repo: "sickn33/antigravity-awesome-skills", skill: "idor vulnerability testing", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/broken-authentication-testing", repo: "sickn33/antigravity-awesome-skills", skill: "broken authentication testing", tags: ["auth", "compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/wordpress-penetration-testing", repo: "sickn33/antigravity-awesome-skills", skill: "wordpress penetration testing", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/smtp-penetration-testing", repo: "sickn33/antigravity-awesome-skills", skill: "smtp penetration testing", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/ssh-penetration-testing", repo: "sickn33/antigravity-awesome-skills", skill: "ssh penetration testing", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/linux-privilege-escalation", repo: "sickn33/antigravity-awesome-skills", skill: "linux privilege escalation", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/windows-privilege-escalation", repo: "sickn33/antigravity-awesome-skills", skill: "windows privilege escalation", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/privilege-escalation-methods", repo: "sickn33/antigravity-awesome-skills", skill: "privilege escalation methods", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/active-directory-attacks", repo: "sickn33/antigravity-awesome-skills", skill: "active directory attacks", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/red-team-tools-and-methodology", repo: "sickn33/antigravity-awesome-skills", skill: "red team tools and methodology", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/red-team-tactics", repo: "sickn33/antigravity-awesome-skills", skill: "red-team-tactics", tags: ["agents", "compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/pentest-checklist", repo: "sickn33/antigravity-awesome-skills", skill: "pentest checklist", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/pentest-commands", repo: "sickn33/antigravity-awesome-skills", skill: "pentest commands", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/vulnerability-scanner", repo: "sickn33/antigravity-awesome-skills", skill: "vulnerability-scanner", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/security-scanning-tools", repo: "sickn33/antigravity-awesome-skills", skill: "security scanning tools", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/security-review", repo: "sickn33/antigravity-awesome-skills", skill: "security-review", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/api-fuzzing-for-bug-bounty", repo: "sickn33/antigravity-awesome-skills", skill: "api fuzzing for bug bounty", tags: ["api", "compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/api-security-best-practices", repo: "sickn33/antigravity-awesome-skills", skill: "api-security-best-practices", tags: ["api", "api-designer", "auth", "compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/network-101", repo: "sickn33/antigravity-awesome-skills", skill: "network 101", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/wireshark-network-traffic-analysis", repo: "sickn33/antigravity-awesome-skills", skill: "wireshark network traffic analysis", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/shodan-reconnaissance-and-pentesting", repo: "sickn33/antigravity-awesome-skills", skill: "shodan reconnaissance and pentesting", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/metasploit-framework", repo: "sickn33/antigravity-awesome-skills", skill: "metasploit framework", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/burp-suite-web-application-testing", repo: "sickn33/antigravity-awesome-skills", skill: "burp suite web application testing", tags: ["compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/sqlmap-database-penetration-testing", repo: "sickn33/antigravity-awesome-skills", skill: "sqlmap database penetration testing", tags: ["compliance", "security", "security-engineer"] },

  // ═══════════════════════════════════════════════════════════════
  // AI / LLM / Agents
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/prompt-engineering", repo: "sickn33/antigravity-awesome-skills", skill: "prompt-engineering", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/prompt-engineer", repo: "sickn33/antigravity-awesome-skills", skill: "prompt-engineer", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/prompt-library", repo: "sickn33/antigravity-awesome-skills", skill: "prompt-library", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/prompt-caching", repo: "sickn33/antigravity-awesome-skills", skill: "prompt-caching", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/llm-app-patterns", repo: "sickn33/antigravity-awesome-skills", skill: "llm-app-patterns", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/ai-product", repo: "sickn33/antigravity-awesome-skills", skill: "ai-product", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/ai-wrapper-product", repo: "sickn33/antigravity-awesome-skills", skill: "ai-wrapper-product", tags: ["agents", "ai", "llm", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/ai-agents-architect", repo: "sickn33/antigravity-awesome-skills", skill: "ai-agents-architect", tags: ["agents", "ai", "llm", "mcp"] },
  { id: "sickn33/antigravity-awesome-skills/autonomous-agents", repo: "sickn33/antigravity-awesome-skills", skill: "autonomous-agents", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/autonomous-agent-patterns", repo: "sickn33/antigravity-awesome-skills", skill: "autonomous-agent-patterns", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/agent-memory-systems", repo: "sickn33/antigravity-awesome-skills", skill: "agent-memory-systems", tags: ["agents", "ai", "llm", "rag", "vector-db"] },
  { id: "sickn33/antigravity-awesome-skills/agent-memory-mcp", repo: "sickn33/antigravity-awesome-skills", skill: "agent-memory-mcp", tags: ["agents", "ai", "llm", "mcp", "rag", "vector-db"] },
  { id: "sickn33/antigravity-awesome-skills/agent-tool-builder", repo: "sickn33/antigravity-awesome-skills", skill: "agent-tool-builder", tags: ["agents", "ai", "api", "llm", "mcp"] },
  { id: "sickn33/antigravity-awesome-skills/agent-evaluation", repo: "sickn33/antigravity-awesome-skills", skill: "agent-evaluation", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/agent-manager-skill", repo: "sickn33/antigravity-awesome-skills", skill: "agent-manager-skill", tags: ["agents", "devops-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/mcp-builder", repo: "sickn33/antigravity-awesome-skills", skill: "mcp-builder", tags: ["agents", "ai", "llm", "mcp"] },
  { id: "sickn33/antigravity-awesome-skills/skill-developer", repo: "sickn33/antigravity-awesome-skills", skill: "skill-developer", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/skill-creator", repo: "sickn33/antigravity-awesome-skills", skill: "skill-creator", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/using-superpowers", repo: "sickn33/antigravity-awesome-skills", skill: "using-superpowers", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/computer-use-agents", repo: "sickn33/antigravity-awesome-skills", skill: "computer-use-agents", tags: ["agents", "ai", "automation", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/parallel-agents", repo: "sickn33/antigravity-awesome-skills", skill: "parallel-agents", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/dispatching-parallel-agents", repo: "sickn33/antigravity-awesome-skills", skill: "dispatching-parallel-agents", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/subagent-driven-development", repo: "sickn33/antigravity-awesome-skills", skill: "subagent-driven-development", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/context-window-management", repo: "sickn33/antigravity-awesome-skills", skill: "context-window-management", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/conversation-memory", repo: "sickn33/antigravity-awesome-skills", skill: "conversation-memory", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/behavioral-modes", repo: "sickn33/antigravity-awesome-skills", skill: "behavioral-modes", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/loki-mode", repo: "sickn33/antigravity-awesome-skills", skill: "loki-mode", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/claude-code-guide", repo: "sickn33/antigravity-awesome-skills", skill: "claude code guide", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/cc-skill-continuous-learning", repo: "sickn33/antigravity-awesome-skills", skill: "cc-skill-continuous-learning", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/cc-skill-strategic-compact", repo: "sickn33/antigravity-awesome-skills", skill: "cc-skill-strategic-compact", tags: ["agents", "ai", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/cc-skill-project-guidelines-example", repo: "sickn33/antigravity-awesome-skills", skill: "cc-skill-project-guidelines-example", tags: ["agents", "ai", "communication", "docs", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/blockrun", repo: "sickn33/antigravity-awesome-skills", skill: "blockrun", tags: ["ai", "llm"] },

  // ═══════════════════════════════════════════════════════════════
  // RAG & LLM Frameworks
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/rag-engineer", repo: "sickn33/antigravity-awesome-skills", skill: "rag-engineer", tags: ["agents", "ai", "llm", "rag", "vector-db"] },
  { id: "sickn33/antigravity-awesome-skills/rag-implementation", repo: "sickn33/antigravity-awesome-skills", skill: "rag-implementation", tags: ["agents", "ai", "llm", "rag", "vector-db"] },
  { id: "sickn33/antigravity-awesome-skills/langgraph", repo: "sickn33/antigravity-awesome-skills", skill: "langgraph", tags: ["agents", "ai", "langchain", "llm"] },
  { id: "sickn33/antigravity-awesome-skills/langfuse", repo: "sickn33/antigravity-awesome-skills", skill: "langfuse", tags: ["ai", "llm", "monitoring", "tracing"] },
  { id: "sickn33/antigravity-awesome-skills/crewai", repo: "sickn33/antigravity-awesome-skills", skill: "crewai", tags: ["agents", "ai", "llm"] },

  // ═══════════════════════════════════════════════════════════════
  // Voice & Realtime AI
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/voice-ai-development", repo: "sickn33/antigravity-awesome-skills", skill: "voice-ai-development", tags: ["ai", "api", "llm", "realtime"] },
  { id: "sickn33/antigravity-awesome-skills/voice-agents", repo: "sickn33/antigravity-awesome-skills", skill: "voice-agents", tags: ["agents", "ai", "api", "llm", "realtime"] },
  { id: "sickn33/antigravity-awesome-skills/notebooklm", repo: "sickn33/antigravity-awesome-skills", skill: "notebooklm", tags: ["ai", "docs", "llm"] },

  // ═══════════════════════════════════════════════════════════════
  // API Design & Integration
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/graphql", repo: "sickn33/antigravity-awesome-skills", skill: "graphql", tags: ["agents", "api", "api-designer", "backend", "graphql"] },
  { id: "sickn33/antigravity-awesome-skills/api-patterns", repo: "sickn33/antigravity-awesome-skills", skill: "api-patterns", tags: ["api", "api-designer", "backend"] },
  { id: "sickn33/antigravity-awesome-skills/api-documentation-generator", repo: "sickn33/antigravity-awesome-skills", skill: "api-documentation-generator", tags: ["api", "api-designer", "docs", "technical-writer"] },
  { id: "sickn33/antigravity-awesome-skills/file-uploads", repo: "sickn33/antigravity-awesome-skills", skill: "file-uploads", tags: ["api", "aws", "backend", "backend-developer", "cloudflare"] },
  { id: "sickn33/antigravity-awesome-skills/algolia-search", repo: "sickn33/antigravity-awesome-skills", skill: "algolia-search", tags: ["api", "backend", "frontend"] },

  // ═══════════════════════════════════════════════════════════════
  // E-commerce & Payments
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/shopify-development", repo: "sickn33/antigravity-awesome-skills", skill: "shopify-development", tags: ["agents", "api", "backend", "ecommerce", "frontend", "shopify"] },
  { id: "sickn33/antigravity-awesome-skills/shopify-apps", repo: "sickn33/antigravity-awesome-skills", skill: "shopify-apps", tags: ["agents", "api", "backend", "ecommerce", "frontend", "shopify"] },
  { id: "sickn33/antigravity-awesome-skills/stripe-integration", repo: "sickn33/antigravity-awesome-skills", skill: "stripe-integration", tags: ["api", "auth", "backend", "ecommerce", "stripe"] },
  { id: "sickn33/antigravity-awesome-skills/plaid-fintech", repo: "sickn33/antigravity-awesome-skills", skill: "plaid-fintech", tags: ["api", "backend", "backend-developer", "compliance", "security", "security-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/paywall-upgrade-cro", repo: "sickn33/antigravity-awesome-skills", skill: "paywall-upgrade-cro", tags: ["communication", "ecommerce", "marketing"] },

  // ═══════════════════════════════════════════════════════════════
  // Documentation & Planning
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/brainstorming", repo: "sickn33/antigravity-awesome-skills", skill: "brainstorming", tags: ["agents", "communication", "docs"] },
  { id: "sickn33/antigravity-awesome-skills/concise-planning", repo: "sickn33/antigravity-awesome-skills", skill: "concise-planning", tags: ["agents", "communication", "docs", "technical-writer"] },
  { id: "sickn33/antigravity-awesome-skills/writing-plans", repo: "sickn33/antigravity-awesome-skills", skill: "writing-plans", tags: ["agents", "communication", "docs", "technical-writer"] },
  { id: "sickn33/antigravity-awesome-skills/plan-writing", repo: "sickn33/antigravity-awesome-skills", skill: "plan-writing", tags: ["agents", "communication", "docs", "technical-writer"] },
  { id: "sickn33/antigravity-awesome-skills/executing-plans", repo: "sickn33/antigravity-awesome-skills", skill: "executing-plans", tags: ["agents", "communication", "docs", "technical-writer"] },
  { id: "sickn33/antigravity-awesome-skills/planning-with-files", repo: "sickn33/antigravity-awesome-skills", skill: "planning-with-files", tags: ["agents", "communication", "docs"] },
  { id: "sickn33/antigravity-awesome-skills/writing-skills", repo: "sickn33/antigravity-awesome-skills", skill: "writing-skills", tags: ["agents", "communication", "docs", "technical-writer"] },
  { id: "sickn33/antigravity-awesome-skills/documentation-templates", repo: "sickn33/antigravity-awesome-skills", skill: "documentation-templates", tags: ["docs", "markdown", "technical-writer"] },
  { id: "sickn33/antigravity-awesome-skills/doc-coauthoring", repo: "sickn33/antigravity-awesome-skills", skill: "doc-coauthoring", tags: ["communication", "docs", "technical-writer"] },
  { id: "sickn33/antigravity-awesome-skills/docx", repo: "sickn33/antigravity-awesome-skills", skill: "docx", tags: ["docs"] },
  { id: "sickn33/antigravity-awesome-skills/pdf", repo: "sickn33/antigravity-awesome-skills", skill: "pdf", tags: ["docs"] },
  { id: "sickn33/antigravity-awesome-skills/pptx", repo: "sickn33/antigravity-awesome-skills", skill: "pptx", tags: ["docs"] },
  { id: "sickn33/antigravity-awesome-skills/xlsx", repo: "sickn33/antigravity-awesome-skills", skill: "xlsx", tags: ["docs"] },
  { id: "sickn33/antigravity-awesome-skills/research-engineer", repo: "sickn33/antigravity-awesome-skills", skill: "research-engineer", tags: ["communication", "docs", "python", "technical-writer"] },

  // ═══════════════════════════════════════════════════════════════
  // Marketing & Growth
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/product-manager-toolkit", repo: "sickn33/antigravity-awesome-skills", skill: "product-manager-toolkit", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/content-creator", repo: "sickn33/antigravity-awesome-skills", skill: "content-creator", tags: ["communication", "marketing", "seo"] },
  { id: "sickn33/antigravity-awesome-skills/copywriting", repo: "sickn33/antigravity-awesome-skills", skill: "copywriting", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/copy-editing", repo: "sickn33/antigravity-awesome-skills", skill: "copy-editing", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/marketing-ideas", repo: "sickn33/antigravity-awesome-skills", skill: "marketing-ideas", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/marketing-psychology", repo: "sickn33/antigravity-awesome-skills", skill: "marketing-psychology", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/app-store-optimization", repo: "sickn33/antigravity-awesome-skills", skill: "app-store-optimization", tags: ["android", "communication", "ios", "marketing", "mobile-developer", "seo"] },
  { id: "sickn33/antigravity-awesome-skills/seo-fundamentals", repo: "sickn33/antigravity-awesome-skills", skill: "seo-fundamentals", tags: ["communication", "marketing", "seo"] },
  { id: "sickn33/antigravity-awesome-skills/seo-audit", repo: "sickn33/antigravity-awesome-skills", skill: "seo-audit", tags: ["communication", "marketing", "seo"] },
  { id: "sickn33/antigravity-awesome-skills/programmatic-seo", repo: "sickn33/antigravity-awesome-skills", skill: "programmatic-seo", tags: ["communication", "marketing", "seo"] },
  { id: "sickn33/antigravity-awesome-skills/schema-markup", repo: "sickn33/antigravity-awesome-skills", skill: "schema-markup", tags: ["communication", "marketing", "seo"] },
  { id: "sickn33/antigravity-awesome-skills/geo-fundamentals", repo: "sickn33/antigravity-awesome-skills", skill: "geo-fundamentals", tags: ["ai", "marketing", "seo"] },
  { id: "sickn33/antigravity-awesome-skills/competitor-alternatives", repo: "sickn33/antigravity-awesome-skills", skill: "competitor-alternatives", tags: ["communication", "marketing", "seo"] },
  { id: "sickn33/antigravity-awesome-skills/launch-strategy", repo: "sickn33/antigravity-awesome-skills", skill: "launch-strategy", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/pricing-strategy", repo: "sickn33/antigravity-awesome-skills", skill: "pricing-strategy", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/free-tool-strategy", repo: "sickn33/antigravity-awesome-skills", skill: "free-tool-strategy", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/referral-program", repo: "sickn33/antigravity-awesome-skills", skill: "referral-program", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/paid-ads", repo: "sickn33/antigravity-awesome-skills", skill: "paid-ads", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/social-content", repo: "sickn33/antigravity-awesome-skills", skill: "social-content", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/viral-generator-builder", repo: "sickn33/antigravity-awesome-skills", skill: "viral-generator-builder", tags: ["frontend", "marketing", "ui"] },

  // ═══════════════════════════════════════════════════════════════
  // CRO & User Experience
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/onboarding-cro", repo: "sickn33/antigravity-awesome-skills", skill: "onboarding-cro", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/form-cro", repo: "sickn33/antigravity-awesome-skills", skill: "form-cro", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/page-cro", repo: "sickn33/antigravity-awesome-skills", skill: "page-cro", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/popup-cro", repo: "sickn33/antigravity-awesome-skills", skill: "popup-cro", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/signup-flow-cro", repo: "sickn33/antigravity-awesome-skills", skill: "signup-flow-cro", tags: ["auth", "communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/ab-test-setup", repo: "sickn33/antigravity-awesome-skills", skill: "ab-test-setup", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/analytics-tracking", repo: "sickn33/antigravity-awesome-skills", skill: "analytics-tracking", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/segment-cdp", repo: "sickn33/antigravity-awesome-skills", skill: "segment-cdp", tags: ["api", "communication", "marketing"] },

  // ═══════════════════════════════════════════════════════════════
  // Email & Communications
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/email-systems", repo: "sickn33/antigravity-awesome-skills", skill: "email-systems", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/email-sequence", repo: "sickn33/antigravity-awesome-skills", skill: "email-sequence", tags: ["communication", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/internal-comms", repo: "sickn33/antigravity-awesome-skills", skill: "internal-comms", tags: ["communication", "docs"] },
  { id: "sickn33/antigravity-awesome-skills/notion-template-business", repo: "sickn33/antigravity-awesome-skills", skill: "notion-template-business", tags: ["communication", "docs", "marketing"] },
  { id: "sickn33/antigravity-awesome-skills/zapier-make-patterns", repo: "sickn33/antigravity-awesome-skills", skill: "zapier-make-patterns", tags: ["automation", "communication", "marketing"] },

  // ═══════════════════════════════════════════════════════════════
  // Bots & Realtime
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/telegram-bot-builder", repo: "sickn33/antigravity-awesome-skills", skill: "telegram-bot-builder", tags: ["api", "realtime"] },
  { id: "sickn33/antigravity-awesome-skills/telegram-mini-app", repo: "sickn33/antigravity-awesome-skills", skill: "telegram-mini-app", tags: ["api", "frontend", "mobile-developer", "ui"] },
  { id: "sickn33/antigravity-awesome-skills/discord-bot-architect", repo: "sickn33/antigravity-awesome-skills", skill: "discord-bot-architect", tags: ["api", "node", "python", "realtime"] },
  { id: "sickn33/antigravity-awesome-skills/slack-bot-builder", repo: "sickn33/antigravity-awesome-skills", skill: "slack-bot-builder", tags: ["api", "node", "python", "realtime"] },
  { id: "sickn33/antigravity-awesome-skills/slack-gif-creator", repo: "sickn33/antigravity-awesome-skills", skill: "slack-gif-creator", tags: ["animation", "communication", "ui"] },
  { id: "sickn33/antigravity-awesome-skills/twilio-communications", repo: "sickn33/antigravity-awesome-skills", skill: "twilio-communications", tags: ["api", "realtime"] },

  // ═══════════════════════════════════════════════════════════════
  // CRM & Business Integrations
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/salesforce-development", repo: "sickn33/antigravity-awesome-skills", skill: "salesforce-development", tags: ["api", "backend", "backend-developer"] },
  { id: "sickn33/antigravity-awesome-skills/hubspot-integration", repo: "sickn33/antigravity-awesome-skills", skill: "hubspot-integration", tags: ["api", "backend", "backend-developer"] },
  { id: "sickn33/antigravity-awesome-skills/moodle-external-api-development", repo: "sickn33/antigravity-awesome-skills", skill: "moodle-external-api-development", tags: ["api", "backend", "backend-developer"] },

  // ═══════════════════════════════════════════════════════════════
  // Performance & Optimization
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/performance-profiling", repo: "sickn33/antigravity-awesome-skills", skill: "performance-profiling", tags: ["performance", "performance-engineer"] },
  { id: "sickn33/antigravity-awesome-skills/web-performance-optimization", repo: "sickn33/antigravity-awesome-skills", skill: "web-performance-optimization", tags: ["backend", "frontend", "performance", "performance-engineer"] },

  // ═══════════════════════════════════════════════════════════════
  // Game Development
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/game-development", repo: "sickn33/antigravity-awesome-skills", skill: "game-development", tags: ["frontend", "game-dev", "ui"] },

  // ═══════════════════════════════════════════════════════════════
  // i18n / Localization
  // ═══════════════════════════════════════════════════════════════
  { id: "sickn33/antigravity-awesome-skills/i18n-localization", repo: "sickn33/antigravity-awesome-skills", skill: "i18n-localization", tags: ["frontend", "i18n"] },
];

/**
 * Get all skills from the catalog
 */
export function getSkillsCatalog(): SkillCatalogEntry[] {
  return SKILLS_CATALOG_SEED;
}

/**
 * Find a skill by ID
 */
export function findSkillById(id: string): SkillCatalogEntry | undefined {
  return SKILLS_CATALOG_SEED.find((s) => s.id === id);
}

/**
 * Find skills by tag
 */
export function findSkillsByTag(tag: Tag): SkillCatalogEntry[] {
  return SKILLS_CATALOG_SEED.filter((s) => s.tags.includes(tag));
}

/**
 * Find skills by repo
 */
export function findSkillsByRepo(repo: string): SkillCatalogEntry[] {
  return SKILLS_CATALOG_SEED.filter((s) => s.repo === repo);
}
