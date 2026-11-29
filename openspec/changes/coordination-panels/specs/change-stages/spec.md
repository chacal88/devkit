<!-- devkit-stage specs result=passed attempt=16 commit=ca5c15cf4358015ff08f81747a371065b60bbf40 -->
# Spec Delta

## ADDED Requirements

### Requirement: The JSON readout carries the stage titles and reasons in the chosen language
With `--json`, each stage SHALL also carry `titleText`, its title in the `--lang` language as the
script's `flow.json` gives it (the English title when that language has none), and `reasonText`, the
sentence of its reason in that language; `next` SHALL also carry `reasonText`. The fields `title` and
`reason` SHALL stay as they are, in English.

#### Scenario: Portuguese
- **WHEN** the checker runs with `--json --lang pt-BR` on a change mid-flow
- **THEN** the `requirements` stage's `titleText` is `Requisitos (grill)` and its `title` is `Requirements (grill)`, and each `reasonText` is the Portuguese sentence the text readout prints for that stage

#### Scenario: English, and a title with no translation
- **WHEN** the checker runs with `--json --lang en`, or the script's `flow.json` gives a stage no `pt-BR` title and the checker runs with `--lang pt-BR`
- **THEN** that stage's `titleText` is its English title

#### Scenario: The other readers are unchanged
- **WHEN** the change loop, the project loop or the roadmap loop computes a change's stages
- **THEN** the report they read has neither `titleText` nor `reasonText`, and every other field is as before
