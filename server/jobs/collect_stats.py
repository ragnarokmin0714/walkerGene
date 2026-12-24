#!/usr/bin/env python3
"""從本機的 Git 專案數出數據室要用的數字，寫成網站讀得到的 JSON。

只輸出計數與日期：不含提交訊息、作者、檔名或本機路徑。
只用標準函式庫，不連網路，也不會改動任何專案。

用法：
    python3 server/jobs/collect_stats.py
    python3 server/jobs/collect_stats.py --projects 清單.json --output 輸出.json
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT_PROJECTS = HERE / "projects.json"
DEFAULT_OUTPUT = HERE.parents[1] / "client" / "src" / "content" / "stats.json"

LANGUAGES = {
    ".rs": "Rust",
    ".ts": "TypeScript",
    ".tsx": "TypeScript",
    ".js": "JavaScript",
    ".mjs": "JavaScript",
    ".cjs": "JavaScript",
    ".py": "Python",
    ".sh": "Shell",
    ".bash": "Shell",
    ".css": "CSS",
    ".html": "HTML",
    ".wgsl": "WGSL",
}

# 產生出來的或別人的檔案，算進去會讓行數失真
SKIPPED = re.compile(r"(^|/)(dist|vendor|node_modules|target|\.next|out)/|(^|/)hide-generic\.css$")

TEST_PATTERNS = {
    "Rust": re.compile(r"^\s*#\[(?:\w+::)?test\b", re.M),
    "Python": re.compile(r"^\s*(?:async\s+)?def test_\w+", re.M),
    "TypeScript": re.compile(r"^\s*(?:it|test)(?:\.\w+)?\(", re.M),
    "JavaScript": re.compile(r"^\s*(?:it|test)(?:\.\w+)?\(", re.M),
}

COMMIT_TYPE = re.compile(r"^(\w+)(?:\([^)]*\))?!?:")
KNOWN_TYPES = ("feat", "fix", "test", "docs", "refactor", "perf", "ci", "build", "chore", "style")


def git(repo: Path, *args: str) -> str:
    """執行唯讀的 git 指令；失敗時把原因往外丟。"""
    result = subprocess.run(
        ["git", "-C", str(repo), *args],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    if result.returncode != 0:
        raise RuntimeError(f"git {args[0]} 失敗：{result.stderr.strip()}")
    return result.stdout


def week_of(day: date) -> date:
    """回傳那一週的星期一。"""
    return day - timedelta(days=day.weekday())


def classify(subject: str) -> str:
    """依 Conventional Commits 的開頭分類，不認得的歸到 other。"""
    match = COMMIT_TYPE.match(subject)
    kind = match.group(1).lower() if match else ""
    return kind if kind in KNOWN_TYPES else "other"


def language_of(path: str) -> str | None:
    return None if SKIPPED.search(path) else LANGUAGES.get(Path(path).suffix.lower())


def count_tests(language: str, text: str) -> int:
    pattern = TEST_PATTERNS.get(language)
    return len(pattern.findall(text)) if pattern else 0


def read_files(repo: Path) -> tuple[Counter[str], int]:
    """數目前版本的行數（不含空行）與測試數量。"""
    lines: Counter[str] = Counter()
    tests = 0
    for name in git(repo, "ls-files", "-z").split("\0"):
        language = language_of(name) if name else None
        file = repo / name
        if language is None or not file.is_file() or file.is_symlink():
            continue
        text = file.read_text(encoding="utf-8", errors="replace")
        lines[language] += sum(1 for line in text.splitlines() if line.strip())
        tests += count_tests(language, text)
    return lines, tests


def read_history(repo: Path) -> dict:
    """數提交：每週幾次、各類型幾次、程式碼每週淨增幾行。"""
    commits: Counter[date] = Counter()
    growth: Counter[date] = Counter()
    kinds: Counter[str] = Counter()
    days: list[date] = []
    week = None

    log = git(repo, "log", "--no-merges", "--format=%x01%as%x02%s", "--numstat", "--no-renames")
    for row in log.splitlines():
        if row.startswith("\x01"):
            day_text, subject = row[1:].split("\x02", 1)
            day = date.fromisoformat(day_text)
            week = week_of(day)
            days.append(day)
            commits[week] += 1
            kinds[classify(subject)] += 1
        elif row and week is not None:
            added, removed, name = row.split("\t", 2)
            if added != "-" and language_of(name):
                growth[week] += int(added) - int(removed)

    if not days:
        raise RuntimeError("沒有任何提交")
    return {"commits": commits, "growth": growth, "kinds": kinds, "first": min(days), "last": max(days)}


def collect(project: dict) -> dict:
    repo = Path(project["path"]).expanduser()
    history = read_history(repo)
    lines, tests = read_files(repo)
    tags = [tag for tag in git(repo, "tag", "--sort=-creatordate").splitlines() if tag]
    return {
        "slug": project["slug"],
        "first": history["first"].isoformat(),
        "last": history["last"].isoformat(),
        "commits": sum(history["commits"].values()),
        "releases": len(tags),
        "latest": tags[0] if tags else None,
        "tests": tests,
        "lines": dict(lines.most_common()),
        "kinds": dict(history["kinds"].most_common()),
        "weekly": history["commits"],
        "growth": history["growth"],
    }


def spread(projects: list[dict]) -> list[str]:
    """把各專案的每週計數對齊到同一條時間軸，就地改寫，回傳時間軸。"""
    first = min(min(p["weekly"]) for p in projects)
    last = max(max(p["weekly"]) for p in projects)
    weeks = [first + timedelta(weeks=i) for i in range((last - first).days // 7 + 1)]
    for project in projects:
        project["weekly"] = [project["weekly"][week] for week in weeks]
        project["growth"] = [project["growth"][week] for week in weeks]
    return [week.isoformat() for week in weeks]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="產生數據室用的統計")
    parser.add_argument("--projects", type=Path, default=DEFAULT_PROJECTS)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    options = parser.parse_args(argv)

    configured = json.loads(options.projects.read_text(encoding="utf-8"))
    projects = []
    failures = 0
    with ThreadPoolExecutor() as pool:
        jobs = [(project["slug"], pool.submit(collect, project)) for project in configured]
        for slug, job in jobs:
            try:
                projects.append(job.result())
            except (RuntimeError, OSError) as error:
                failures += 1
                print(f"{slug}：{error}", file=sys.stderr)

    # 少一個專案就寧可保留舊檔，也不要讓網站上的數字突然變少
    if failures or not projects:
        print("有專案讀不到，沒有更新輸出檔", file=sys.stderr)
        return 1

    report = {
        "generated": date.today().isoformat(),
        "weeks": spread(projects),
        "projects": projects,
    }
    options.output.parent.mkdir(parents=True, exist_ok=True)
    options.output.write_text(
        json.dumps(report, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
    for project in projects:
        print(
            f"{project['slug']:12} {project['commits']:4} 次提交  "
            f"{sum(project['lines'].values()):7,} 行  {project['tests']:4} 個測試"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
