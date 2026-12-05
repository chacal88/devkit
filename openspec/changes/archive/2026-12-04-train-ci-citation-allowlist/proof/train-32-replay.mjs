// The replay of train 32 (train-ci-citation-allowlist AC-3, design D-5): the join 66dda833 judged by the train check's own exported
// functions, as deliver-check.mjs of the working tree holds them. Run from the worktree root:
//   node openspec/changes/train-ci-citation-allowlist/proof/train-32-replay.mjs
// It prints one line per changed path (the id of the first item that accepts it, or `refused`), then what the full list refuses and what
// the list without `join-citations` refuses (the rule of the plan's base). Exit 3: one of the three commits is not in the local history
// (nothing is fetched). Exit 0 otherwise. It is not a test: a test never reads the repository's history.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const { releaseTagOf, trainOwnAccepts, trainCommitOutside } = await import(pathToFileURL(join(root, 'plugins/openspec/hooks/deliver-check.mjs')).href);

const JOIN = '66dda833';
const PARENTS = ['e1a8a7b7', 'a1bb10e3'];

for (const commit of [JOIN, ...PARENTS]) {
  if (spawnSync('git', ['-C', root, 'cat-file', '-e', `${commit}^{commit}`]).status !== 0) {
    process.stderr.write(`train-32-replay: commit ${commit} is not in the local history\n`);
    process.exit(3);
  }
}

const items = trainOwnAccepts(root, { record: 'openspec/trains/32.md', releaseFile: releaseTagOf(root), changes: ['git-seam-tests'] });
const refusedBy = (list) => trainCommitOutside(root, JOIN, PARENTS, list);

const first = new Map();
const noting = items.map((item) => ({
  ...item,
  accepts: (path, before, after) => {
    const accepted = item.accepts(path, before, after);
    if (accepted) first.set(path, item.id);
    return accepted;
  },
}));
const changed = refusedBy([]);
const refused = refusedBy(noting);
const base = refusedBy(items.filter((item) => item.id !== 'join-citations'));

const listed = (paths) => (paths.length ? paths.join(', ') : 'nothing');
process.stdout.write([
  `train 32: join ${JOIN} (parents ${PARENTS.join(', ')}), ${changed.length} changed paths`,
  ...changed.map((path) => `  ${first.get(path) ?? 'refused'}  ${path}`),
  `new rule refuses: ${listed(refused)}`,
  `base rule refuses: ${listed(base)}`,
  '',
].join('\n'));
