# Release note

packs: []

## The suite runner hides the developer's Claude Code session id from each test file

- Repository: `scripts/test-suite.mjs` deletes `CLAUDE_CODE_SESSION_ID` from the environment of each test
  file, as it already does with the `DEVKIT_*` and `CLAUDE_PLUGIN_OPTION_*` user settings, so a test that
  spawns a script with `process.env` no longer reads the transcript of the session that started the suite.
  A test that needs a session sets it itself. No pack changes.
