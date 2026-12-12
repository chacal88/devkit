#!/usr/bin/env python3
"""The scrub of change archive-project-slug-scrub (tasks.md H-3) and its verify mode.

Run from the worktree root:

    python3 -I <this file> (--dry-run | --write | --verify <rev> [--at <rev>])
        --login <login> [--login <login>] --handle <handle> [--keep <phrase>]...

The logins, the handle and the kept phrases are arguments: no name is written here. The output is
counts and paths, never a line's content.
"""
import argparse
import os
import re
import subprocess
import sys

ARCHIVE = "openspec/changes/archive"
# R1: a project-folder name of a home path, at the check's boundaries, the whole name taken.
SLUG = re.compile(rb"(?:(?<![^ \t\"'`=:(/])|(?<=[A-Za-z0-9]-))-(?:users|home)-[A-Za-z0-9][A-Za-z0-9_]*", re.I)
# R2: the mode, the link count, then the owner and group columns of an `ls -l` line.
LS_LINE = re.compile(rb"([-dlcbps][-rwxsStT]{9}[@+.]?\s+\d+\s+)(\S+)(\s+)(\S+)(?=\s)")
COUNTS = ("files", "lines", "slug-lines", "slug-matches", "ls-lines", "handle-lines", "pattern-lines")
FAILURES = ("paths-differ", "line-count-differ", "mismatches", "left-slug", "left-ls", "left-lower")


class GitError(Exception):
    """A git command the scrub needs failed."""


class Rules:
    def __init__(self, logins, handles):
        self.logins = {os.fsencode(login) for login in logins}
        self.handles = [os.fsencode(handle) for handle in handles]

    def _user(self, column):
        return b"user" if column in self.logins else column

    def ls_columns(self, line):
        return LS_LINE.sub(lambda m: m[1] + self._user(m[2]) + m[3] + self._user(m[4]), line)

    def handle(self, line):
        for handle in self.handles:
            line = line.replace(b"The owner (" + handle + b")", b"The owner")
        return line

    def pattern(self, line):
        for login in self.logins:
            line = line.replace(b'"' + login + rb"\|", rb'"<login>\|')
        return line

    def apply(self, line, counts):
        """The line after R1 to R4; `counts` gains what each rule changed."""
        out, slugs = SLUG.subn(b"$HOME", line)
        counts["slug-matches"] += slugs
        counts["slug-lines"] += bool(slugs)
        for key, rule in (("ls-lines", self.ls_columns), ("handle-lines", self.handle), ("pattern-lines", self.pattern)):
            after = rule(out)
            counts[key] += after != out
            out = after
        counts["lines"] += out != line
        return out

    def apply_file(self, data, counts):
        out = b"\n".join(self.apply(line, counts) for line in data.split(b"\n"))
        counts["files"] += out != data
        return out


def git(*args, stdin=None):
    done = subprocess.run(["git", *args], input=stdin, capture_output=True)
    if done.returncode:
        raise GitError(f"git {args[0]} exited {done.returncode}: {done.stderr.decode(errors='replace').strip()}")
    return done.stdout


def tracked_paths():
    return [path for path in git("ls-files", "-z", ARCHIVE).split(b"\0") if path]


def read(path):
    with open(path, "rb") as f:
        return f.read()


def worktree_files():
    return {path: read(path) for path in tracked_paths() if os.path.isfile(path)}


def rev_files(rev):
    """path -> bytes of every archive file of the commit `rev`."""
    commit = git("rev-parse", "--verify", "--end-of-options", rev + "^{commit}").strip().decode()
    entries = [entry.split(b"\t", 1) for entry in git("ls-tree", "-r", "-z", commit, "--", ARCHIVE).split(b"\0") if entry]
    blobs = git("cat-file", "--batch", stdin=b"".join(meta.split()[2] + b"\n" for meta, _ in entries))
    files, at = {}, 0
    for _, path in entries:
        end = blobs.index(b"\n", at)
        size = int(blobs[at:end].split()[2])
        files[path] = blobs[end + 1:end + 1 + size]
        at = end + 1 + size + 1
    return files


