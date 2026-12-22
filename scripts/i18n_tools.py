#!/usr/bin/env python3
"""Narzędzia działu redakcyjnego (docs/i18n). Bez zależności.

  i18n_tools.py split  <kod>      źródło -> work/<kod>/src-<partia>.json (partie dla agentów)
  i18n_tools.py blind  <kod>      tr-<partia>.json -> blind-<partia>.json (bez polskiego)
  i18n_tools.py merge  <kod>      tr + naturalness + meaning (+ arbiter) -> translations/<kod>/
  i18n_tools.py check  <kod>      kontrola translations/<kod>/ (klucze, zmienne, plural, max, zakazane)
  i18n_tools.py check  <kod> tr   to samo na partiach tłumacza work/<kod>/tr-*.json

Partia = plik źródłowy albo jego część (duże pliki dzielone). Tłumacz pisze
work/<kod>/tr-<partia>.json, recenzenci naturalness-<partia>.json i meaning-<partia>.json.

Japoński (ja): wpisy who child/both mają dwa zapisy tego samego zdania:
`text`/`plural` (漢字) oraz `kana` (かな; napis albo {"other": …} przy plural).
Recenzent zmieniający taki wpis podaje oba: naturalness `proposed` + `proposed_kana`,
meaning/arbiter `text` + `kana`.
"""
import json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "docs" / "i18n"
FILES = ["api", "catalog", "components", "routes-other-lib-core", "routes-parent-child", "static", "store"]
PART_SIZE = 340          # powyżej tylu wpisów plik jest dzielony na równe partie
SKIP_NOTE = "PRZEBUDOWA: zastąpić Intl"
PL_CHARS = re.compile(r"[ąćęłńśźżĄĆĘŁŃŚŹŻ]")
PL_ONLY_CHARS = re.compile(r"[ćłńśźżĆŁŃŚŹŻ]")   # litewski ma też ą/ę
VAR = re.compile(r"\{[a-zA-Z_][a-zA-Z0-9_]*\}")
KANJI = re.compile(r"[\u3400-\u4dbf\u4e00-\u9fff々〆]")
# kategorie Intl.PluralRules (cardinal)
PLURALS = {
    "ja": ["other"], "vi": ["other"], "en": ["one", "other"], "de": ["one", "other"], "nl": ["one", "other"],
    "sv": ["one", "other"], "nb": ["one", "other"], "da": ["one", "other"], "fi": ["one", "other"],
    "it": ["one", "many", "other"], "es": ["one", "many", "other"], "pt": ["one", "many", "other"],
    "fr": ["one", "many", "other"], "pl": ["one", "few", "many", "other"],
    "uk": ["one", "few", "many", "other"], "cs": ["one", "few", "many", "other"],
    "sk": ["one", "few", "many", "other"], "lt": ["one", "few", "many", "other"],
}
WIDE_LANGS = {"ja"}      # znak pełnej szerokości liczony jako 2 jednostki `max`
KANA_LANGS = {"ja"}      # drugi zapis `kana` dla who child/both
KANA_WHO = {"child", "both"}
KANJI_EXEMPT = {"update.ready_hint": "更"}   # cytat systemowego przycisku Androida 「更新」 – musi wyglądać jak na ekranie
KANA_KEY_PREFIXES = ("task_icon.",)   # etykiety rodzica, które stają się domyślnym tytułem misji widzianym przez dziecko


def load(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))


def dump(p, data):
    p = Path(p)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def source(file):
    d = load(ROOT / "source" / f"{file}.json")
    return {k: v for k, v in d.items() if SKIP_NOTE not in v.get("note", "")}


