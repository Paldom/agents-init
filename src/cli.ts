#!/usr/bin/env node

import { NOTICE } from "./index.js";

console.error(NOTICE);
process.exitCode = process.argv.includes("--help") ? 0 : 1;