def scrub(rules, write):
    counts = dict.fromkeys(COUNTS, 0)
    for path in tracked_paths():
        data = read(path)
        out = rules.apply_file(data, counts)
        if write and out != data:
            with open(path, "wb") as f:
                f.write(out)
    return counts


def name_searches(args):
    """(the kept phrases, a whole-word search for a login or the handle), both in any letter case."""
    keep = re.compile("|".join(map(re.escape, sorted(args.keep, key=len, reverse=True))), re.I) if args.keep else None
    names = "|".join(map(re.escape, args.login + args.handle))
    return keep, re.compile(rf"(?<![A-Za-z0-9_])(?:{names})(?![A-Za-z0-9_])", re.I)


def left_over(rules, target, args, counts):
    keep, word = name_searches(args)
    for data in target.values():
        for line in data.split(b"\n"):
            counts["left-slug"] += bool(SLUG.search(line))
            counts["left-ls"] += rules.ls_columns(line) != line
            text = line.decode("utf-8", errors="surrogateescape")
            found = word.findall(keep.sub(" ", text) if keep else text)
            if found:
                lower = any(name == name.lower() for name in found)
                counts["left-lower" if lower else "left-capital"] += 1


def verify(rules, args):
    """(counts, the failing places) of the target archive against the rules applied to `args.verify`."""
    base = rev_files(args.verify)
    target = rev_files(args.at) if args.at else worktree_files()
    counts = dict.fromkeys(COUNTS + FAILURES + ("left-capital",), 0)
    places = []
    for path in sorted(base.keys() | target.keys()):
        expected = rules.apply_file(base[path], counts).split(b"\n") if path in base else None
        if expected is None or path not in target:
            counts["paths-differ"] += 1
            places.append((path, 0))
            continue
        lines = target[path].split(b"\n")
        if len(lines) != len(expected):
            counts["line-count-differ"] += 1
            places.append((path, 0))
        for n, (want, got) in enumerate(zip(expected, lines), 1):
            if want != got:
                counts["mismatches"] += 1
                places.append((path, n))
    left_over(rules, target, args, counts)
    return counts, places


def summary(counts):
    return " ".join(f"{key}={value}" for key, value in counts.items())


def parse_args():
    ap = argparse.ArgumentParser(description="scrub the account names from the archived changes")
    mode = ap.add_mutually_exclusive_group(required=True)
    mode.add_argument("--dry-run", action="store_true", help="count, write nothing")
    mode.add_argument("--write", action="store_true", help="rewrite the archive files the rules change")
    mode.add_argument("--verify", metavar="REV", help="compare the archive with the rules applied to REV")
    ap.add_argument("--at", metavar="REV", help="with --verify: compare this commit, not the working tree")
    ap.add_argument("--login", action="append", required=True, help="a system account name (repeatable)")
    ap.add_argument("--handle", action="append", required=True, help="the name in parentheses of the retro lines")
    ap.add_argument("--keep", action="append", default=[], help="a person-name phrase the verify does not count")
    args = ap.parse_args()
    if args.at and not args.verify:
        ap.error("--at needs --verify")
    if not all(args.login + args.handle + args.keep):
        ap.error("an empty --login, --handle or --keep")
    return args


def main():
    args = parse_args()
    rules = Rules(args.login, args.handle)
    try:
        if not args.verify:
            print(summary(scrub(rules, args.write)))
            return 0
        counts, places = verify(rules, args)
    except GitError as error:
        print(error, file=sys.stderr)
        return 2
    for path, n in places:
        print(f"mismatch {os.fsdecode(path)}:{n}")
    print(summary(counts))
    return 1 if any(counts[key] for key in FAILURES) else 0


if __name__ == "__main__":
    sys.exit(main())
