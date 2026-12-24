#!/usr/bin/env python3
"""Hook PreToolUse (Bash): twarde zasady, których zdanie w CLAUDE.md mogłoby nie upilnować.

1. Wersja z Google Play na Złomku (app.choreapp.family) zostaje nietknięta: liczy się do
   wymogu testu zamkniętego. Testujemy app.choreapp.family.staging.
2. Repo jest publiczne i main nie ma ochrony: bez force pusha i bez pusha prosto na main
   (zmiany idą przez gałąź i PR).

Kod 2 blokuje polecenie, a stderr wraca do Claude'a jako powód.
"""
import json
import re
import subprocess
import sys

try:
    cmd = json.load(sys.stdin).get("tool_input", {}).get("command", "") or ""
except Exception:
    sys.exit(0)


def stop(why):
    print(why, file=sys.stderr)
    sys.exit(2)


# 1. Aplikacja z Play na telefonie (nazwa pakietu bez .staging ani innego przyrostka).
PLAY = r"app\.choreapp\.family(?![\w.])"
if re.search(r"\badb\b", cmd) and re.search(
    r"(\buninstall\b|\bpm\s+clear\b|\bpm\s+uninstall\b|\bpm\s+disable|\bam\s+force-stop\b)[^;&|]*" + PLAY, cmd
):
    stop("Zablokowane przez .claude/hooks/straznik.py: wersja z Google Play (app.choreapp.family) na Złomku "
         "liczy się do testu zamkniętego i zostaje nietknięta. Testuj app.choreapp.family.staging.")

# 2. git push: force albo main.
for part in re.split(r"&&|\|\||;|\n", cmd):
    words = part.split()
    if "git" not in words or "push" not in words:
        continue
    args = words[words.index("push") + 1:]
    if any(a in ("-f", "--force") or a.startswith("--force") or (a.startswith("-") and not a.startswith("--") and "f" in a) for a in args):
        stop("Zablokowane przez .claude/hooks/straznik.py: force push w publicznym repo bez ochrony main. "
             "Jeśli naprawdę trzeba, zapytaj Pjotera.")
    refs = [a for a in args if not a.startswith("-")]
    targets = [r.split(":")[-1] for r in refs[1:]]
    if any(t in ("main", "refs/heads/main", "HEAD:main") for t in targets):
        stop("Zablokowane przez .claude/hooks/straznik.py: push prosto na main. Wypchnij gałąź i scal przez PR (gh pr create / gh pr merge).")
    if len(refs) <= 1:
        try:
            branch = subprocess.run(["git", "rev-parse", "--abbrev-ref", "HEAD"], capture_output=True, text=True, timeout=5).stdout.strip()
        except Exception:
            branch = ""
        if branch == "main":
            stop("Zablokowane przez .claude/hooks/straznik.py: jesteś na main, a git push bez gałęzi wypchnąłby main. "
                 "Utwórz gałąź i PR.")
sys.exit(0)
