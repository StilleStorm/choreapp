#!/usr/bin/env bash
# Sprzątanie Złomka po teście (zasada Pjotera z 24.12.2026, wspolne/zlomek.md w repo studia).
# Zminimalizowanie to nie zamknięcie: kilkanaście aplikacji w tle obciąża telefon
# i prawdopodobnie zrywa Wi-Fi razem z debugowaniem bezprzewodowym.
# Robi trzy rzeczy: ubija aplikacje (am force-stop), czyści listę ostatnich, wraca na ekran główny.
# Użycie: scripts/zlomek-sprzatnij.sh [dodatkowy.pakiet …]   (potem: centrala urzadzenie oddaj zlomek)
# Wersji z Google Play (app.choreapp.family) nie dotyka: liczy się do testu zamkniętego.
set -euo pipefail
ZLOMEK="${ZLOMEK:-eb5e48bd}"
PLAY="app.choreapp.family"
a() { adb -s "$ZLOMEK" "$@"; }

a get-state >/dev/null 2>&1 || { echo "Złomek niepodłączony (adb devices)." >&2; exit 1; }

# 1. Ubij aplikacje: wszystkie spoza systemu, Chrome i to, co podano w argumentach.
pakiety="$(a shell pm list packages -3 | tr -d '\r' | sed 's/^package://')"
for p in $pakiety com.android.chrome "$@"; do
  [ "$p" = "$PLAY" ] && continue
  a shell am force-stop --user all "$p" >/dev/null 2>&1 || true
done

# 2. Lista ostatnich: usuń zadania po kolei; gdy coś zostanie, przycisk „wyczyść” w widoku ostatnich.
zadania() { a shell dumpsys activity recents | tr -d '\r' | sed -n 's/.*Recent #[0-9]*: Task{[^ ]* #\([0-9]*\) type=standard.*/\1/p'; }
for t in $(zadania); do a shell am stack remove "$t" >/dev/null 2>&1 || true; done
if [ -n "$(zadania)" ]; then
  a shell input keyevent KEYCODE_APP_SWITCH; sleep 1.5
  a shell uiautomator dump /sdcard/zlomek-ui.xml >/dev/null 2>&1 || true
  xy="$(a shell cat /sdcard/zlomek-ui.xml 2>/dev/null | tr '>' '\n' \
    | grep -i -E 'resource-id="[^"]*clear[^"]*"|content-desc="[^"]*(clear|wyczyść|usuń wszystko)[^"]*"' | head -1 \
    | sed -n 's/.*bounds="\[\([0-9]*\),\([0-9]*\)\]\[\([0-9]*\),\([0-9]*\)\]".*/\1 \2 \3 \4/p')"
  if [ -n "$xy" ]; then
    set -- $xy; a shell input tap $(( ($1 + $3) / 2 )) $(( ($2 + $4) / 2 )); sleep 1
  fi
  a shell rm -f /sdcard/zlomek-ui.xml >/dev/null 2>&1 || true
fi

# 3. Ekran główny.
a shell input keyevent KEYCODE_HOME

zostalo="$(zadania | wc -l)"
if [ "$zostalo" -gt 0 ]; then
  echo "Uwaga: na liście ostatnich zostało $zostalo zadań; wyczyść ręcznie (scrcpy)." >&2
  exit 2
fi
echo "Złomek posprzątany: aplikacje ubite, lista ostatnich pusta, ekran główny."
