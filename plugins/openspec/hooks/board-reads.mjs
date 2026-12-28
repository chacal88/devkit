// What the status board reads beside the placing (panel-readable-roadmap D-2 to D-5): the short title of a line and the name of a
// roadmap, from the roadmap file's leads and from the data file of a language, the day of a branch's last commit and which changes of
// this clone another machine claims. Nothing here
// decides anything about a run; every read that fails answers as if there were nothing to read.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { execGit } from './guard.mjs';

const TITLE_LIMIT = 120;
const TEXT_LIMIT = 400;
const LANGS = ['pt-BR', 'en'];
const DATA_VERSION = 1;

const cut = (text, limit) => {
  const chars = Array.from(text);
  return chars.length > limit ? `${chars.slice(0, limit - 1).join('')}…` : text;
};
const collapse = (text) => text.replace(/\s+/g, ' ').trim();

// The bold at the start of `text` as `{ title, rest }`; null when `text` does not start with one that closes on the same line and
// holds something but white space and one final `.` or `:`.
export function leadOf(text) {
  const s = String(text);
  const close = s.startsWith('**') ? s.indexOf('**', 2) : -1;
  if (close < 0) return null;
  const title = collapse(s.slice(2, close)).replace(/[.:]$/, '').trim();
  return title ? { title: cut(title, TITLE_LIMIT), rest: s.slice(close + 2).trim() } : null;
}

// The roadmap's name and sentence: the first line before the first round that has a lead; null without one.
export function roadmapLeadOf(markdown) {
  for (const line of String(markdown).split(/\r?\n/)) {
    if (/^##\s+\S/.test(line)) return null;
    const lead = leadOf(line);
    if (lead) return { title: lead.title, about: lead.rest ? cut(lead.rest, TEXT_LIMIT) : null };
  }
  return null;
}

// ---------------------------------------------------------------- the data file of a language (D-3)

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
// The value of an own key only, so an id such as `__proto__` reads what the file says and nothing inherited.
const own = (object, key) => (isPlainObject(object) && Object.hasOwn(object, key) ? object[key] : undefined);
const textOf = (value, limit) => {
  const text = typeof value === 'string' ? collapse(value) : '';
  return text ? cut(text, limit) : null;
};

// The `roadmaps` object of `openspec/roadmaps/titles.<lang>.json` under `root`, or `{}` for anything that is not that file as D-3 has it.
export function readNames(root, lang) {
  if (!LANGS.includes(lang)) return {};
  try {
    const data = JSON.parse(readFileSync(join(root, 'openspec', 'roadmaps', `titles.${lang}.json`), 'utf8'));
    const roadmaps = own(data, 'version') === DATA_VERSION ? own(data, 'roadmaps') : undefined;
    return isPlainObject(roadmaps) ? roadmaps : {};
  } catch { return {}; }
}

// The title and sentence of the roadmap `name`, the data file's over the lead of its Markdown.
export function roadmapNames(names, name, markdown) {
  const data = own(names, name);
  const lead = roadmapLeadOf(markdown);
  return {
    title: textOf(own(data, 'name'), TITLE_LIMIT) ?? lead?.title ?? null,
    about: textOf(own(data, 'about'), TEXT_LIMIT) ?? lead?.about ?? null,
  };
}

// The title, description and text of the line `item` of the roadmap `name`: `text` is the file's own, without its lead, the notes
// after it.
export function lineNames(names, name, item) {
  const data = own(own(own(names, name), 'lines'), item.id);
  const lead = leadOf(item.text);
  return {
    title: textOf(own(data, 'title'), TITLE_LIMIT) ?? lead?.title ?? null,
    description: textOf(own(data, 'description'), TEXT_LIMIT),
    text: [lead ? lead.rest : item.text, item.notes].filter(Boolean).join('\n'),
  };
}

// ---------------------------------------------------------------- the changes of this clone that another machine claims (D-5)

// The ids the run files hold a place for; `runs` as `runIndexOf` lists them.
export const occupiedIds = (runs) => new Set(runs.flatMap(({ run }) => Object.keys(run.occupied)));

// Those of `ids` (unfinished changes of this clone) that are away: the claim read on `origin` names a machine other than `machine`, and
// `held` does not have the id.
export function awayIds({ claims, machine, ids, held }) {
  return new Set(ids.filter((id) => {
    const claimed = claims.get(id)?.machine;
    return Boolean(claimed) && claimed !== machine && !held.has(id);
  }));
}

// ---------------------------------------------------------------- the day of a branch's last commit (D-4)

// `YYYY-MM-DD` in the committer's own zone from the text `git cat-file -p` prints of a commit; null for anything else. Only the header
// is read, so a message quoting a committer line is not.
export function commitDayOf(text) {
  const header = String(text).split(/\n\n/, 1)[0];
  const m = /^committer .* (\d+) ([+-])(\d\d)(\d\d)$/m.exec(header);
  if (!m) return null;
  const offset = (m[2] === '-' ? -1 : 1) * (Number(m[3]) * 60 + Number(m[4]));
  const date = new Date((Number(m[1]) + offset * 60) * 1000);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
}

// The day of the commit this clone's remote-tracking ref of `origin/<id>` holds, read with one local git call.
export function lastCommitDay(root, id) {
  try {
    return commitDayOf(execGit(['-C', root, 'cat-file', '-p', `refs/remotes/origin/${id}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
  } catch { return null; }
}
