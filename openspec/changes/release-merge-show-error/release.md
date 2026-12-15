# Release note

packs:
- devkit-openspec: patch

## The release step reads a file git could not read whole as no file

- **devkit-openspec**: the `show` helper of `release-merge.mjs`, which reads a file at a revision for the
  `assign-release` step, the train's join and the `--base` merge, no longer takes a `git show` result that carries
  an error as the file's text. Over the 64 MiB read buffer, git can answer status 0 with `ENOBUFS` and a cut
  output; that result now reads as no file, as the delivery checker's reader already does. A file read whole is
  read as before.
