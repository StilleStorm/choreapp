#!/usr/bin/env bash
# Sprawdzenie pracy przed oddaniem: teksty, typy, testy i zgodność z WebView Chrome 88.
# Użycie: scripts/sprawdz.sh            (całość, ok. 40 s)
#         scripts/sprawdz.sh --szybko   (bez testów, tylko teksty, typy i WebView)
# Kod wyjścia 0 = wszystko przeszło. Na końcu krótkie podsumowanie, szczegóły błędów nad nim.
set -u
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/opt/node/bin:$PATH"
renice -n 10 $$ >/dev/null 2>&1 || true   # niższy priorytet: maszyna się grzeje

szybko=0
[ "${1:-}" = "--szybko" ] && szybko=1
wyniki=()
blad=0

krok() {
  local nazwa="$1"; shift
  local log
  log="$(mktemp)"
  if "$@" >"$log" 2>&1; then
    wyniki+=("OK    $nazwa")
  else
    wyniki+=("BŁĄD  $nazwa")
    blad=1
    echo "----- $nazwa (ostatnie linie) -----"
    tail -40 "$log"
  fi
  rm -f "$log"
}

# Aplikacja działa w WebView od Chrome 88 (vite target chrome88). Vite przepisuje składnię,
# ale nie API ani CSS, więc tu łapiemy to, czego build nie złapie.
webview() {
  python3 -I - apps/mobile/src <<'PY'
import os, re, sys
root = sys.argv[1]
js_bad = [
    (re.compile(r'\bstructuredClone\s*\('), 'structuredClone (Chrome 98)'),
    (re.compile(r'\.at\(\s*-?\d'), 'Array.at (Chrome 92)'),
    (re.compile(r'\.findLast(Index)?\s*\('), 'findLast (Chrome 97)'),
    (re.compile(r'\bObject\.hasOwn\s*\('), 'Object.hasOwn (Chrome 93)'),
]
css_bad = [
    (re.compile(r'color-mix\('), 'color-mix (Chrome 111)'),
    (re.compile(r':has\('), ':has (Chrome 105)'),
    (re.compile(r'@container'), '@container (Chrome 105)'),
]
comment = re.compile(r'/\*.*?\*/', re.S)
line_comment = re.compile(r'(^|\s)//.*$', re.M)
problems = []
for dp, _, files in os.walk(root):
    for f in files:
        if not f.endswith(('.ts', '.js', '.svelte', '.css')):
            continue
        p = os.path.join(dp, f)
        if '.test.' in f or '.spec.' in f:
            continue
        src = open(p, encoding='utf-8').read()
        code = line_comment.sub(lambda m: m.group(1), comment.sub(lambda m: '\n' * m.group(0).count('\n'), src))
        lines = code.split('\n')
        for i, line in enumerate(lines, 1):
            for rx, why in js_bad + css_bad:
                if why and rx.search(line):
                    problems.append(f'{p}:{i}: {why}')
            # dvh/svh/lvh tylko z zapasem w vh linię wyżej (ta sama właściwość) albo w @supports
            m = re.match(r'\s*([a-z-]+)\s*:\s*[^;]*\d(dvh|svh|lvh)\b', line)
            if m:
                prev = lines[i - 2] if i >= 2 else ''
                in_supports = any('@supports' in l for l in lines[max(0, i - 4):i - 1])
                if not in_supports and not re.match(r'\s*' + re.escape(m.group(1)) + r'\s*:\s*[^;]*\dvh\b', prev):
                    problems.append(f'{p}:{i}: {m.group(2)} bez zapasu w vh linię wyżej (Chrome 108)')
for x in problems:
    print(x)
sys.exit(1 if problems else 0)
PY
}

krok "teksty (pnpm --filter @choreapp/i18n build)" pnpm --filter @choreapp/i18n build
krok "WebView Chrome 88 (apps/mobile/src)" webview
krok "typy (pnpm typecheck)" pnpm typecheck
if [ "$szybko" = 0 ]; then
  # Mniej wątków, bo maszyna się grzeje (vitest bierze domyślnie wszystkie rdzenie).
  krok "testy (pnpm test)" env VITEST_MAX_THREADS=3 VITEST_MIN_THREADS=1 pnpm test
fi

echo
echo "===== podsumowanie ====="
printf '%s\n' "${wyniki[@]}"
exit "$blad"
