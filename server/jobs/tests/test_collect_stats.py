"""collect_stats.py 的測試：在暫存資料夾建立真的 Git 專案，再數一次。

用法：
    python3 -m unittest discover -s server/jobs/tests
"""

from __future__ import annotations

import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import collect_stats  # noqa: E402

RUST = """fn main() {}

#[test]
fn adds() {}

#[tokio::test]
async fn waits() {}
"""


class Repo:
    """測試用的小專案；提交日期固定，結果才不會隨時間改變。"""

    def __init__(self, path: Path) -> None:
        self.path = path
        path.mkdir()
        self.git("init", "--quiet", "--initial-branch=main")

    def git(self, *args: str, day: str = "2026-01-05") -> None:
        environment = {
            **os.environ,
            "GIT_AUTHOR_DATE": f"{day}T12:00:00+0800",
            "GIT_COMMITTER_DATE": f"{day}T12:00:00+0800",
            "GIT_CONFIG_GLOBAL": os.devnull,
            "GIT_CONFIG_NOSYSTEM": "1",
        }
        identity = ("-c", "user.name=test", "-c", "user.email=test@example.invalid")
        subprocess.run(["git", "-C", str(self.path), *identity, *args], check=True, env=environment)

    def commit(self, subject: str, day: str, files: dict[str, str]) -> None:
        for name, text in files.items():
            file = self.path / name
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_text(text, encoding="utf-8")
        self.git("add", "--all")
        self.git("commit", "--quiet", "--message", subject, day=day)


class HelperTests(unittest.TestCase):
    def test_week_starts_on_monday(self) -> None:
        self.assertEqual(collect_stats.week_of(date(2026, 1, 5)), date(2026, 1, 5))
        self.assertEqual(collect_stats.week_of(date(2026, 1, 11)), date(2026, 1, 5))

    def test_classify_reads_the_commit_type(self) -> None:
        cases = {
            "feat(ui): add a button": "feat",
            "fix!: stop crashing": "fix",
            "Docs: explain": "docs",
            "wip: half done": "other",
            "no type here": "other",
        }
        for subject, kind in cases.items():
            with self.subTest(subject=subject):
                self.assertEqual(collect_stats.classify(subject), kind)

    def test_generated_files_have_no_language(self) -> None:
        self.assertEqual(collect_stats.language_of("src/main.rs"), "Rust")
        for name in ("vendor/lib.js", "web/dist/app.js", "README.md", "logo.png"):
            with self.subTest(name=name):
                self.assertIsNone(collect_stats.language_of(name))


class ReportTests(unittest.TestCase):
    def setUp(self) -> None:
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.output = self.root / "stats.json"

        first = Repo(self.root / "first")
        first.commit("feat: start", "2026-01-05", {"main.rs": RUST, "vendor/big.js": "x\n" * 500})
        first.git("tag", "v0.1.0")
        first.commit("fix: shorter", "2026-01-20", {"main.rs": "fn main() {}\n"})

        second = Repo(self.root / "second")
        second.commit("chore: 開始", "2026-01-13", {"run.py": "def test_ok():\n    pass\n"})

    def run_job(self, *names: str) -> int:
        projects = self.root / "projects.json"
        projects.write_text(
            json.dumps([{"slug": name, "path": str(self.root / name)} for name in names]),
            encoding="utf-8",
        )
        with redirect_stderr(io.StringIO()), redirect_stdout(io.StringIO()):
            return collect_stats.main(["--projects", str(projects), "--output", str(self.output)])

    def test_counts_every_project_on_one_timeline(self) -> None:
        self.assertEqual(self.run_job("first", "second"), 0)

        report = json.loads(self.output.read_text(encoding="utf-8"))
        first, second = report["projects"]

        self.assertEqual(report["weeks"], ["2026-01-05", "2026-01-12", "2026-01-19"])
        self.assertEqual(first["weekly"], [1, 0, 1])
        self.assertEqual(first["growth"], [7, 0, -6])
        self.assertEqual(first["lines"], {"Rust": 1})
        self.assertEqual(first["tests"], 0)
        self.assertEqual((first["releases"], first["latest"]), (1, "v0.1.0"))
        self.assertEqual(second["weekly"], [0, 1, 0])
        self.assertEqual(second["kinds"], {"chore": 1})
        self.assertEqual(second["tests"], 1)

    def test_output_reveals_no_messages_authors_or_paths(self) -> None:
        self.run_job("first", "second")
        text = self.output.read_text(encoding="utf-8")

        for private in ("shorter", "開始", "example.invalid", "main.rs", str(self.root)):
            with self.subTest(private=private):
                self.assertNotIn(private, text)

    def test_keeps_the_old_file_when_a_project_is_missing(self) -> None:
        self.output.write_text("old", encoding="utf-8")

        self.assertEqual(self.run_job("first", "missing"), 1)
        self.assertEqual(self.output.read_text(encoding="utf-8"), "old")


if __name__ == "__main__":
    unittest.main()
