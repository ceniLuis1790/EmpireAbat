# SPDX-FileCopyrightText: 2026 ceniLuis1790
# SPDX-License-Identifier: MIT

"""Compare a static staging copy with observed paths. Default to a dry run."""

import argparse
import json
from pathlib import Path
from urllib.parse import unquote

from parse_abat_log import PREFIX


def candidates(base, lines):
    keep = set()
    for line in lines:
        if not line.startswith(PREFIX):
            raise ValueError("Expected ABAT paths only")
        name = unquote(line[len(PREFIX):], errors="strict")
        if any(part in ("", ".", "..") for part in name.split("/")) or "\\" in name:
            raise ValueError("Invalid relative path")
        keep.add(name)
    if base.is_symlink() or base.resolve().parent == base.resolve():
        raise ValueError("Select a real staging directory")
    files = set()
    for item in base.rglob("*"):
        if item.is_symlink():
            raise ValueError("Unexpected symlink in staging directory")
        if item.is_file():
            files.add(item.relative_to(base).as_posix())
    if not files.intersection(keep):
        raise ValueError("No matching paths. Check the directory and observed list")
    return sorted(files - keep)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base", type=Path, help="Disposable staging directory")
    parser.add_argument("observed", type=Path, help="Path list from parse_abat_log.py")
    parser.add_argument("--apply", type=Path, help="Remove only names in a reviewed JSON array")
    args = parser.parse_args()
    names = candidates(args.base, args.observed.read_text(encoding="utf-8").splitlines())
    if args.apply is None:
        print(json.dumps(names, indent=2))
    else:
        approved = json.loads(args.apply.read_text(encoding="utf-8"))
        if not isinstance(approved, list) or not all(isinstance(s, str) and s in names for s in approved):
            parser.error("Approved list must contain only current candidates")
        for name in sorted(set(approved)):
            (args.base / name).unlink()
        print(f"removed={len(set(approved))}")
