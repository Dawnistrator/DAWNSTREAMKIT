#!/usr/bin/env python3
"""Repository hygiene, syntax, read-only security, and bridge verification for DAWNSTREAMKIT."""

from __future__ import annotations

import argparse
from pathlib import Path
import py_compile
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_WEB_ASSETS = (
    "index.html",
    "overlay.html",
    "favicon.svg",
    "css/studio.css",
    "js/dawnstreamkit-engine.js",
    "js/profile-store.js",
    "js/zip-builder.js",
    "js/studio.js",
)

JS_FILES = (
    "js/dawnstreamkit-engine.js",
    "js/profile-store.js",
    "js/zip-builder.js",
    "js/studio.js",
)

PY_FILES = (
    "bridge/dawnstreamkit_bridge.py",
    "scripts/verify_repo.py",
)

EXCLUDED_DIRS = {".git", "__pycache__", ".venv", "venv", "_site", "dist"}
EXCLUDED_FILES = {"AGENTS.md", "MEMORY.md"}
BINARY_EXTS = {".png", ".jpg", ".jpeg", ".gif", ".ico", ".zip", ".woff", ".woff2"}

FORBIDDEN_APIS = (
    "SetWindowsHookEx",
    "SendInput",
    "keybd_event",
    "mouse_event",
    "OpenProcess",
    "ReadProcessMemory",
    "WriteProcessMemory",
    "VirtualAllocEx",
    "CreateRemoteThread",
    "GetAsyncKeyState",
    "GetKeyState",
)
FORBIDDEN_PATTERN = re.compile(r"\b(?:" + "|".join(FORBIDDEN_APIS) + r")\b")
DASH_CHARS = ("\u2014", "\u2013")


def check_python_compile() -> list[str]:
    """Compile all repository Python files to validate syntax."""
    errors: list[str] = []
    for rel_path in PY_FILES:
        target = ROOT / rel_path
        if not target.is_file():
            errors.append(f"Missing Python file: {rel_path}")
            continue
        try:
            py_compile.compile(str(target), doraise=True)
        except py_compile.PyCompileError as exc:
            errors.append(f"Python compile error in {rel_path}: {exc}")
    return errors


def check_web_assets() -> list[str]:
    """Verify all required frontend assets exist."""
    return [
        f"Missing web asset: {rel_path}"
        for rel_path in REQUIRED_WEB_ASSETS
        if not (ROOT / rel_path).is_file()
    ]


def check_js_syntax(require_node: bool) -> tuple[str, list[str]]:
    """Run node --check on JavaScript modules."""
    node_bin = shutil.which("node")
    if not node_bin:
        if require_node:
            return "Failed", ["Node.js binary not found on PATH (--require-node set)"]
        return "Skipped", []

    errors: list[str] = []
    for rel_path in JS_FILES:
        target = ROOT / rel_path
        proc = subprocess.run(
            [node_bin, "--check", str(target)],
            cwd=ROOT,
            capture_output=True,
            text=True,
        )
        if proc.returncode != 0:
            detail = (proc.stderr or proc.stdout).strip()
            errors.append(f"JS syntax check failed for {rel_path}: {detail}")
    return ("True" if not errors else "Failed"), errors


def iter_public_text_files() -> list[Path]:
    """Collect public text files under the repository root."""
    files: list[Path] = []
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file():
            continue
        rel_parts = path.relative_to(ROOT).parts
        if any(part in EXCLUDED_DIRS for part in rel_parts):
            continue
        if path.name in EXCLUDED_FILES or path.suffix.lower() in BINARY_EXTS:
            continue
        files.append(path)
    return files


def audit_typography() -> list[str]:
    """Ensure public repository text files contain zero em or en dashes."""
    hits: list[str] = []
    for path in iter_public_text_files():
        raw = path.read_bytes()
        if b"\x00" in raw:
            continue
        text = raw.decode("utf-8", errors="replace")
        rel = path.relative_to(ROOT).as_posix()
        for line_no, line in enumerate(text.splitlines(), 1):
            if any(ch in line for ch in DASH_CHARS):
                hits.append(f"{rel}:{line_no}: {line.strip()[:80]}")
    return hits


def iter_runtime_source_files() -> list[Path]:
    """Collect runtime source files subject to the read-only security audit."""
    candidates: list[Path] = []
    for rel_dir in ("bridge", "js"):
        base = ROOT / rel_dir
        if base.is_dir():
            candidates.extend(sorted(p for p in base.rglob("*") if p.is_file()))
    for rel_file in ("index.html", "overlay.html", "start-dawnstreamkit.bat"):
        target = ROOT / rel_file
        if target.is_file():
            candidates.append(target)
    return candidates


def audit_forbidden_apis() -> list[str]:
    """Ensure runtime code uses no global hooks, synthetic input, or process memory APIs."""
    hits: list[str] = []
    for path in iter_runtime_source_files():
        text = path.read_text(encoding="utf-8", errors="replace")
        rel = path.relative_to(ROOT).as_posix()
        for line_no, line in enumerate(text.splitlines(), 1):
            match = FORBIDDEN_PATTERN.search(line)
            if match:
                hits.append(f"{rel}:{line_no}: matched {match.group(0)}")
    return hits


def run_bridge_self_test() -> tuple[bool, str]:
    """Execute the bridge --self-test harness and verify output."""
    proc = subprocess.run(
        [sys.executable, str(ROOT / "bridge" / "dawnstreamkit_bridge.py"), "--self-test"],
        cwd=ROOT,
        capture_output=True,
        text=True,
    )
    output = (proc.stdout or "") + (proc.stderr or "")
    ok = proc.returncode == 0 and "SELF_TEST_OK=True" in proc.stdout
    return ok, output.strip()


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify DAWNSTREAMKIT repository checks.")
    parser.add_argument(
        "--require-node",
        action="store_true",
        help="Fail if Node.js is not available for JS syntax checking.",
    )
    parser.add_argument(
        "--run-self-test",
        action="store_true",
        help="Run bridge/dawnstreamkit_bridge.py --self-test (Windows Raw Input).",
    )
    args = parser.parse_args()

    errors: list[str] = []
    errors.extend(check_python_compile())
    errors.extend(check_web_assets())

    js_status, js_errors = check_js_syntax(args.require_node)
    errors.extend(js_errors)

    emdash_hits = audit_typography()
    forbidden_hits = audit_forbidden_apis()

    print(f"EMDASH_HITS={len(emdash_hits)}")
    for hit in emdash_hits:
        print(f"  EMDASH: {hit}")
    if emdash_hits:
        errors.append(f"Found {len(emdash_hits)} em/en dash occurrence(s)")

    print(f"FORBIDDEN_HITS={len(forbidden_hits)}")
    for hit in forbidden_hits:
        print(f"  FORBIDDEN: {hit}")
    if forbidden_hits:
        errors.append(f"Found {len(forbidden_hits)} forbidden API occurrence(s)")

    print(f"JS_CHECK_OK={js_status}")

    if args.run_self_test:
        self_ok, detail = run_bridge_self_test()
        print(f"SELF_TEST_OK={self_ok}")
        if not self_ok:
            errors.append(f"Bridge self-test failed: {detail}")

    repo_ok = len(errors) == 0
    print(f"REPO_VERIFY_OK={repo_ok}")
    for err in errors:
        print(f"ERROR: {err}", file=sys.stderr)

    return 0 if repo_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