def parts(file):
    """[(nazwa_partii, [klucze])]"""
    keys = list(source(file))
    n = max(1, -(-len(keys) // PART_SIZE))
    if n == 1:
        return [(file, keys)]
    size = -(-len(keys) // n)
    return [(f"{file}.{i + 1}", keys[i * size:(i + 1) * size]) for i in range(n)]


def all_parts():
    return [(f, name, keys) for f in FILES for name, keys in parts(f)]


NUM_VARS = {"count", "points", "total", "done", "owned", "page", "cost", "days", "bonus", "balance", "n", "streak",
            "price", "left", "missing", "percent", "level", "hours", "minutes", "weeks", "code"}
VAR_UNITS = {"time": 5, "version": 6}     # reszta: liczbowe 3, inne (imiona, tytuły) 8 – karta lang/ja.md


# Decyzja Pjotera 19.12.2026: nazwa pod ikoną może być ucinana przez launcher („…”).
LONG_OK = {("ja", "app.name")}


def width(text, code):
    """Długość w jednostkach `max`. Języki WIDE_LANGS: znak pełnej szerokości = 2, inny = 1,
    zmienna według typowej wartości (karta języka: W <= max/2)."""
    names = [v[1:-1] for v in VAR.findall(text)]
    rest = VAR.sub("", text)
    if code not in WIDE_LANGS:
        return len(rest) + 2 * len(names)
    units = sum(VAR_UNITS.get(n, 3 if n in NUM_VARS else 8) for n in names)
    return units + sum(2 if unicodedata.east_asian_width(c) in "WF" else 1 for c in rest)


_kanji_lists = {}


def kanji_sets():
    if not _kanji_lists:
        d = load(ROOT / "lang" / "ja-kanji.json")
        _kanji_lists["kyoiku"] = set("".join(d["kyoiku"].values())) | set("々")
        _kanji_lists["joyo"] = _kanji_lists["kyoiku"] | set(d["joyo_secondary"])
    return _kanji_lists


COUNTER_KANJI = re.compile(r"(?<=})日")     # od 19.12.2026: kanji w zapisie kana tylko jako licznik po ZMIENNEJ (odczyt: docs/i18n/lang/ja-readings.json); po stałej cyfrze kana
LEAD_COUNTER = re.compile(r"^[日分人]")                # etykieta stojąca pod liczbą („日連続”)     # zostają kanji także w zapisie kana
KANA_RUN = "[ぁ-ゖァ-ヺー]+"


def pair_ok(text, kana):
    """Czy `kana` to to samo zdanie co `text` (kanji -> kana, plus spacje)?"""
    t, k = re.sub("[ \u3000]", "", text), re.sub("[ \u3000]", "", kana)
    if LEAD_COUNTER.match(k) and t[:1] == k[:1]:
        t, k = t[1:], k[1:]
    pat, i = "", 0
    for m in KANJI.finditer(t):
        if COUNTER_KANJI.match(t, m.start()):
            continue
        pat += re.escape(t[i:m.start()]) + KANA_RUN
        i = m.end()
    pat = re.sub(f"(?:{re.escape(KANA_RUN)})+", lambda _: KANA_RUN, pat + re.escape(t[i:]))
    return re.fullmatch(pat, k) is not None


def variants(entry):
    """lista (etykieta, tekst) wszystkich napisów wpisu: text/plural oraz kana"""
    out = []
    if "plural" in entry:
        out += [(f"plural.{c}", t) for c, t in entry["plural"].items()]
    elif "text" in entry:
        out.append(("text", entry["text"]))
    k = entry.get("kana")
    if isinstance(k, dict):
        out += [(f"kana.{c}", t) for c, t in k.items()]
    elif isinstance(k, str):
        out.append(("kana", k))
    return out


AFTER_BANG = re.compile("([！？])[ \u3000]*(?=[^\\s！？」』）〕】、。…<\\n])")


def normalize(entry, code):
    """ja: po ！？ w środku tekstu spacja U+3000 w zapisie standardowym, U+0020 w zapisie kana."""
    if code not in WIDE_LANGS:
        return entry

    def fix(val, sp):
        if isinstance(val, dict):
            return {c: fix(t, sp) for c, t in val.items()}
        return AFTER_BANG.sub(lambda m: m.group(1) + sp, val) if isinstance(val, str) else val

    for f, sp in (("text", "\u3000"), ("plural", "\u3000"), ("kana", " ")):
        if f in entry:
            entry[f] = fix(entry[f], sp)
    return entry


def as_entry(val, kana=None):
    e = {"plural": val} if isinstance(val, dict) else {"text": val}
    if kana:
        e["kana"] = kana
    return e


def cmd_split(code):
    w = ROOT / "work" / code
    for file, name, keys in all_parts():
        src = source(file)
        dump(w / f"src-{name}.json", {k: src[k] for k in keys})
        print(f"{name}: {len(keys)}")


def catalog_where(pl_where, albums):
    """Angielski kontekst dla wpisów katalogu (źródło ma tylko polskie `where`)."""
    if pl_where.startswith("Nazwa paczki"):
        return "Sticker pack name in the shop and collection"
    m = re.match(r"Nazwa albumu.*\(rodzaj: (\w+)\)", pl_where)
    if m:
        return f"Album name on the shelf and cover (album of {m.group(1)}s)"
    m = re.match(r"Nazwa (\w+) w albumie „(.+)”, rzadkość (\w+)", pl_where)
    if m:
        return f'Name of a collectible ({m.group(1)}) in the album "{albums.get(m.group(2), "?")}", rarity {m.group(3)}'
    return ""


def cmd_blind(code):
    w = ROOT / "work" / code
    albums = {}
    for file, name, keys in all_parts():
        if file == "catalog" and (w / f"tr-{name}.json").exists():
            for k, v in load(w / f"tr-{name}.json").items():
                if k.startswith("album."):
                    albums[k[len("album."):]] = v.get("text", "?")
    for file, name, keys in all_parts():
        src = source(file)
        if not (w / f"tr-{name}.json").exists():
            print(f"{name}: brak tr – pominięte"); continue
        tr = load(w / f"tr-{name}.json")
        neutral = bool(PL_CHARS.search("".join(keys))) or file == "catalog"
        out, keymap = {}, {}
        for i, k in enumerate(keys):
            if k not in tr:
                continue
            bid = f"k{i:04d}" if neutral else k
            keymap[bid] = k
            e = {x: tr[k][x] for x in ("text", "plural", "kana") if x in tr[k]}
            e["who"] = src[k].get("who")
            if "max" in src[k]:
                e["max"] = src[k]["max"]
            e["where"] = src[k].get("where_en") or (catalog_where(src[k].get("where", ""), albums) if file == "catalog" else "")
            if isinstance(src[k].get("vars"), dict):
                e["vars"] = sorted(src[k]["vars"])
            out[bid] = e
        for e in out.values():           # kontekst tylko po polsku -> nie przeciekaj
            if PL_CHARS.search(e["where"]):
                e["where"] = ""
        hits = PL_CHARS.findall(json.dumps(out, ensure_ascii=False))
        dump(w / f"blind-{name}.json", out)
        if neutral:
            dump(w / f"blind-{name}-keymap.json", keymap)
        nowhere = sum(1 for e in out.values() if not e["where"])
        print(f"{name}: {len(out)} wpisów, polskie znaki: {len(hits)}, bez kontekstu: {nowhere}{' (neutralne id)' if neutral else ''}")


def cmd_merge(code):
    w = ROOT / "work" / code
    arb = load(w / "arbiter.json") if (w / "arbiter.json").exists() else {}
    disputes = {}
    stats = {"use_naturalness": 0, "fix": 0, "keep_translator": 0, "dispute": 0, "nat_unanswered": 0, "arbiter": 0}
    final = {f: {} for f in FILES}
    for file in FILES:
        src = source(file)
        keys = list(src)
        # Partie bierzemy z plików roboczych, nie z dzisiejszego podziału źródła: klucze dopisane
        # do źródła po `split` przesuwają granice partii (wtedy brakowałoby kluczy z sąsiedniej partii).
        names = sorted(p.name[3:-5] for p in w.glob(f"tr-{file}*.json")
                       if p.name[3:-5] == file or re.fullmatch(re.escape(file) + r"\.\d+", p.name[3:-5]))
        tr, nat, mean = {}, {}, {}
        for name in names:
            tr.update(load(w / f"tr-{name}.json"))
            kmp = w / f"blind-{name}-keymap.json"
            km = load(kmp) if kmp.exists() else {}
            for kind, into in (("naturalness", nat), ("meaning", mean)):
                p = w / f"{kind}-{name}.json"
                into.update({km.get(k, k): v for k, v in (load(p) if p.exists() else {}).items()})
        for k in keys:
            if k not in tr:
                continue
            e = {x: tr[k][x] for x in ("text", "plural", "kana") if x in tr[k]}
            m, n = mean.get(k), nat.get(k)
            dkey = f"{file}:{k}"
            if dkey in arb:
                e = as_entry(arb[dkey]["text"], arb[dkey].get("kana")); stats["arbiter"] += 1
            elif m:
                d = m.get("decision")
                if d == "use_naturalness" and n and n.get("proposed"):
                    e = as_entry(n["proposed"], n.get("proposed_kana")); stats[d] += 1
                elif d == "fix" and m.get("text"):
                    e = as_entry(m["text"], m.get("kana")); stats[d] += 1
                elif d == "dispute":
                    stats[d] += 1
                    disputes[dkey] = {
                        "file": file, "pl": src[k].get("pl") or src[k].get("plural"),
                        "where": src[k].get("where_en") or src[k].get("where"), "who": src[k].get("who"),
                        "max": src[k].get("max"), "translator": e,
                        "naturalness": (n or {}).get("proposed"), "naturalness_kana": (n or {}).get("proposed_kana"),
                        "naturalness_reason": (n or {}).get("reason"),
                        "meaning_text": m.get("text"), "meaning_kana": m.get("kana"), "meaning_reason": m.get("reason"),
                    }
                else:
                    stats["keep_translator"] += 1
            elif n:
                stats["nat_unanswered"] += 1
            final[file][k] = normalize(e, code)
    for f, d in final.items():
        dump(ROOT / "translations" / code / f"{f}.json", d)
    dump(w / "disputes.json", disputes)
    print(json.dumps(stats), "| spory do arbitra:", len(disputes))


def check_set(code, label, src, tr, forbidden, complete=True):
    cats = PLURALS[code]
    problems = []

    def bad(k, msg):
        problems.append(f"[{label}] {k}: {msg}")

    if complete:
        for k in src:
            if k not in tr:
                bad(k, "brak klucza")
    for k, e in tr.items():
        if k not in src:
            bad(k, "nadmiarowy klucz"); continue
        s = src[k]
        if "plural" in s and "plural" not in e:
            bad(k, "źródło ma plural, tłumaczenie nie")
        if "plural" not in e and "text" not in e:
            bad(k, "brak text/plural"); continue
        if "plural" in e and sorted(e["plural"]) != sorted(cats):
            bad(k, f"kategorie {sorted(e['plural'])} != {cats}")
        srctext = " ".join([s.get("pl_suggested") or s.get("pl") or ""] + list((s.get("plural") or {}).values()))
        srcvars = set(VAR.findall(srctext))
        vs = variants(e)
        for lab, t in vs:
            if not isinstance(t, str) or not t.strip():
                bad(k, f"pusty {lab}"); continue
            got = set(VAR.findall(t))
            if got != srcvars and not ("." in lab and got <= srcvars and srcvars - got <= {"{count}"}):
                bad(k, f"{lab}: zmienne {sorted(got)} != {sorted(srcvars)}")
            # Karta sklepu: Google Play liczy znaki, nie szerokość. Zaakceptowane wyjątki: LONG_OK.
            w = len(t) if k.startswith("store.") else width(t, code)
            if "max" in s and w > s["max"] and (code, k) not in LONG_OK:
                bad(k, f"{lab}: za długie {w} > {s['max']}: {t}")
            if (PL_ONLY_CHARS if code == "lt" else PL_CHARS).search(VAR.sub("", t)) and "uodo" not in t.lower() and "wisła" not in t.lower():
                bad(k, f"{lab}: polskie znaki: {t}")
            for r in forbidden:
                if r.search(t):
                    bad(k, f"{lab}: słowo zakazane /{r.pattern}/: {t}")
        if code in KANA_LANGS:
            child = s.get("who") in KANA_WHO or k.startswith(KANA_KEY_PREFIXES)
            ks = kanji_sets()["kyoiku" if child else "joyo"]
            mains = [(lab, t) for lab, t in vs if not lab.startswith("kana") and isinstance(t, str)]
            kanas = {lab: t for lab, t in vs if lab.startswith("kana") and isinstance(t, str)}
            if "kana" in e and isinstance(e["kana"], dict) != ("plural" in e):
                bad(k, "kształt kana nie pasuje do text/plural")
            if not child and "kana" in e:
                bad(k, f"who={s.get('who')} nie powinno mieć kana")
            for lab, t in mains:
                out = sorted(set(KANJI.findall(t)) - ks - set(KANJI_EXEMPT.get(k, "")))
                if out:
                    bad(k, f"{lab}: kanji spoza {'教育漢字' if child else '常用漢字'} {''.join(out)}: {t}")
                if re.search("(?<![！？])\u3000", t):
                    bad(k, f"{lab}: spacja pełnej szerokości poza pozycją po ！？")
                if child:
                    kt = kanas.get(lab.replace("plural", "kana").replace("text", "kana"))
                    if kt is None:
                        if KANJI.search(COUNTER_KANJI.sub("", t)):
                            bad(k, f"{lab}: kanji w tekście dziecka, brak kana: {t}")
                    elif not pair_ok(t, kt):
                        bad(k, f"{lab}: kana to nie to samo zdanie: {t} | {kt}")
            for lab, t in kanas.items():
                if KANJI.search(COUNTER_KANJI.sub("", LEAD_COUNTER.sub("", t))):
                    bad(k, f"{lab}: kanji w wariancie kana: {t}")
                if "\u3000" in t:
                    bad(k, f"{lab}: spacja pełnej szerokości")
    return problems


def cmd_check(code, mode=None):
    gl = ROOT / "work" / code / f"glossary-{code}.json"
    forbidden = [re.compile(r) for r in load(gl).get("forbidden", [])] if gl.exists() else []
    problems = []
    if mode == "tr":
        for file, name, keys in all_parts():
            p = ROOT / "work" / code / f"tr-{name}.json"
            if not p.exists():
                problems.append(f"[{name}] BRAK PLIKU"); continue
            src = source(file)
            problems += check_set(code, name, {k: src[k] for k in keys}, load(p), forbidden)
    else:
        for file in FILES:
            p = ROOT / "translations" / code / f"{file}.json"
            if not p.exists():
                problems.append(f"[{file}] BRAK PLIKU"); continue
            problems += check_set(code, file, source(file), load(p), forbidden)
    print("\n".join(problems))
    print("problemy:", len(problems))
    return len(problems)


if __name__ == "__main__":
    if len(sys.argv) not in (3, 4) or sys.argv[1] not in ("split", "blind", "merge", "check"):
        sys.exit(__doc__)
    r = globals()[f"cmd_{sys.argv[1]}"](*sys.argv[2:])
    sys.exit(1 if r else 0)
