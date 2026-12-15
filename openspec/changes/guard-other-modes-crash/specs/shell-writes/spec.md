<!-- devkit-stage specs result=passed attempt=1 commit=0712f742614410be23ea95100314a1acdedcd430 -->
# Spec Delta

## ADDED Requirements

### Requirement: The destination of a copy, move or in-place edit is the last of the command's own words
For `cp`, `mv`, `install`, `touch`, `truncate`, `sed -i` and `perl -i`, the shell hook SHALL take the
destination from the command's own words: a redirection and its target are no word, the words end at a
`#` that starts a word, and an unescaped `|` or `&` starts another command, read on its own; a `|`, `&`
or `#` inside a substitution or an expansion does none of this. The redirection and `tee` targets are
read as before.

#### Scenario: Shell syntax after an outside destination
- **WHEN** a sibling worktree's change has no plan approval, and a checkout with no active change runs `cp a.txt <outside>/body.md` or `sed -i '' 's/a/b/' <outside>/body.md` followed by ` 2>/dev/null`, ` 2>&1`, ` | cat`, ` &`, ` # copy it` or ` \` and a new line, where `<outside>` is a folder outside the repository
- **THEN** the command is not refused

#### Scenario: The same command into product code
- **WHEN** the same commands name `src/a.ts` of that checkout as the destination
- **THEN** each is refused for the sibling's missing plan approval

#### Scenario: A sign inside a word
- **WHEN** the command is `cp a b#c` or `touch a\&b`
- **THEN** the destination is `b#c` or `a\&b`

#### Scenario: A sign inside a substitution or an expansion
- **WHEN** the command is `cp $(ls | head -1) src/a.ts`, `cp $(a 2>&1 & b) src/a.ts`, ``cp `ls | head -1` src/a.ts``, `cp <(ls | head -1) src/a.ts`, `cp >(cat | wc) src/a.ts`, `cp $(cat <(ls | head)) src/a.ts`, `mv $((1|2)) src/a.ts`, `cp ${x:-a|b} src/a.ts` or ``cp `a # b` src/a.ts``
- **THEN** the destination is `src/a.ts`
- **AND** for `cp $(ls | head -1) /x/body.md | cat` the destinations are `/x/body.md`, since a `|` after the group still ends the words, and `cat`, the last word as written of a command with a substitution

#### Scenario: A second command after a pipe or an ampersand
- **WHEN** the command is `touch a & touch src/x.ts`, `cp a b & cp c src/d.js`, `cp a b | cp c src/d.js` or `cp a b |& cp c src/d.js`
- **THEN** `src/x.ts` or `src/d.js` is a destination the hook judges, and so is `a` or `b`
- **AND** for `cp a.txt /x/body.md 2>&1 | cat &` the only destination is `/x/body.md`

### Requirement: A continued line is joined as the shell joins it
For the destinations of the shell hook, a line ending in an odd number of `\` SHALL be one line with the
next, the two joined with nothing between, except inside a comment or a here-document; a line ending in
an even number SHALL NOT continue, and a `\` and a new line inside double quotes SHALL stay inside the
string.

#### Scenario: A comment or a here-document that ends in a backslash
- **WHEN** a comment line ends in `\` and the next line is `cp c src/d.js`, or a here-document's body line ends in `\` and the command goes on after its terminator with `cp c src/d.js`
- **THEN** `src/d.js` is a destination the hook judges

#### Scenario: Backslashes at a line end
- **WHEN** a line `cp x /w/src\` is followed by a line `/a.ts`, or a line `echo a\\` is followed by a line `cp x src/a.ts`
- **THEN** the destination is `/w/src/a.ts` in the first, and `src/a.ts` in the second

### Requirement: A command the hook cannot read exactly is also judged by its words as written
When the command, outside its comments, holds a `\` outside quotes once its continued lines are joined, a
backtick, `$(`, `${`, `<(` or `>(`, a single-quoted string holding a `"`, a double-quoted string holding
`$(`, `${` or a backtick, or the redirection `&>`, `>|` or a `>&` not followed by a digit or `-`, the
shell hook SHALL also judge the last word of each of its segments as written (split at `&&`, `||`, `;`
and new lines).

#### Scenario: A command the hook cannot read exactly
- **WHEN** the command is `cp a\ #1 src/a.ts`, ``cp \`x src/a.ts``, `cp \${x src/a.ts`, `cp ${f%(*} src/a.ts`, `cp ${x//(/_} src/a.ts`, `cp "a'b" 'c' "d # e" src/a.ts` or `cp "$(a "x | y")" src/a.ts`
- **THEN** `src/a.ts` is a destination the hook judges

#### Scenario: A redirection to a file the hook does not capture
- **WHEN** the command is `cp a /x/b &>src/x.ts`, `cp a /x/b >|src/x.ts` or `cp a /x/b >&src/x.ts`
- **THEN** `/x/b` is a destination the hook judges, and so is the command's last word as written
