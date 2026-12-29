"""Build the public study website into _site/.

Reads every course under courses/, collects each session's files
(brief PDF/Markdown, podcast, HTML or Mermaid mind map, quiz, flashcards,
lecture notes, exam prep, assignments), writes _site/data.json and copies the files
next to the page in site/.

Usage:  python scripts/build-site.py [--src REPO_DIR] [--out OUT_DIR]
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
from datetime import datetime, timezone
from pathlib import Path

FOLDERS = {
    "briefs": "brief",
    "guides": "guide",
    "podcasts": "podcast",
    "mindmaps": "mindmap",
    "quizzes": "quiz",
    "flashcards": "flashcards",
    "lectures": "lecture",
}
KEEP_EXT = {".md", ".pdf", ".mp3", ".m4a", ".html", ".htm", ".png", ".jpg", ".jpeg", ".webp", ".svg"}
PERSIAN_DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
ASSIGNMENT_RE = r"(?:hw|assignment|tamrin)-?(\d+)"
EXAM_NAMES = {"midterm": "میان‌ترم", "final": "پایان‌ترم", "summary": "جمع‌بندی کل درس"}


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8-sig").replace("\r\n", "\n")


def front_matter(text: str) -> tuple[dict, str]:
    """Return (fields, body) for a file that may start with --- YAML ---."""
    if not text.startswith("---\n"):
        return {}, text
    end = text.find("\n---", 4)
    if end == -1:
        return {}, text
    fields = {}
    for line in text[4:end].splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            v = re.sub(r"\s+#.*$", "", v).strip().strip('"').strip("'")
            fields[k.strip()] = v
    return fields, text[end + 4:].lstrip("\n")


def first_heading(body: str) -> str | None:
    m = re.search(r"^#\s+(.+)$", body, re.M)
    if not m:
        return None
    h = m.group(1).strip()
    # "خلاصه‌ی جلسه ۳ — مدیریت موجودی" -> "مدیریت موجودی"
    if "—" in h:
        tail = h.split("—", 1)[1].strip()
        if tail and "{{" not in tail:
            return tail
        return None
    return None


# File names may end with the class date (Solar Hijri): week-01-1405-09-11.pdf
DATE_SUFFIX = re.compile(r"^(?P<base>.+?)-(?P<y>1[34]\d\d)-(?P<m>\d{1,2})-(?P<d>\d{1,2})$")


def split_stem(stem: str) -> tuple[str, str]:
    """'week-01-1405-09-11' -> ('week-01', '1405/09/11'); names without a date are kept."""
    m = DATE_SUFFIX.match(stem)
    if not m or not (1 <= int(m["m"]) <= 12 and 1 <= int(m["d"]) <= 31):
        return stem.lower(), ""
    return m["base"].lower(), f'{m["y"]}/{int(m["m"]):02d}/{int(m["d"]):02d}'


def session_number(key: str) -> int | None:
    m = re.search(r"(\d+)$", key)
    return int(m.group(1)) if m else None


def session_label(key: str) -> str:
    n = session_number(key)
    if n is None:
        return key
    word = "فصل" if key.startswith("chapter") else "جلسه"
    return f"{word} {str(n).translate(PERSIAN_DIGITS)}"


def course_info(course_dir: Path) -> dict:
    readme = course_dir / "README.md"
    text = read(readme) if readme.exists() else ""
    title = re.search(r"^#\s+(.+)$", text, re.M)
    instructor = re.search(r"^\|\s*\*\*استاد\*\*\s*\|\s*(.*?)\s*\|", text, re.M)
    notebook = re.search(r"^\|\s*\*\*نوت‌بوک NotebookLM\*\*\s*\|.*?(https?://\S+?)[\s)|]", text, re.M)
    inst = instructor.group(1).strip() if instructor else ""
    return {
        "title": title.group(1).strip() if title else course_dir.name,
        "instructor": "" if inst in {"", "-", "—", "{{INSTRUCTOR}}"} else inst,
        "notebook": notebook.group(1) if notebook else "",
    }


def is_unfilled_template(path: Path, src: Path, course_title: str) -> bool:
    """True when a Markdown file is still the untouched course template."""
    rel = path.relative_to(src / "courses").parts[1:]
    # Compare with every template file in the same folder: copies are often
    # renamed (week-01.md -> week-02-1405-09-18.md) before anyone fills them in.
    folder = src / "courses" / "_template" / Path(*rel).parent
    if not folder.is_dir():
        return False
    text = read(path).strip()
    return any(
        text == read(tpl).replace("{{TITLE}}", course_title).strip()
        for tpl in folder.glob("*.md")
    )


def git_dates(src: Path) -> dict[str, str]:
    """Last commit date of every file (empty when git history is unavailable)."""
    try:
        out = subprocess.run(
            ["git", "-c", "core.quotePath=false", "log", "--format=@%cI", "--name-only"],
            cwd=src, capture_output=True, text=True, encoding="utf-8", check=True,
        ).stdout
    except (OSError, subprocess.CalledProcessError):
        return {}
    dates: dict[str, str] = {}
    current = ""
    for line in out.splitlines():
        if line.startswith("@"):
            current = line[1:]
        elif line and line not in dates:
            dates[line] = current
    return dates


def repo_url(src: Path) -> str:
    """https://github.com/owner/name of this repo, for "contribute" links."""
    if os.environ.get("GITHUB_REPOSITORY"):
        return f"https://github.com/{os.environ['GITHUB_REPOSITORY']}"
    try:
        remote = subprocess.run(["git", "remote", "get-url", "origin"], cwd=src,
                                capture_output=True, text=True, check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        return ""
    m = re.search(r"github\.com[:/](.+?)(?:\.git)?$", remote)
    return f"https://github.com/{m.group(1)}" if m else ""


def build(src: Path, out: Path) -> dict:
    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(src / "site", out)
    dates = git_dates(src)

    courses = []
    for course_dir in sorted((src / "courses").iterdir()):
        if not course_dir.is_dir() or course_dir.name.startswith(("_", ".")):
            continue
        info = course_info(course_dir)
        sessions: dict[str, dict] = {}
        exam = []
        assignments: dict[str, dict] = {}

        def add_file(path: Path) -> dict | None:
            if path.suffix.lower() not in KEEP_EXT or path.name.lower() == "readme.md":
                return None
            if path.suffix.lower() == ".md" and is_unfilled_template(path, src, info["title"]):
                return None
            rel = path.relative_to(src).as_posix()
            dest = out / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, dest)
            item = {"path": rel, "type": path.suffix.lower().lstrip("."), "updated": dates.get(rel, "")}
            if path.suffix.lower() == ".md":
                fm, body = front_matter(read(path))
                item["status"] = fm.get("status", "")
                item["reviewed_by"] = fm.get("reviewed_by", "")
                item["generated_with"] = fm.get("generated_with", "")
                item["_title"] = fm.get("title") or first_heading(body)
                item["due"] = fm.get("due", "")
            return item

        for folder, kind in FOLDERS.items():
            d = course_dir / folder
            if not d.is_dir():
                continue
            for f in sorted(d.iterdir()):
                if not f.is_file():
                    continue
                item = add_file(f)
                if not item:
                    continue
                key, date = split_stem(f.stem)
                s = sessions.setdefault(key, {"key": key, "files": {}, "date": ""})
                s["date"] = s["date"] or date
                s["files"].setdefault(kind, []).append(item)

        d = course_dir / "exam-prep"
        if d.is_dir():
            for f in sorted(d.iterdir()):
                if f.is_file() and (item := add_file(f)):
                    base, date = split_stem(f.stem)
                    item["title"] = item.pop("_title", None) or EXAM_NAMES.get(base, base)
                    item["date"] = date
                    exam.append(item)

        d = course_dir / "assignments"
        if d.is_dir():
            for f in sorted(d.iterdir()):
                if f.is_file() and (item := add_file(f)):
                    key, date = split_stem(f.stem)
                    a = assignments.setdefault(key, {"key": key, "files": [], "date": ""})
                    a["date"] = a["date"] or date
                    a["files"].append(item)
        assignment_list = []
        for key, a in assignments.items():
            md = [i for i in a["files"] if i["type"] == "md"]
            m = re.search(ASSIGNMENT_RE, key, re.I) or re.search(r"(\d+)$", key)
            num = int(m.group(1)) if m else None
            a.update(
                number=num,
                label=f"تمرین {str(num).translate(PERSIAN_DIGITS)}" if num is not None else key,
                title=next((i.get("_title") for i in md if i.get("_title")), "") or "",
                due=next((i.get("due") for i in md if i.get("due")), "") or a["date"],
                reviewed=bool(md) and all(i.get("status") == "reviewed" for i in md),
                updated=max((i["updated"] for i in a["files"]), default=""),
            )
            for i in a["files"]:
                i.pop("_title", None)
            assignment_list.append(a)
        assignment_list.sort(key=lambda a: (a["number"] is None, a["number"] or 0, a["key"]))

        # Copy pictures that sit elsewhere in the course (linked from Markdown)
        for f in course_dir.rglob("*"):
            if f.is_file() and f.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp", ".svg"}:
                dest = out / f.relative_to(src)
                if not dest.exists():
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(f, dest)

        session_list = []
        for key, s in sessions.items():
            title = None
            for kind in ("brief", "lecture", "mindmap", "quiz"):
                for item in s["files"].get(kind, []):
                    title = title or item.get("_title")
            for items in s["files"].values():
                for item in items:
                    item.pop("_title", None)
            all_items = [i for items in s["files"].values() for i in items]
            md = [i for i in all_items if i["type"] == "md"]
            s.update(
                label=session_label(key),
                title=title or "",
                number=session_number(key),
                reviewed=bool(md) and all(i.get("status") == "reviewed" for i in md),
                updated=max((i["updated"] for i in all_items), default=""),
            )
            session_list.append(s)
        session_list.sort(key=lambda s: (s["number"] is None, s["number"] or 0, s["key"]))

        counts = {k: sum(1 for s in session_list if k in s["files"]) for k in FOLDERS.values()}
        courses.append({"slug": course_dir.name, **info, "sessions": session_list, "exam": exam, "assignments": assignment_list, "counts": counts})

    data = {"generated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "repo": repo_url(src), "courses": courses}
    (out / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    (out / ".nojekyll").write_text("", encoding="utf-8")
    return data


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    root = Path(__file__).resolve().parent.parent
    ap.add_argument("--src", type=Path, default=root)
    ap.add_argument("--out", type=Path, default=root / "_site")
    a = ap.parse_args()
    data = build(a.src.resolve(), a.out.resolve())
    n = sum(len(c["sessions"]) for c in data["courses"])
    print(f"Built {a.out}: {len(data['courses'])} courses, {n} sessions with content")


if __name__ == "__main__":
    main()
