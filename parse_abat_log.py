# SPDX-FileCopyrightText: 2026 ceniLuis1790
# SPDX-License-Identifier: MIT

"""Extract observed ABAT paths from a local combined access log, without queries."""

import argparse
from collections import deque
from pathlib import Path
import re

PREFIX = "/static/abat/"


def observed(lines):
    paths = set()
    for line in lines:
        match = re.search(r'"(?:GET|HEAD) (/static/abat/[^ ]+) HTTP/[\d.]+" 200 ', line)
        if match:
            path = match[1].split("?", 1)[0].split("#", 1)[0]
            if path != PREFIX:
                paths.add(path)
    return sorted(paths)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("log", type=Path)
    parser.add_argument("output", type=Path, help="New, private path list")
    args = parser.parse_args()
    with args.log.open(errors="replace") as log:
        used = observed(deque(log, maxlen=2000))
    with args.output.open("x", encoding="utf-8") as output:
        output.chmod(0o600)
        output.writelines(path + "\n" for path in used)
    print(f"observed={len(used)}")
