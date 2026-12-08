# Release note

packs:
- devkit-compozy: patch

## generating the agents also refreshes the installed agents and their digests

- **devkit-compozy**: `gen-agents.mjs` without `--check`, when the root holds a readable
  `.compozy/kit-manifest.json`, writes each installed agent that is absent, unedited since its recorded
  digest, or already equal to its new template from that template, sets its digest in the manifest, and
  names each copy it refreshed; an installed agent the project edited is left with its digest and named,
  with the installer as the way to see its difference. The manifest is rewritten in the installer's
  format, and only when a digest changed. A root with no `.compozy/` or no readable manifest is written
  as before, and `--check` still writes nothing.
- Repository: `docs/compozy-kit.md` states what the generator now refreshes; tests in
  `gen-agents.test.mjs`.
