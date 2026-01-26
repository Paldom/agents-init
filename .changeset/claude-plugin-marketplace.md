---
"agents-init": patch
---

Add Claude Code plugin marketplace capability

- Add `.claude-plugin/plugin.json` and `marketplace.json` manifests
- Add plugin commands: `/agents-init:analyze`, `/agents-init:run`, `/agents-init:help`
- Rename generated command from `/scaffold` to `/agents-init`
- Add deprecated `scaffold.md` shim for backwards compatibility
- Update all repository URLs to github.com/Paldom/agents-init
