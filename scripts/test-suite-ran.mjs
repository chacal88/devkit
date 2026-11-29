// The second reporter of a judged file of scripts/test-suite.mjs (loop-place-and-evidence-followups D-1): one JSON line,
// `{ name, nesting }`, per counted `test:pass` or `test:fail` event. A test marked skip or todo is not counted. It imports nothing.
export default async function* ran(source) {
  for await (const event of source) {
    if (event.type !== 'test:pass' && event.type !== 'test:fail') continue;
    const { data } = event;
    if (data.details?.type !== 'test') continue;
    if (data.skip !== undefined && data.skip !== false) continue;
    if (data.todo !== undefined && data.todo !== false) continue;
    yield `${JSON.stringify({ name: data.name, nesting: data.nesting })}\n`;
  }
}
