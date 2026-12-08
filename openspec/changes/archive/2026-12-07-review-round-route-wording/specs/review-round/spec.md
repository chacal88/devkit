<!-- devkit-stage specs result=passed attempt=1 commit=afb46cf2622a85948b5ca127fc5d3b0d6805555b -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The writer prompt names a shell route to the same path when the Write tool refuses it
The writer prompt SHALL say, on the line right after the one naming the verdict file's path, that when the
Write tool refuses that path the writer writes the same file, with the same content, through the Bash tool
as one heredoc whose delimiter is quoted (`<<'DEVKIT_VERDICT_EOF'`) and whose redirection target is that
same path, unquoted, and never to another folder. The line SHALL be
the same on both paths of the round, with or without a preamble, and SHALL name neither `Verdict:` nor
`Commit:`.

#### Scenario: Every kind of outcome carries the route (AC-1)
- **WHEN** the writer prompt is built for an `approved`, a `rejected` and a `declined` outcome of a round whose change folder is `openspec/changes/demo`
- **THEN** in each prompt the line after `Write your verdict file openspec/changes/demo/reviews/<reviewer>.md, overwriting it, and write nothing else.` is the route line naming `cat > openspec/changes/demo/reviews/<reviewer>.md <<'DEVKIT_VERDICT_EOF'`, and the prompt holds that line once

#### Scenario: A resolution round names its own folder (AC-1)
- **WHEN** the round's `args` set `verdictDir: "reviews/resolution"`
- **THEN** the route line names `openspec/changes/demo/reviews/resolution/<reviewer>.md`, the same path as the line before it, and no other path

#### Scenario: Both paths, with and without a preamble (AC-2)
- **WHEN** a round runs once on the `workflow` path and once through `review-round.mjs outcomes` on the `agents` path, each with an empty preamble and with the preamble `PRE`
- **THEN** every writer call of the `workflow` path and every entry of `jobs` holds the same route line right after its verdict path line, and the prompts with a preamble start with `PRE` followed by a blank line

#### Scenario: The other lines are unchanged (AC-3)
- **WHEN** the route line is taken out of the writer prompt of a fixed outcome
- **THEN** the rest equals the prompt this round gave before the route line was added, byte for byte; the prompt still names `Verdict:` only in its `line 1:` instruction and `Commit:` only in its `line 2:` instruction, and a file written from it passes `review-round.mjs check-file`
