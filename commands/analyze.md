---
description: "Preview what agents-init would change, without writing anything"
---

# Preview agents-init

1. Go to the repository root (`git rev-parse --show-toplevel`, or the current directory).

2. Run the preview:

   ```bash
   npx -y agents-init@2 --dry-run $ARGUMENTS
   ```

   It writes no files.

3. Summarize the output:
   - files it would create or update, and existing files it would keep
   - every MCP server and skill, with the reason and the link that the output gives

4. Do not apply anything. If the user is happy with the preview, point them to
   `/agents-init:run`.
