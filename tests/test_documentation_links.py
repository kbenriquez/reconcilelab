"""Lightweight checks for repository documentation links.

Run from the repository root with:
    python -m unittest discover -s tests -v
"""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = sorted({ROOT / "README.md", *((ROOT / "docs").rglob("*.md"))})


class DocumentationLinkTests(unittest.TestCase):
    def test_local_markdown_links_resolve(self):
        pattern = re.compile(r"\[[^\]]+\]\(([^)]+)\)")
        missing = []
        for document in DOCS:
            if not document.exists():
                missing.append(str(document.relative_to(ROOT)))
                continue
            content = document.read_text(encoding="utf-8")
            for target in pattern.findall(content):
                if target.startswith(("http://", "https://", "mailto:", "#")):
                    continue
                path = (document.parent / target.split("#", 1)[0]).resolve()
                if not path.exists():
                    missing.append(f"{document.relative_to(ROOT)} -> {target}")
        self.assertEqual([], missing, "Broken local documentation links: " + "; ".join(missing))


if __name__ == "__main__":
    unittest.main()
