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

## Delegations
- decision: delegated to the coordinator proof session: "take the smallest fix that lets the scratch item go on; the owner told the coordinator to handle this scratch run"
