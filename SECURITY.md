# Security Policy

## Supported Versions

We release patches for security vulnerabilities in the latest minor version.

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly:

1. **Do NOT** open a public GitHub issue for security vulnerabilities
2. Use GitHub's private vulnerability reporting feature (preferred):
   - Go to the [Security tab](https://github.com/Paldom/agents-init/security)
   - Click "Report a vulnerability"
   - Provide details about the vulnerability
3. Or email the maintainer directly (see package.json for author contact)

### What to Include

- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### Response Timeline

- We aim to acknowledge reports within 48 hours
- We'll provide an estimated timeline for a fix within 7 days
- We'll notify you when the vulnerability is fixed

## Security Measures

This project implements several security measures:

### Code Security

- TypeScript strict mode enabled
- ESLint with security rules
- CodeQL scanning on every PR
- Regular dependency updates via Dependabot

### Supply Chain Security

- Pinned GitHub Actions to full commit SHAs
- npm package provenance attestations
- Minimal runtime dependencies
- OpenSSF Scorecard monitoring

### File Handling

- Secret files are excluded from analysis (`.env`, `*.pem`, credentials, etc.)
- Atomic file writes to prevent partial writes
- No execution of analyzed code

### CLI Security

- Shell injection prevention (arguments passed safely)
- Timeouts on external command execution
- Clear error messages without exposing sensitive data

## Scope

This security policy applies to:

- The `agents-init` npm package
- The CLI tool (`npx agents-init`)
- All code in this repository

## Acknowledgments

We appreciate responsible disclosure and will acknowledge security researchers who report valid vulnerabilities (with their permission).
