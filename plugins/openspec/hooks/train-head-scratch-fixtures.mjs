// The owned-pin case of the scratch kind of train-head-gate: a change that owns its pin test `pin.test.mjs`, lists it in its tasks
// and records the owner's approval of that plan, so a run can ask an implementer a fix inside approved tasks.
// A test helper no hook runs; it only calls the fixtures and the readers of the approval.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { commitAll } from './test-fixtures.mjs';
import { addChange, prove, git, DEFAULT_TASKS } from './delivery-train-fixtures.mjs';
import { approvalState, planDigest, namesReleaseTag } from './deliver-check.mjs';
import { approvalText } from './change-loop.mjs';

// Green while the change's record keeps its unnumbered name `docs/adr/foo.md`.
const PIN = "import { existsSync } from 'node:fs';\nprocess.exit(existsSync('docs/adr/foo.md') ? 0 : 1);\n";
const TASKS = `${DEFAULT_TASKS}- [x] 1.2 Keep \`pin.test.mjs\` green: it pins the record \`docs/adr/foo.md\` by its unnumbered name, which the train's join numbers\n`;
const READINESS = (id) => `<!-- devkit-stage readiness result=passed attempt=1 commit=none -->\n# Readiness review: ${id}\n\n## 1. Decision\n- Status: APPROVED\n- Ready to implement: yes\n`;

// Builds the change with `addChange`, then writes the approval as `record-approval` does and proves the new head.
export function addOwnedPinChange(p, id, { gates = [], pr = true, files = {}, at = null, branch = id, staged = false } = {}) {
  const own = {
    'pin.test.mjs': PIN,
    'docs/adr/foo.md': '# foo\n',
    [`openspec/changes/${id}/decisions.md`]: '- ADR: `docs/adr/foo.md` — foo\n',
    [`openspec/changes/${id}/readiness.md`]: READINESS(id),
  };
  const entry = addChange(p, id, { gates, pr, at, branch, staged, tasks: TASKS, files: { ...own, ...files } });
  const dir = join(entry.wt, 'openspec', 'changes', id);
  const a = approvalState(dir, { release: namesReleaseTag(entry.wt) });
  writeFileSync(join(dir, 'approval.md'), approvalText({ id, attempt: 1, commit: git(entry.wt, 'rev-parse', 'HEAD'), readiness: a.readiness, plan: planDigest(dir), release: a.release ?? null, date: '2026-12-06', words: 'approved' }));
  commitAll(entry.wt, `approval of ${id}`);
  prove(entry.wt, id, gates, at, { staged });
  git(entry.wt, 'push', '-q', 'origin', branch);
  return { ...entry, dir };
}
