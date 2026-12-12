# Release note

packs:
- devkit-openspec: patch

## The status board says how a ready change of a session run goes on

- **devkit-openspec**: on the `/devkit status` board of a roadmap run of item sessions (a typed run with
  no scheduled task), a ready open change no longer reads "goes on at the next tick of the run", a tick
  such a run does not have. Its row reads "goes on in its own session" when its item's session is live,
  and "has no session: type /devkit roadmap again to start one" when the session was lost, refused, not
  started yet, or the change is no item of the run; for a change of a named roadmap the command names
  that roadmap ("type /devkit roadmap alpha again"), since the bare command runs only the default
  roadmap. Both rows exist in English and in Brazilian Portuguese. A run that records its scheduled task keeps "goes on at the next tick of the run". The
  change's state, its reason `ready` and the JSON board are unchanged.
