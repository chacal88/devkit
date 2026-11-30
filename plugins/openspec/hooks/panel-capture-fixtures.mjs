// The panel's captures and the shape of a JSON value, shared by the tests that pin each capture of plugins/panel/hooks/fixtures/ to the
// command that prints it (coordination-panels T-20; review round 1, test-coverage F1): fixtures/board.ts to `status --board`
// (roadmap-board.test.mjs), fixtures/flow.ts to `flow-check --json` (flow-check.test.mjs) and fixtures/state.ts to `state`
// (change-state-stages.test.mjs).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PANEL_FIXTURES = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'panel', 'hooks', 'fixtures');

// The JSON value of the String.raw literal named `name` in `file` of the panel's fixtures: an exported constant
// (`export const NAME = String.raw\`...\``) or a quoted key of an exported record (`'name': String.raw\`...\``). A capture holds no
// backtick, so its literal ends at the first one.
export function captureOf(file, name) {
  const text = readFileSync(join(PANEL_FIXTURES, file), 'utf8');
  const at = [`export const ${name} = String.raw\``, `export const ${name}: `, `'${name}': String.raw\``].map((head) => text.indexOf(head)).find((i) => i >= 0);
  assert.ok(at !== undefined, `fixtures/${file} has no String.raw literal named ${name}`);
  const open = text.indexOf('String.raw`', at) + 'String.raw`'.length;
  return JSON.parse(text.slice(open, text.indexOf('`', open)));
}

// Each JSON path of a value with the set of its types (`[]` for an array's items), and the keys of the objects found at each path.
// A path of `open` (an open map, such as a reason's params, whose keys depend on another field) is typed and not walked into.
export function shapeOf(value, { open = [] } = {}) {
  const types = new Map();
  const keys = new Map();
  const walk = (v, path) => {
    const type = v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;
    if (!types.has(path)) types.set(path, new Set());
    types.get(path).add(type);
    if (open.includes(path)) return;
    if (type === 'array') for (const item of v) walk(item, `${path}[]`);
    else if (type === 'object') {
      if (!keys.has(path)) keys.set(path, []);
      keys.get(path).push(Object.keys(v).sort().join(','));
      for (const [k, item] of Object.entries(v)) walk(item, `${path}.${k}`);
    }
  };
  walk(value, '');
  return { types, keys };
}

// `{ path: [types] }` of a shape's types, sorted, for a deepEqual that names every path that differs.
export const typesTable = (shape) => Object.fromEntries([...shape.types].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([path, types]) => [path, [...types].sort()]));
// `{ path: [key sets] }` of a shape's objects, each distinct key set once, sorted.
export const keysTable = (shape) => Object.fromEntries([...shape.keys].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([path, sets]) => [path, [...new Set(sets)].sort()]));
