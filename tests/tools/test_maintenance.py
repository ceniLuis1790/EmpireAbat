# SPDX-FileCopyrightText: 2026 ceniLuis1790
# SPDX-License-Identifier: MIT

import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from parse_abat_log import observed
from prune_abat_static import candidates


class MaintenanceTest(unittest.TestCase):
    def test_discards_query_strings_and_failed_requests(self):
        self.assertEqual(observed([
            'test "GET /static/abat/a?private=1 HTTP/1.1" 200 15',
            'test "GET /static/abat/b HTTP/1.1" 404 0',
            'test "GET /other HTTP/1.1" 200 0',
        ]), ["/static/abat/a"])

    def test_refuses_unmatched_or_invalid_input(self):
        with tempfile.TemporaryDirectory() as temp:
            for lines in ([], ["/static/abat/missing"], ["/static/abat/%2E%2E/file"]):
                with self.assertRaises(ValueError):
                    candidates(Path(temp), lines)

    def test_default_preview_and_explicit_subset(self):
        with tempfile.TemporaryDirectory() as temp:
            base = Path(temp) / "staging"
            base.mkdir()
            for name in ["а", "b", "c"]:
                (base / name).touch()
            paths = Path(temp) / "paths"
            paths.write_text("/static/abat/%D0%B0\n")
            command = [sys.executable, "prune_abat_static.py", base, paths]
            self.assertEqual(json.loads(subprocess.check_output(command)), ["b", "c"])
            self.assertTrue((base / "b").exists())
            review = Path(temp) / "review.json"
            review.write_text('["b", "../paths"]')
            self.assertNotEqual(subprocess.run(command + ["--apply", review], capture_output=True).returncode, 0)
            self.assertTrue((base / "b").exists())
            review.write_text('["b"]')
            subprocess.check_output(command + ["--apply", review])
            self.assertEqual(sorted(p.name for p in base.iterdir()), ["c", "а"])
