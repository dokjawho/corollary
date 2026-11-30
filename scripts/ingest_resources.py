#!/usr/bin/env python3
"""
Corollary Resource Ingestion Utility
Use this script whenever you add resources in a file (Markdown, JSON, or text) to populate the database.
Reads resources and maps them to their respective Subtopics in Linear Algebra.

Usage:
  python3 scripts/ingest_resources.py --file resources.json
  python3 scripts/ingest_resources.py --file resources.md
"""

import sys
import json
import os
import re
import argparse

# Expected JSON schema for resource ingest:
# [
#   {
#     "title": "Essence of Linear Algebra: Chapter 3",
#     "url": "https://www.youtube.com/watch?v=kYB8IZa5AuE",
#     "type": "video",  # video | lecture | article | paper | problem_set | simulation | game | unsolved_problem
#     "description": "Visualizing linear transformations as grid morphing.",
#     "source_name": "3Blue1Brown",
#     "minutes": 15,
#     "difficulty": 2,  # 1 to 5
#     "subtopics": ["Linear Transformations", "Matrix as a Transformation"]
#   }
# ]

def parse_markdown(md_text):
    """
    Parses simple structured markdown format:
    ### Title
    - URL: https://...
    - Type: video
    - Source: 3Blue1Brown
    - Minutes: 15
    - Difficulty: 2
    - Subtopics: Linear Transformations, Matrix as a Transformation
    - Description: ...
    """
    resources = []
    blocks = md_text.split("### ")
    for block in blocks[1:]:
        lines = block.strip().split("\n")
        title = lines[0].strip()
        res = {"title": title, "subtopics": []}
        desc_lines = []
        is_desc = False

        for line in lines[1:]:
            line_str = line.strip()
            if line_str.startswith("- URL:"):
                res["url"] = line_str.replace("- URL:", "").strip()
            elif line_str.startswith("- Type:"):
                res["type"] = line_str.replace("- Type:", "").strip().lower()
            elif line_str.startswith("- Source:"):
                res["source_name"] = line_str.replace("- Source:", "").strip()
            elif line_str.startswith("- Minutes:"):
                try:
                    res["minutes"] = int(re.search(r'\d+', line_str).group())
                except Exception:
                    res["minutes"] = 15
            elif line_str.startswith("- Difficulty:"):
                try:
                    res["difficulty"] = int(re.search(r'\d+', line_str).group())
                except Exception:
                    res["difficulty"] = 2
            elif line_str.startswith("- Subtopics:"):
                subs = line_str.replace("- Subtopics:", "").split(",")
                res["subtopics"] = [s.strip() for s in subs if s.strip()]
            elif line_str.startswith("- Description:"):
                is_desc = True
                desc_lines.append(line_str.replace("- Description:", "").strip())
            elif is_desc:
                desc_lines.append(line_str)

        res["description"] = "\n".join(desc_lines).strip()
        if "url" in res and res["url"]:
            resources.append(res)
    return resources

def generate_sql_insert(resources):
    """
    Generates PostgreSQL insert statements matching the schema.
    """
    sql_lines = [
        "-- Auto-generated Resource Ingestion SQL for Corollary",
        "BEGIN;",
        ""
    ]
    for idx, r in enumerate(resources):
        title = r.get("title", "").replace("'", "''")
        url = r.get("url", "").replace("'", "''")
        res_type = r.get("type", "video").replace("'", "''")
        desc = r.get("description", "").replace("'", "''")
        source = r.get("source_name", "").replace("'", "''")
        minutes = r.get("minutes", 15)
        difficulty = r.get("difficulty", 2)

        sql_lines.append(f"""
-- Resource #{idx + 1}: {title}
WITH ins_res AS (
    INSERT INTO RESOURCE (title, url, type, description, source_name, minutes, difficulty)
    VALUES ('{title}', '{url}', '{res_type}', '{desc}', '{source}', {minutes}, {difficulty})
    ON CONFLICT (url) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description
    RETURNING resource_id
)
INSERT INTO SUBTOPIC_RESOURCE (subtopic_id, resource_id)
SELECT s.subtopic_id, ins_res.resource_id
FROM ins_res, SUBTOPIC s
WHERE s.name IN ({", ".join(f"'{sub.replace("'", "''")}'" for sub in r.get("subtopics", []))})
ON CONFLICT DO NOTHING;
""")
    sql_lines.append("COMMIT;")
    return "\n".join(sql_lines)

def main():
    parser = argparse.ArgumentParser(description="Ingest resources into Corollary")
    parser.add_argument("--file", type=str, required=True, help="Path to resources file (.json or .md)")
    parser.add_argument("--output-sql", type=str, default="database/insert_resources.sql", help="Destination SQL file")

    args = parser.parse_args()

    if not os.path.exists(args.file):
        print(f"File not found: {args.file}")
        sys.exit(1)

    with open(args.file, "r", encoding="utf-8") as f:
        content = f.read()

    if args.file.endswith(".json"):
        resources = json.loads(content)
    else:
        resources = parse_markdown(content)

    print(f"Found {len(resources)} resources to ingest.")
    sql = generate_sql_insert(resources)

    with open(args.output_sql, "w", encoding="utf-8") as f:
        f.write(sql)

    print(f"SQL file written to {args.output_sql}.")
    print("You can run this SQL in your Supabase SQL Editor!")

if __name__ == "__main__":
    main()
