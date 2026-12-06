# Release note

packs:
- devkit-openspec: patch

## two requests written at once keep two numbers

- **devkit-openspec**: `writeRequest` of `hooks/request-file.mjs` (the `request` verb of
  `roadmap-loop.mjs`) first claims its number with an exclusive create of `requests/.<n>.claim`, then
  creates `requests/<n>-<gate>.md` exclusively; either create finding its file present moves to the next
  number. Two writers at once (two ticks, or a tick and a typed session) now keep both requests under two
  numbers, of the same gate or of two gates; before, the second could overwrite the first or reuse its
  number. The next number is taken above both the requests and the claims; a claim left by a writer that
  died only skips its number. Readers ignore the claims, and the request and answer formats do not
  change. Any other write error is thrown as before.
- Repository: tests in `plugins/openspec/hooks/request-file.test.mjs` (two two-process races and one
  test per guard).
