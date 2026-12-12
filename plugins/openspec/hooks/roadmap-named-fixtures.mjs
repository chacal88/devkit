// The helpers two or more of the six roadmap-named test parts use, in one module so no part copies another's (roadmap-named-split).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import * as GUARD from './guard.mjs';
import * as RUN from './run-file.mjs';
import * as CHANGE from './change-loop.mjs';
import { toolResultLine, jsonOf, doRun, doNext, doStatus, addOpen } from './test-fixtures.mjs';
import { projectWithRoadmaps } from './roadmap-loop-fixtures.mjs';

export const ROUND_ONE = (...lines) => `# Roadmap\n\n## Round 1: flags\n${lines.map((l) => `- ${l}`).join('\n')}\n`;

export const listing = (named) => Object.entries(named).map(([name, text]) => ({ name, file: GUARD.roadmapPath(name), rounds: GUARD.parseRoadmap(text) }));

export const marker = (line) => toolResultLine(`${line}\n{}`);

// The alpha file by its name, so a fixture does not depend on the function under test.
export const alphaFile = (root) => join(dirname(RUN.runFilePath(root)), 'roadmap-run-alpha.json');

export const writeRunAt = (file, patch = {}) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, `${JSON.stringify({ version: 1, places: 1, ...patch })}\n`); };

export const twoRoadmaps = () => projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1') }, { roadmap: ROUND_ONE('[ ] d1') });

export const startsOf = (r) => jsonOf(r.stdout).actions.filter((a) => a.kind === 'start').map((a) => a.change);

// `run` records the run and asks for its scheduled task (helper-conductor D-5) and decides nothing; the decision core these tests pin is `next`'s, on the run `run` recorded
// (same roadmap, same round, a turn the owner typed). Layer: roadmap-loop.mjs#runCmd then #nextCmd.
export function decided(root, words, { session, extra, ...opts } = {}) {
  const ran = doRun(root, words, { session, extra, ...opts });
  if (!ran.stdout.startsWith('devkit-roadmap:')) return ran;
  const [, name, round] = /^devkit-roadmap: (?:(?!round )([a-z][a-z0-9-]*) )?(?:round (\S+) )?(?:\d+|stop)$/.exec(ran.stdout.split('\n')[0]) ?? [];
  return doNext(root, [...(name ? ['--roadmap', name] : []), ...(round ? ['--round', round] : [])], opts);
}

export const say = (key, params) => render('en', key, params);

export const render = CHANGE.render;

export const LINE_TEXT = (why, params) => say(`line.${why}`, params);

export const statusOf = (root) => doStatus(root).stdout;

export const openOnAlpha = () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1') }, { roadmap: ROUND_ONE('[ ] d1') });
  addOpen(root, 'a1');
  addOpen(root, 'd1');
  addOpen(root, 'loose');
  return root;
};

export const rowsOf = (out) => out.split('\n').map((l) => l.trim().replace(/\s+/g, ' '));

export const blockOf = (out, id) => {
  let block = null;
  for (const line of out.split('\n')) {
    if (line && !/^\s/.test(line)) block = line;
    else if (new RegExp(`^\\s+${id}\\s`).test(line)) return block;
  }
  return null;
};
