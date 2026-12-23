---
description: "Preview what agents-init would change, without writing anything"
---

# Preview agents-init

1. Go to the repository root (`git rev-parse --show-toplevel`, or the current directory).

2. Run the preview:

   ```bash
   npx -y agents-init@latest --dry-run $ARGUMENTS
   ```

   It writes no files. If the `claude` CLI is on PATH, it makes one short call to
   detect technologies; `--no-claude` skips that.

3. Summarize the output:
   - files it would create or update, and existing files it would keep
   - every MCP server with its URL or package
   - the subagents and skills it would install

4. Do not apply anything. If the user is happy with the preview, point them to
   `/agents-init:run`.
