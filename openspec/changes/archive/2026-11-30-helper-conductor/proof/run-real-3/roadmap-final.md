# Roadmap

## Round 1: conductor real run
- [x] item-a: add src/greet.mjs exporting greet(name) that returns "Hello, <name>!", and one line about it in README.md
- [ ] item-g: append one line to README.md: "Round 2 line g: first of two sibling lines."
- [ ] item-h: append one line to README.md: "Round 2 line h: second of two sibling lines."
- [ ] item-b (after: item-a): add a --shout flag to greet that upper-cases the result. It adds a public command-line contract (a new capability that other tools will rely on), so it belongs in the full devkit script (why: capability)
- [ ] item-c: add a second line to README.md saying the project is a scratch project for a devkit proof
- [ ] item-d: add src/version.mjs that exports version() returning "0.1.0" and, run as `node src/version.mjs`, prints it. It adds a public command-line contract (a new capability other tools will rely on), so it belongs in the full devkit script (why: capability)
- [ ] item-e: add src/farewell.mjs that exports farewell(name) and, run as `node src/farewell.mjs [name]`, prints the farewell line. It adds a public command-line contract (a new capability other tools will rely on), so it belongs in the full devkit script (why: capability)
- [ ] item-f: add src/echo.mjs that exports echo(text) returning the text unchanged and, run as `node src/echo.mjs <text>`, prints it. It adds a public command-line contract (a new capability other tools will rely on), so it belongs in the full devkit script (why: capability)
