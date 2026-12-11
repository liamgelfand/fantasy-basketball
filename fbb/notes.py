"""League notes: free text the manager keeps about their league (rules, habits, who to target).

Stored as one markdown file in `.fbb/` (gitignored) and read by the assistant on every question,
so an edit applies to the next answer, even mid-chat.
"""
from __future__ import annotations

from pathlib import Path

from .config import ROOT

NOTES_PATH = ROOT / ".fbb" / "notes.md"
MAX_NOTES_CHARS = 4000


def load_notes(path: Path | None = None) -> str:
    try:
        return (path or NOTES_PATH).read_text(encoding="utf-8").strip()
    except FileNotFoundError:
        return ""


def save_notes(text: str, path: Path | None = None) -> str:
    """Replace the notes (an empty text clears them). Returns what was stored."""
    text = text.strip()
    if len(text) > MAX_NOTES_CHARS:
        raise ValueError(f"Notes are limited to {MAX_NOTES_CHARS} characters (got {len(text)}).")
    target = path or NOTES_PATH
    if not text:
        target.unlink(missing_ok=True)
        return ""
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp = target.with_suffix(".tmp")
    tmp.write_text(text, encoding="utf-8")
    tmp.replace(target)  # atomic: a crash never leaves half-written notes
    return text
