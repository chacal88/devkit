# Release note

packs:
- devkit-openspec: patch

## a roadmap tick fired in another folder is refused with a line naming both folders

- **devkit-openspec**: the tick's prompt hook (`hooks/tick-gate.mjs`) no longer lets a firing of a
  roadmap run's scheduled task pass silently when it runs outside its project. A scheduled task runs in
  the folder of the session that created it, so a task created from a session opened elsewhere fired
  every five minutes, reached the model and did nothing. Now, when the prompt names a project that
  chose devkit and the session runs in another project's folder or in a folder in no project, the
  hook blocks the firing before the model with one line naming both folders and saying to delete the
  task in the app and type `/devkit roadmap` in a session of the project, and logs the block with the
  reason `folder-mismatch` when `DEVKIT_HOOK_LOG` is set. A prompt naming a project that did not choose
  devkit still gets no output, and a firing in the project's own folder, or of a task whose name is no
  task id of the project, behaves as before. The flow page and the pack's README
  say so.
- Repository: one test per condition in `plugins/openspec/hooks/tick-gate.test.mjs` replaces the test
  that pinned the silence.
