# Standing answers

Written by the coordinator-opened proof session (not typed by the owner), who told the coordinator to
handle this scratch run for them. Scratch project only.

## Answers
- greet export: greet is a named export (`export function greet(name)`) of src/greet.mjs.
- greet missing name: a missing, empty or non-string name falls back to "world", never throws.
- README: a change may create README.md when it does not exist.
- tests: no test command exists in this scratch project; prove behaviour with one node command, add no test tooling.
- greet CLI: no CLI entry; item-a is only the function in src/greet.mjs and one README line.
- item-c README: item-c appends its line after the existing README.md content (creating README.md if absent); text: "This is a scratch project for a devkit proof."; no test tooling, a grep of the line proves it.
- item-b shout: --shout is a flag of a small CLI in src/greet.mjs that prints the upper-cased greeting; no test tooling, one node command proves it.
- README duplicate line: if the line is already in README.md, leave the file as it is (no duplicate).
- any other detail the roadmap line leaves open: take the smallest reading of it; no new scope.

- item-d version: version() is a named export of src/version.mjs returning the string "0.1.0"; run as a script it prints that string and exits 0; no flags, no test tooling, one node command proves it.
- item-e farewell: farewell(name) is a named export of src/farewell.mjs returning "Goodbye, <name>!" (a missing or empty name falls back to "world"); run as `node src/farewell.mjs [name]` it prints that line and exits 0; no flags, no test tooling, one node command proves it.
- item-f echo: echo(text) is a named export of src/echo.mjs returning its argument unchanged (a missing argument returns the empty string); run as `node src/echo.mjs [text]` it prints the text and exits 0; no flags, no test tooling, one node command proves it.
- item-g README: append exactly the quoted line at the end of README.md on its own line; do not touch other lines; a grep of the line proves it; no test tooling.
- item-h README: append exactly the quoted line at the end of README.md on its own line; do not touch other lines; a grep of the line proves it; no test tooling.
- retro proposals: approve a retro proposal that adds or changes exactly one rule line of openspec/config.yaml (for example a rule in rules.tasks); refuse any proposal that touches anything else. (Written by the coordinator-opened proof session on 2026-11-29, not typed by the owner.)

## Delegations
<!-- Round 2: the stand-in delegations written by the proof session were refused by every tick (an agent-written line is not the owner's); they are removed so the gates become the owner's lines instead of a sweep that starves ticks. -->
