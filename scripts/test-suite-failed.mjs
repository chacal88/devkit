// A reporter of scripts/test-suite.mjs when DEVKIT_TRAIN_REPORT_DIR is set (train-failure-record D-3): one JSON line, `{ name, error }`,
// per failing test, `name` being the test's full name, its parents' names joined by ` > `. It imports nothing.

// The runner's own wrapper of a file (a crash at load, a bad exit): at nesting 0, its name the file's path from the working folder while
// `file` is the absolute path. A reporter gets no file argument, so the two are related here.
const isFileWrapper = (data) => data.nesting === 0 && `${process.cwd()}/${data.name}` === data.file;

function errorText(error) {
  const value = 'cause' in error ? error.cause : error; // Node wraps a test's error in ERR_TEST_FAILURE
  return typeof value?.stack === 'string' ? value.stack : String(value);
}

export default async function* failed(source) {
  const names = []; // the names of the open tests, by nesting
  for await (const event of source) {
    const { type, data } = event;
    if (type === 'test:start') names[data.nesting] = data.name;
    if (type !== 'test:fail' || isFileWrapper(data)) continue;
    if (data.todo !== undefined) continue; // a failing todo test is no failing test
    const { error } = data.details;
    if (error.failureType === 'subtestsFailed') continue; // a parent that failed only because a subtest did
    yield `${JSON.stringify({ name: [...names.slice(0, data.nesting), data.name].join(' > '), error: errorText(error) })}\n`;
  }
}
