#!/usr/bin/env node
// archive-links: after `openspec archive` moves openspec/changes/<id>/ to openspec/changes/archive/<YYYY-MM-DD>-<id>/ (one folder
// deeper), give every relative link of the folder's Markdown files that left the folder one more `../`, so it resolves again
// (round-29-link-and-criteria-fixes D-3). It reads a link as `check_links` of scripts/check.py does. It stages and commits
// nothing. No dependencies.
//
//   node archive-links.mjs --change <id> [--json]      (run at the repository root)
//
// Exit 0 done (also with nothing to rewrite), 2 no archived folder of the id or more than one (nothing written), 3 usage error.

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ARCHIVE_DIR = 'openspec/changes/archive';
export const USAGE = 'usage: node archive-links.mjs --change <id> [--json]';

export class ArchiveLinksError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'ArchiveLinksError';
    this.code = code; // the exit code of the command line
  }
}

const SKIPPED = /^(https?:|mailto:|#)/;

// `text` with the fenced blocks and the backtick spans blanked to spaces (newlines kept), as check_links removes them, so an offset
// of the result is an offset of `text`.
function blanked(text) {
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  return text.replace(/```[\s\S]*?```/g, blank).replace(/`[^`\n]*`/g, blank);
}

function markdownFiles(dir) {
  const found = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...markdownFiles(path));
    else if (name.endsWith('.md')) found.push(path);
  }
  return found;
}

function archivedFolders(root, id) {
  const dir = join(root, ARCHIVE_DIR);
  if (!existsSync(dir)) return [];
  const own = new RegExp(`^\\d{4}-\\d{2}-\\d{2}-${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
  return readdirSync(dir).filter((name) => own.test(name) && statSync(join(dir, name)).isDirectory()).sort();
}

// Rewrites the links of the archived folder of change `id` under `root`; returns { change, folder, rewritten: [{ file, from, to }] }.
export function rewriteArchivedLinks(root, id) {
  const folders = archivedFolders(root, id);
  if (folders.length === 0) throw new ArchiveLinksError(`no archived folder of ${id} under ${ARCHIVE_DIR}/`, 2);
  if (folders.length > 1) throw new ArchiveLinksError(`more than one archived folder of ${id} under ${ARCHIVE_DIR}/: ${folders.join(', ')}`, 2);
  const folder = join(root, ARCHIVE_DIR, folders[0]);
  const oldFolder = join(root, 'openspec', 'changes', id);
  const rewritten = [];
  for (const file of markdownFiles(folder)) {
    const text = readFileSync(file, 'utf8');
    const newDir = dirname(file);
    const oldDir = join(oldFolder, relative(folder, newDir));
    const file_ = relative(root, file).split(sep).join('/');
    let out = '';
    let last = 0;
    for (const m of blanked(text).matchAll(/\]\(([^)\s]+)\)/g)) {
      const link = m[1];
      if (SKIPPED.test(link) || link.startsWith('/')) continue;
      const path = link.split('#')[0];
      if (existsSync(resolve(newDir, path))) continue;
      const before = resolve(oldDir, path);
      const outside = before !== oldFolder && !before.startsWith(oldFolder + sep);
      if (!outside || !existsSync(before)) continue;
      const start = m.index + 2;
      out += `${text.slice(last, start)}../${link}`;
      last = start + link.length;
      rewritten.push({ file: file_, from: link, to: `../${link}` });
    }
    if (last > 0) writeFileSync(file, out + text.slice(last));
  }
  return { change: id, folder: `${ARCHIVE_DIR}/${folders[0]}`, rewritten };
}

function parseArgs(argv) {
  let change = null;
  let json = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--json') json = true;
    else if (argv[i] === '--change' && i + 1 < argv.length && !argv[i + 1].startsWith('--')) change = argv[++i];
    else throw new ArchiveLinksError(USAGE, 3);
  }
  if (change === null) throw new ArchiveLinksError(USAGE, 3);
  return { change, json };
}

export function main(argv, root = process.cwd()) {
  try {
    const { change, json } = parseArgs(argv);
    const { folder, rewritten } = rewriteArchivedLinks(root, change);
    if (json) {
      process.stdout.write(`${JSON.stringify({ version: 1, change, folder, rewritten }, null, 2)}\n`);
    } else {
      for (const r of rewritten) process.stdout.write(`${r.file}: ${r.from} -> ${r.to}\n`);
      process.stdout.write(`${rewritten.length} link${rewritten.length === 1 ? '' : 's'} rewritten\n`);
    }
    return 0;
  } catch (e) {
    if (!(e instanceof ArchiveLinksError)) throw e;
    process.stderr.write(`${e.message}\n`);
    return e.code;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) process.exit(main(process.argv.slice(2)));
