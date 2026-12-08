#!/usr/bin/env python3
"""
SmartBuddies question checker + builder.

    python3 tools/build_questions.py

1. Reads questions/questions.csv (edit this in Excel, Numbers or Google Sheets).
2. Checks every row for mistakes and tells you which row to fix.
3. If everything is OK, writes js/questions.js, which the website reads.

Never edit js/questions.js by hand: it gets replaced every time you run this.
"""
import csv
import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSV_FILE = ROOT / "questions" / "questions.csv"
JS_FILE = ROOT / "js" / "questions.js"

YEARS = {"1", "2", "3", "4", "5", "6"}
SUBJECTS = {"maths", "science"}
LEVELS = ["easy", "medium", "hard"]
COLUMNS = ["id", "year", "subject", "level", "topic", "question", "answer", "wrong_1", "wrong_2", "wrong_3", "hint", "image"]


def main():
    with open(CSV_FILE, newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        missing_cols = [c for c in COLUMNS if c not in (reader.fieldnames or [])]
        if missing_cols:
            sys.exit(f"❌ questions.csv is missing these columns: {', '.join(missing_cols)}")
        rows = list(reader)

    problems, questions, seen_ids, seen_q = [], [], set(), set()

    for line, row in enumerate(rows, start=2):  # line 1 is the header
        row = {k: (v or "").strip() for k, v in row.items() if k}
        if not any(row.values()):
            continue  # skip blank lines

        def bad(msg):
            problems.append(f"Row {line} ({row.get('id') or 'no id'}): {msg}")

        for col in ["id", "year", "subject", "level", "question", "answer", "wrong_1", "wrong_2", "wrong_3"]:
            if not row.get(col):
                bad(f"'{col}' is empty")
        row["subject"] = row.get("subject", "").lower()
        row["level"] = row.get("level", "").lower()
        if row.get("year") and row["year"] not in YEARS:
            bad(f"year must be 1 to 6, not '{row['year']}'")
        if row.get("subject") and row["subject"] not in SUBJECTS:
            bad(f"subject must be maths or science, not '{row['subject']}'")
        if row.get("level") and row["level"] not in LEVELS:
            bad(f"level must be easy, medium or hard, not '{row['level']}'")

        choices = [row.get("answer"), row.get("wrong_1"), row.get("wrong_2"), row.get("wrong_3")]
        if all(choices) and len({c.lower() for c in choices}) != 4:
            bad("the answer and the 3 wrong answers must all be different")

        if row.get("id") in seen_ids:
            bad(f"id '{row['id']}' is used twice")
        seen_ids.add(row.get("id"))

        key = (row.get("year"), row.get("subject"), row.get("level"), row.get("question", "").lower())
        if key in seen_q:
            bad("the same question appears twice for this year, subject and level")
        seen_q.add(key)

        if row.get("image") and not (ROOT / row["image"]).exists():
            bad(f"picture '{row['image']}' not found (put it in the images folder)")

        q = {
            "id": row.get("id"),
            "year": int(row["year"]) if row.get("year", "").isdigit() else None,
            "subject": row.get("subject"),
            "level": row.get("level"),
            "topic": row.get("topic"),
            "question": row.get("question"),
            "choices": choices,
            "answer": row.get("answer"),
            "hint": row.get("hint"),
        }
        if row.get("image"):
            q["image"] = row["image"]
        questions.append(q)

    if problems:
        print(f"❌ Found {len(problems)} problem(s). Fix them in questions/questions.csv and run again:\n")
        print("\n".join("  • " + p for p in problems))
        sys.exit(1)

    with open(JS_FILE, "w", encoding="utf-8") as f:
        f.write("// MADE AUTOMATICALLY by tools/build_questions.py from questions/questions.csv\n")
        f.write("// Don't edit this file: change the CSV and run the script again.\n\n")
        # one question per line keeps the file small but still readable
        f.write("const QUESTIONS = [\n")
        f.write(",\n".join(json.dumps(q, ensure_ascii=False, separators=(",", ":")) for q in questions))
        f.write("\n];\n")

    # Give questions.js a new version tag in quiz.html, so browsers fetch the new questions
    version = hashlib.md5(JS_FILE.read_bytes()).hexdigest()[:8]
    quiz = ROOT / "quiz.html"
    quiz.write_text(re.sub(r'js/questions\.js(\?v=[^"]*)?"', f'js/questions.js?v={version}"', quiz.read_text(encoding="utf-8")), encoding="utf-8")

    # Friendly summary table
    count = Counter((q["year"], q["subject"], q["level"]) for q in questions)
    print(f"✅ All {len(questions)} questions look good! Wrote {JS_FILE.relative_to(ROOT)}\n")
    print(f"{'':8}" + "".join(f"{s.title() + ' ' + l:<16}" for s in sorted(SUBJECTS) for l in LEVELS))
    for y in range(1, 7):
        print(f"Year {y:<3}" + "".join(f"{count[(y, s, l)]:<16}" for s in sorted(SUBJECTS) for l in LEVELS))


if __name__ == "__main__":
    main()
