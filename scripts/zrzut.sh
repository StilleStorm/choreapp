#!/usr/bin/env bash
# Zrzut ekranu Złomka (telefon testowy studia) do obejrzenia po zmianie w aplikacji.
# Użycie: scripts/zrzut.sh [nazwa]   → wypisuje ścieżkę PNG w local-assets/zrzuty/
# Telefon trzeba najpierw zająć: centrala urzadzenie wez zlomek --cel "…".
# Po teście: scripts/zlomek-sprzatnij.sh (ubija aplikacje, czyści ostatnie), potem oddaj.
# Ekrany z FLAG_SECURE wychodzą czarne; układ wtedy z: adb -s "$ZLOMEK" shell uiautomator dump.
set -euo pipefail
ZLOMEK="${ZLOMEK:-eb5e48bd}"
nazwa="${1:-ekran}"
# local-assets leży w głównym katalogu repo (poza gitem), także gdy pracujesz w worktree.
glowny="$(cd "$(git -C "$(dirname "$0")" rev-parse --git-common-dir)/.." && pwd)"
dir="$glowny/local-assets/zrzuty"
mkdir -p "$dir"
plik="$dir/$(date +%Y%m%d-%H%M%S)-$nazwa.png"
adb -s "$ZLOMEK" exec-out screencap -p >"$plik"
[ -s "$plik" ] || { echo "Pusty zrzut: czy Złomek jest podłączony (adb devices)?" >&2; rm -f "$plik"; exit 1; }
echo "$plik"
