// Prints gitFacts(<root>).dirty as JSON, read through this worktree's deliver-check.mjs (design D-7).
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const { gitFacts } = await import(join(here, '..', '..', '..', '..', '..', 'plugins', 'openspec', 'hooks', 'deliver-check.mjs'));
console.log(JSON.stringify(gitFacts(process.argv[2]).dirty));
