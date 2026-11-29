// Loaded in a child Node process with `--import` (NODE_OPTIONS) by scripts/git-fake.mjs's wrappers (ADR [git-seam-tests],
// D-6): it installs a fake from the state file named by DEVKIT_GIT_FAKE_STATE, so a hook started by a test reaches the
// test's repositories through the seam, writes what it changed back at exit and records what it refused. With the
// variable missing it installs a fake that refuses every call, naming the variable. No pack ships this file.
import { installFromState } from './git-fake.mjs';

installFromState();
