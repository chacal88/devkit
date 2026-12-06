// The delivery row of a change: deliver-check's next step with its actor, agent and final state, and the four overrides the change loop applies (design D9). Read-only: never writes, never fetches.

import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execGit, spawnGit } from './guard.mjs';
import { ADR_DIRS, changeAdrs } from './deliver-check.mjs';
import { PIN_FILE, classifyConflict, assignBlockingAt, resolveRoadmapTicks } from './release-merge.mjs';

function git(root, args) {
  return execGit(['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
}
function gitOk(root, args) {
  try { git(root, args); return true; } catch { return false; }
}
const resolves = (root, ref) => gitOk(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]);

const step = (name, reason, extra = {}) => ({ step: name, reason, ...extra });

const TDD = 'devkit-core:tdd-implementer';
const COMMIT = 'devkit-core:commit-and-pr';
const PLANNER = 'devkit-core:change-planner';
const SUBAGENT = {
  implement: TDD, 'fix-review': TDD, 'fix-defect': TDD, 'fix-checks': TDD, 'apply-proposals': TDD, 'resolve-release-conflict': TDD, 'rejoin-train': TDD,
  'resolve-base-conflict': TDD,
  commit: COMMIT, 'open-pr': COMMIT, push: COMMIT, 'open-archive-pr': COMMIT,
  'open-prs': COMMIT, 'open-test-pr': COMMIT, 'push-support': COMMIT, 'move-test-pr': COMMIT, 'open-test-archive-pr': COMMIT,
  'resolve-support-conflict': TDD, 'fix-resolution': TDD,
  verify: 'devkit-core:pr-verifier',
  'renumber-adr': TDD,
  'fix-train-head': TDD,
  retro: 'general-purpose',
  plan: PLANNER, 'revise-plan': PLANNER,
  readiness: 'devkit-core:plan-readiness-reviewer',
  audit: 'devkit-core:plan-reality-auditor',
};
const MAIN = ['edit-pr-body', 'enable-auto-merge', 'disable-auto-merge', 'update-branch', 'assign-release', 'archive', 'tick-roadmap', 'tag-release', 'answer', 'worktree', 'rebase', 'rerun-checks',
  'checkout-support', 'merge-into-support', 'close-boarded-pr', 'rejoin-archive', 'conductor-task'];
const ASKABLE = ['stop-retro-answers', 'stop-plan-approval', 'create', 'new-change', 'grill', 'approve'];
const OWNER = ['ready', 'archive-pr-ready', 'archive-prs-ready', 'ready-test-branch', 'ready-base', 'boarded', 'draft-pr', 'stop-review-deadlock', 'stop-readiness-blocked', 'stop-audit-unverifiable'];
const GITHUB = ['wait-checks', 'wait-merge', 'on-train', 'wait-train'];
const STOP = ['stop-plan-mode', 'stop-branch', 'stop-merge-setup', 'stop-archive', 'blocked', 'stop-not-approved'];

// The static map of design D9: { actor, agent?, askable? } for a `next.step`.
// The actor and agent of each deliver-check step.
export function actorOf(step) {
  if (SUBAGENT[step]) return { actor: 'subagent', agent: SUBAGENT[step] };
  if (step === 'review' || step === 'review-resolution') return { actor: 'review' };
  if (step === 'gate') return { actor: 'gate' };
  if (MAIN.includes(step)) return { actor: 'main' };
  if (ASKABLE.includes(step)) return { actor: 'owner', askable: true };
  if (OWNER.includes(step)) return { actor: 'owner', askable: false };
  if (GITHUB.includes(step)) return { actor: 'github' };
  if (STOP.includes(step)) return { actor: 'stop' };
  // Steps that end a change's row without an actor; anything else is a deliver-check step this map lacks.
  if (step === 'archived' || step === 'wait-dependencies') return { actor: 'none' };
  return { actor: 'stop', reason: `unknown step ${step}` };
}

const OWNER_GATE = {
  create: 'schema', 'new-change': 'schema', grill: 'grill', approve: 'plan approval', 'stop-plan-approval': 'plan approval',
  'stop-retro-answers': 'retro answers', 'stop-readiness-blocked': 'readiness BLOCKED', 'stop-audit-unverifiable': 'plan audit UNVERIFIABLE',
};

// The final or runnable state of a change (design D2, AC-7). `summary` is deliver-check's.
export function stateOf(next, { summary = '' } = {}) {
  switch (next.actor) {
    case 'subagent': case 'review': case 'gate': case 'main': return `ready to run: ${next.step}`;
    case 'owner':
      if (next.step === 'ready') return `waiting for the owner: merge PR #${next.number ?? ''}`.trim();
      if (next.step === 'archive-pr-ready') return `waiting for the owner: merge archive PR #${next.number ?? ''}`.trim();
      if (next.step === 'archive-prs-ready') return `waiting for the owner: merge archive PRs ${next.list ?? ''}`.trim();
      if (next.step === 'ready-test-branch') return `waiting for the owner: merge PR #${next.number ?? ''} to ${next.branch ?? ''}`.trim();
      if (next.step === 'ready-base') return `waiting for the owner: merge PR #${next.number ?? ''} to ${next.base ?? ''}`.trim();
      if (next.step === 'stop-review-deadlock') return `waiting for the owner: review deadlock (${(next.reviewers || []).join(', ')})`;
      if (next.step === 'answer') return `waiting for the owner: PR decision ${next.url ?? ''}`.trim();
      return `waiting for the owner: ${OWNER_GATE[next.step] ?? next.step}`;
    case 'github': return `waiting on GitHub: ${next.step === 'wait-checks' ? 'checks' : next.waitingFor ?? next.step}`;
    case 'stop':
      if (next.step === 'stop-plan-mode') return `blocked: ship mode plan for ${next.schema ?? ''}`.trim();
      if (next.blockedState) return next.blockedState;
      return /^blocked\b/.test(summary) ? [summary, next.reason].join(': ') : `blocked: ${[summary, next.reason].filter(Boolean).join(': ')}`;
    default:
      if (next.step === 'archived') return 'archived';
      if (next.step === 'wait-dependencies') return `waiting on ${next.ids.join(', ')}${next.archive ? ' (archive)' : ''}`;
      return next.reason ?? next.step;
  }
}

export function deliveryStep(change, report) {
  let next = { ...report.next, ...actorOf(report.next.step) };
  if (next.step === 'answer') next = { ...next, actor: 'owner', askable: false, url: report.pr?.url ?? '' };
  if (next.step === 'ready' && next.number === undefined) next = { ...next, number: report.pr?.number };
  if (next.step === 'stop-plan-mode') next = { ...next, schema: report.schema };
  return { next, state: stateOf(next, { summary: report.summary }) };
}

// ---------------------------------------------------------------- the overrides (design D9)

const RELEASE_MERGE = join(dirname(fileURLToPath(import.meta.url)), 'release-merge.mjs');

// The PR this checkout's branch is open for: the change PR, or the archive PR after the merge.
const openPrOf = (state) => {
  const pr = state.archive ? state.archive.pr : state.pr;
  return pr && pr.state === 'OPEN' ? pr : null;
};

// A release merge made in this checkout and not pushed yet: GitHub still reports the PR in conflict, but HEAD
// already holds origin/<base> and is ahead of the PR head (release-merge-conflict D-2).
function unpushedMerge(root, ref, pr) {
  if (!pr?.headRefOid) return false;
  let head;
  try { head = git(root, ['rev-parse', 'HEAD']).trim(); } catch { return false; }
  return pr.headRefOid !== head
    && gitOk(root, ['merge-base', '--is-ancestor', ref, 'HEAD'])
    && gitOk(root, ['merge-base', '--is-ancestor', pr.headRefOid, 'HEAD']);
}

// The paths git merge-tree reports as conflicted between origin/<base> and HEAD: { paths } | { clean: true } | { error }.
function conflictedPaths(root, ref) {
  const r = spawnGit(['-C', root, 'merge-tree', '--write-tree', '--name-only', '--no-messages', ref, 'HEAD'], { encoding: 'utf8' });
  if (r.status === 0) return { clean: true };
  if (r.status !== 1) return { error: true };
  const lines = r.stdout.split('\n');
  const paths = [];
  for (const line of lines.slice(1)) { if (line === '') break; paths.push(line); }
  return { paths };
}

// The three versions of `path` the pin merge needs before the merge: the merge base, origin/<base> and HEAD (null when absent).
function threeVersions(root, ref, path) {
  const mb = (() => { try { return git(root, ['merge-base', ref, 'HEAD']).trim(); } catch { return null; } })();
  const at = (rev) => { if (rev === null) return null; try { return git(root, ['show', `${rev}:${path}`]); } catch { return null; } };
  return { base: at(mb), ours: at(ref), theirs: at('HEAD') };
}

// Override 3: an ADR number the default branch took (roadmap-sessions-upfront D-10). The ADR files the branch added since it left
// `ctx.ref` whose four-digit number another file of the same folder has on `ctx.ref` are each renumbered to the next free number of
// the folder, in the order of their numbers: the implementer does it and rewrites the references, and the owner is not asked. The
// same path on both sides is no clash (the branch was merged); a `ctx.ref` that does not resolve gives no override. For a change with a
// release note, `<dir>/<NNNN>-<slug>.md` of a record its decisions.md lists as `<dir>/<slug>.md` is left out: that number is the release
// step's (release-at-merge D-10); a numbered record such a change lists keeps this rule.
export { ADR_DIRS }; // the folders live in deliver-check.mjs (release-at-merge D-2)
const ADR_FILE = /^(\d{4})-(.+\.md)$/;
function adrClash(ctx, row, noted = false) {
  const root = row.worktree;
  if (!root || !resolves(root, ctx.ref)) return null;
  try {
    const mergeBase = git(root, ['merge-base', ctx.ref, 'HEAD']).trim();
    const added = new Set(git(root, ['diff', '--name-only', '--diff-filter=A', mergeBase, 'HEAD']).split('\n').filter(Boolean));
    const listing = (rev, dir) => git(root, ['ls-tree', '--name-only', rev, `${dir}/`]).split('\n').filter(Boolean);
    const numberOf = (path) => ADR_FILE.exec(path.slice(path.lastIndexOf('/') + 1));
    const assigned = new Set(noted ? changeAdrs(root, null, row.id) : []);
    const stepNumbers = (p) => assigned.has(`${p.slice(0, p.lastIndexOf('/'))}/${numberOf(p)[2]}`);
    const files = [];
    for (const dir of ADR_DIRS) {
      const onBase = listing(ctx.ref, dir);
      const onBranch = listing('HEAD', dir);
      let top = Math.max(0, ...[...onBase, ...onBranch].map((p) => Number(numberOf(p)?.[1] ?? 0)));
      const clashes = onBranch
        .filter((p) => added.has(p) && numberOf(p) && !stepNumbers(p) && !onBase.includes(p) && onBase.some((b) => numberOf(b)?.[1] === numberOf(p)[1]))
        .sort((a, b) => numberOf(a)[1].localeCompare(numberOf(b)[1]) || a.localeCompare(b));
      for (const from of clashes) {
        top += 1;
        const number = String(top).padStart(4, '0');
        files.push({ from, to: `${dir}/${number}-${numberOf(from)[2]}`, number });
      }
    }
    if (!files.length) return null;
    return step('renumber-adr', `an ADR number the base took: ${files.map((f) => `renumber ${f.from} to ${f.to} and every reference`).join('; ')}`, { files });
  } catch { return null; }
}

// Override 1: a PR in conflict. Release files only: resolve-release-conflict; anything else: resolve-base-conflict
// (coordinator-loop-fixes D-5). A conflict git cannot classify, and a head that is not in local history, stay blocked. A change with a
// release note gets assignConflict below in its place, which classifies by the release step's own rule (release-at-merge D-31).
function releaseConflict(ctx, row, state, report) {
  const n = report.next;
  const onChange = n.step === 'blocked' && n.item === 5 && n.conflict === true;
  const onArchive = n.step === 'stop-archive' && n.archiveStep === 'archive-pr' && n.conflict === true;
  if (!onChange && !onArchive) return null;
  const pr = openPrOf(state);
  if (unpushedMerge(row.worktree, ctx.ref, pr)) {
    const command = ['git', 'push', 'origin', state.branch];
    return onChange
      ? step('push', `the release merge is not pushed yet; PR #${pr.number} still has ${pr.headRefOid.slice(0, 7)}`, { number: pr.number, branch: state.branch, command })
      : step('open-archive-pr', `the release merge is not pushed yet; archive PR #${pr.number} still has ${pr.headRefOid.slice(0, 7)}; push it`, { number: pr.number, branch: state.branch, command });
  }
  const where = onChange ? 'item 5' : 'archive (archive-pr)';
  const stop = (message, extra = {}) => ({ ...step('blocked', message, extra), blockedState: `blocked: ${message}` });
  const found = conflictedPaths(row.worktree, ctx.ref);
  if (found.error) {
    return stop(`${where} ${onChange ? '(cannot classify the conflict: git merge-tree --write-tree needs git 2.38)' : ': cannot classify the conflict: git merge-tree --write-tree needs git 2.38'}`);
  }
  if (found.clean) {
    if (pr?.headRefOid && !gitOk(row.worktree, ['merge-base', '--is-ancestor', pr.headRefOid, 'HEAD'])) {
      const short = pr.headRefOid.slice(0, 7);
      return stop(onChange ? `item 5 (PR #${pr.number} head ${short} is not in local history)` : `archive (archive-pr): PR #${pr.number} head ${short} is not in local history`);
    }
    return state.ship === 'merge' && pr ? step('update-branch', `GitHub reports a conflict but ${ctx.ref} merges cleanly; update the branch`, { number: pr.number }) : null;
  }
  const others = classifyConflict(found.paths, (p) => threeVersions(row.worktree, ctx.ref, p)).blocking;
  if (others.length) {
    return step('resolve-base-conflict', `the PR conflicts with ${ctx.base} outside the release files: ${others.join(', ')}`, {
      number: pr?.number ?? null, paths: [...found.paths].sort(), others: [...others].sort(), base: ctx.base, archive: onArchive,
    });
  }
  return step('resolve-release-conflict', `the PR conflicts only in release files${found.paths.includes(PIN_FILE) ? ' and the CI pin' : ''}: ${found.paths.join(', ')}`, {
    number: pr?.number ?? null, paths: [...found.paths].sort(), base: ctx.base,
    command: ['node', RELEASE_MERGE, '--base', ctx.base, '--json'],
  });
}

// Override 1 for a change with a release note (release-at-merge D-31): on every `assign-release` (in place of the conflict stop, with
// `conflict: true`, or for a branch behind or a base that moved), the merge of `ctx.ref` is classified by the release step's own rule
// (`assignBlockingAt`): a conflict its masked merge resolves keeps `assign-release`; any other path is `resolve-base-conflict` for the
// implementer, with `noted`. A merge made here and not pushed while GitHub reports the conflict is pushed plainly first; with the conflict
// reported, a conflict git cannot classify, and a clean merge whose PR head is not in local history, stop as releaseConflict stops.
function assignConflict(ctx, row, state, report) {
  const n = report.next;
  if (n.step !== 'assign-release') return null;
  const reported = n.conflict === true;
  const pr = openPrOf(state);
  if (reported && unpushedMerge(row.worktree, ctx.ref, pr)) {
    return step('push', `the merge of ${ctx.ref} is not pushed yet; PR #${pr.number} still has ${pr.headRefOid.slice(0, 7)}`, {
      number: pr.number, branch: state.branch, command: ['git', 'push', 'origin', state.branch],
    });
  }
  const stop = (message) => ({ ...step('blocked', message), blockedState: `blocked: ${message}` });
  const found = conflictedPaths(row.worktree, ctx.ref);
  if (found.error) return reported ? stop('item 5 (cannot classify the conflict: git merge-tree --write-tree needs git 2.38)') : null;
  if (found.clean) {
    if (reported && pr?.headRefOid && !gitOk(row.worktree, ['merge-base', '--is-ancestor', pr.headRefOid, 'HEAD'])) {
      return stop(`item 5 (PR #${pr.number} head ${pr.headRefOid.slice(0, 7)} is not in local history)`);
    }
    return null;
  }
  const others = assignBlockingAt(row.worktree, { target: ctx.ref, conflicts: found.paths, id: row.id, file: state.release?.file ?? null });
  if (!others.length) return null;
  return step('resolve-base-conflict', `the PR conflicts with ${ctx.base} outside the release lines the release step writes: ${others.join(', ')}`, {
    number: pr?.number ?? null, paths: [...found.paths].sort(), others, base: ctx.base, archive: false, noted: true,
  });
}

// Override 4: an archive that left a train for a conflict (delivery-train D-2). Once its train ended, the archive merges the base
// when that conflicts only in release files, the CI pin and roadmap ticks (`rejoin-archive`, a session step that runs
// `release-merge.mjs --base <base> --roadmap-ticks` in the archive's worktree and is followed by a plain push); a merge made
// here and not pushed yet is pushed first; any other conflict, a spec edited by two archives for one, stops for the owner.
export function trainRejoin(ctx, row, state, report) {
  const n = report.next;
  if (n.step !== 'rejoin-archive') return null;
  const pr = openPrOf(state);
  const stop = (message, extra = {}) => ({ ...step('stop-archive', message, { archiveStep: 'train-left', ...extra }), blockedState: `blocked: ${message}` });
  if (unpushedMerge(row.worktree, ctx.ref, pr)) {
    return step('open-archive-pr', `the merge of ${ctx.ref} is not pushed yet; archive PR #${pr.number} still has ${pr.headRefOid.slice(0, 7)}; push it`, { number: pr.number, branch: state.branch, command: ['git', 'push', 'origin', state.branch] });
  }
  const found = conflictedPaths(row.worktree, ctx.ref);
  if (found.error) return stop(`archive of ${row.id} left train ${n.train}: cannot classify its conflict with ${ctx.base} (git merge-tree --write-tree needs git 2.38)`);
  if (found.paths) {
    const blocking = classifyConflict(found.paths, (p) => threeVersions(row.worktree, ctx.ref, p), { roadmap: resolveRoadmapTicks }).blocking;
    if (blocking.length) return stop(`archive of ${row.id} left train ${n.train} and conflicts with ${ctx.base} in ${blocking.join(', ')}; resolve them on ${state.branch}`, { paths: blocking });
  }
  return step('rejoin-archive', `archive of ${row.id} left train ${n.train}: merge ${ctx.ref} into ${state.branch}, then push`, {
    number: pr?.number ?? n.number, branch: state.branch, base: ctx.base, paths: found.paths ?? [], train: n.train, root: row.worktree,
    command: ['node', RELEASE_MERGE, '--base', ctx.base, '--roadmap-ticks', '--json'],
  });
}

// deliver-check's report as a delivery row, after the overrides that need git (D9): the release-file conflict and the archive that
// left a train, except that auto-merge is switched off before anything else. A change with a release note gets no release-file
// conflict override: its conflicts are the release step's (`assign-release`, release-at-merge D-10), except one the step's masked merge
// does not resolve, which assignConflict hands to `resolve-base-conflict` (release-at-merge D-31).
export function deliveryRow(ctx, row, d) {
  const plain = deliveryStep(row, d.report);
  const info = { delivered: { summary: d.report.summary, met: d.report.met, next: d.report.next } };
  if (d.report.next.step === 'disable-auto-merge') return { ...plain, ...info };
  if (d.report.next.step === 'rejoin-train') {
    const next = { ...plain.next, base: ctx.base };
    return { next, state: stateOf(next, { summary: d.report.summary }), ...info };
  }
  const noted = Boolean(d.state?.release?.noted);
  const override = adrClash(ctx, row, noted) ?? (noted ? assignConflict(ctx, row, d.state, d.report) : releaseConflict(ctx, row, d.state, d.report)) ?? trainRejoin(ctx, row, d.state, d.report);
  if (!override) return { ...plain, ...info };
  const next = { ...override, ...actorOf(override.step) };
  return { next, state: stateOf(next, { summary: d.report.summary }), ...info };
}
