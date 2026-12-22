"""Usage: python3 -I scripts/play-upload.py <aab> "<release name>" <notes> <screenshots dir>

Upload an AAB to the closed test track and replace the store listings (title, short and full
description, phone screenshots) in every language, via the Google Play Developer API.
Committing the edit SENDS IT FOR GOOGLE REVIEW: run only with the owner's approval.

<notes>            release notes: a JSON file {"pl": "...", "en": "...", ...} (app language codes),
                   or a plain text used for Polish only (other languages then get no notes).
<screenshots dir>  one folder per app language (pl/, en/, de/ ...), each with *.png in upload order.

DRY_RUN=1          check texts, limits and files and print the plan; no network, nothing sent.
LISTINGS_ONLY=1    no AAB and no track change (<aab> and <release name> are ignored).
RELEASE_ONLY=1     only the AAB and its release notes; the store listings stay as they are.
CONTACT_EMAIL=...  also set the store contact e-mail.

Feature graphic: docs/play/feature-graphic/<lang>.png for every language but Polish, whose
graphic is already in the store and stays.

Texts come from docs/i18n: source/store.json (Polish) and translations/<lang>/store.json.
"""
import glob
import json
import os
import sys
import time

KEY = os.path.expanduser(os.environ.get("PLAY_SA_KEY", "~/.config/choreapp/play-service-account.json"))
PKG = "app.choreapp.family"
TRACK = "alpha"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DRY = os.environ.get("DRY_RUN") == "1"
LISTINGS_ONLY = os.environ.get("LISTINGS_ONLY") == "1"
RELEASE_ONLY = os.environ.get("RELEASE_ONLY") == "1"

# App language -> Google Play listing languages that get its texts and screenshots.
PLAY_LOCALES = {
    "pl": ["pl-PL"],
    "en": ["en-US", "en-GB", "en-AU", "en-CA"],
    "de": ["de-DE"],
    "uk": ["uk"],
    "es": ["es-ES", "es-419", "es-US"],
    "fr": ["fr-FR", "fr-CA"],
    "cs": ["cs-CZ"],
    "sk": ["sk"],
    "lt": ["lt"],
    "nb": ["no-NO"],
    "sv": ["sv-SE"],
    "da": ["da-DK"],
    "fi": ["fi-FI"],
    "it": ["it-IT"],
    "pt": ["pt-PT", "pt-BR"],
    "nl": ["nl-NL"],
    "ja": ["ja-JP"],
    "vi": ["vi"],
}
LIMITS = {"title": 30, "shortDescription": 80, "fullDescription": 4000}
NOTES_MAX = 500
SHOTS_MIN, SHOTS_MAX = 2, 8

AAB, VNAME, NOTES_ARG, SHOTS = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]


def store_texts(lang):
    if lang == "pl":
        src = json.load(open(os.path.join(ROOT, "docs/i18n/source/store.json"), encoding="utf-8"))
        get = lambda k: src[k]["pl"]
    else:
        tr = json.load(open(os.path.join(ROOT, f"docs/i18n/translations/{lang}/store.json"), encoding="utf-8"))
        get = lambda k: tr[k]["text"]
    return {"title": get("store.title"), "shortDescription": get("store.short_description"),
            "fullDescription": get("store.full_description")}


def load_notes():
    if os.path.isfile(NOTES_ARG):
        return json.load(open(NOTES_ARG, encoding="utf-8"))
    return {"pl": NOTES_ARG}


problems = []
notes = load_notes()
plan = {}
for lang, locales in PLAY_LOCALES.items():
    texts = store_texts(lang)
    for field, limit in LIMITS.items():
        if not texts[field].strip():
            problems.append(f"{lang}: empty {field}")
        if len(texts[field]) > limit:
            problems.append(f"{lang}: {field} {len(texts[field])} > {limit}")
    shots = sorted(glob.glob(os.path.join(SHOTS, lang, "*.png")))
    if not SHOTS_MIN <= len(shots) <= SHOTS_MAX:
        problems.append(f"{lang}: {len(shots)} screenshots in {os.path.join(SHOTS, lang)} (need {SHOTS_MIN}-{SHOTS_MAX})")
    if lang in notes and len(notes[lang]) > NOTES_MAX:
        problems.append(f"{lang}: release notes {len(notes[lang])} > {NOTES_MAX}")
    graphic = None if lang == "pl" else os.path.join(ROOT, "docs/play/feature-graphic", f"{lang}.png")
    if graphic and not os.path.isfile(graphic):
        problems.append(f"{lang}: no feature graphic {graphic}")
    plan[lang] = (locales, texts, shots, graphic)
for lang in notes:
    if lang not in PLAY_LOCALES:
        problems.append(f"release notes for unknown language {lang}")
if not LISTINGS_ONLY and not os.path.isfile(AAB):
    problems.append(f"no such AAB: {AAB}")

for lang, (locales, texts, shots, graphic) in plan.items():
    print(f"{lang:3} -> {', '.join(locales):28} title {len(texts['title']):2}  short {len(texts['shortDescription']):2}  "
          f"full {len(texts['fullDescription']):4}  shots {len(shots)}  graphic {'yes' if graphic else 'kept'}  notes {'yes' if lang in notes else 'no'}  | {texts['title']}")
if problems:
    print("\nPROBLEMS:\n  " + "\n  ".join(problems))
    sys.exit(1)
if DRY:
    print("\nDRY_RUN: nothing sent.")
    sys.exit(0)

import jwt  # noqa: E402
import requests  # noqa: E402

k = json.load(open(KEY))
now = int(time.time())
assertion = jwt.encode({"iss": k["client_email"], "scope": "https://www.googleapis.com/auth/androidpublisher",
                        "aud": k["token_uri"], "iat": now, "exp": now + 3600}, k["private_key"], algorithm="RS256")
tok = requests.post(k["token_uri"], data={"grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer", "assertion": assertion}).json()["access_token"]
# Google answers a 5xx now and then in the middle of a long edit: retry those with a pause.
from requests.adapters import HTTPAdapter  # noqa: E402
from urllib3.util.retry import Retry  # noqa: E402
S = requests.Session()
S.mount("https://", HTTPAdapter(max_retries=Retry(total=6, backoff_factor=3, status_forcelist=[500, 502, 503, 504], allowed_methods=None)))
H = {"Authorization": f"Bearer {tok}"}
B = f"https://androidpublisher.googleapis.com/androidpublisher/v3/applications/{PKG}"
U = f"https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/{PKG}"


def ok(r, what):
    if r.status_code >= 300:
        print(what, "FAILED", r.status_code, r.text[:600]); sys.exit(1)
    return r.json() if r.text else {}


edit = ok(S.post(f"{B}/edits", headers=H), "edit")["id"]
print("edit", edit)
if not LISTINGS_ONLY:
    with open(AAB, "rb") as f:
        b = ok(S.post(f"{U}/edits/{edit}/bundles?uploadType=media", headers={**H, "Content-Type": "application/octet-stream"}, data=f.read(), timeout=600), "bundle")
    vc = b["versionCode"]; print("bundle versionCode", vc)
    release_notes = [{"language": loc, "text": notes[lang]} for lang in notes for loc in PLAY_LOCALES[lang]]
    ok(S.put(f"{B}/edits/{edit}/tracks/{TRACK}", headers=H, json={"track": TRACK, "releases": [{
        "name": VNAME, "versionCodes": [str(vc)], "status": "completed", "releaseNotes": release_notes}]}), "track")
    print("track updated,", len(release_notes), "release notes")
if os.environ.get("CONTACT_EMAIL"):
    d = ok(S.get(f"{B}/edits/{edit}/details", headers=H), "details")
    d["contactEmail"] = os.environ["CONTACT_EMAIL"]
    ok(S.put(f"{B}/edits/{edit}/details", headers=H, json=d), "details update")
    print("contact email", d["contactEmail"])
for lang, (locales, texts, shots, graphic) in ({} if RELEASE_ONLY else plan).items():
    for loc in locales:
        ok(S.put(f"{B}/edits/{edit}/listings/{loc}", headers=H, json={"language": loc, **texts}), f"listing {loc}")
        if graphic:
            ok(S.delete(f"{B}/edits/{edit}/listings/{loc}/featureGraphic", headers=H), f"delete graphic {loc}")
            with open(graphic, "rb") as f:
                ok(S.post(f"{U}/edits/{edit}/listings/{loc}/featureGraphic?uploadType=media", headers={**H, "Content-Type": "image/png"}, data=f.read()), f"graphic {loc}")
        ok(S.delete(f"{B}/edits/{edit}/listings/{loc}/phoneScreenshots", headers=H), f"delete shots {loc}")
        for p in shots:
            with open(p, "rb") as f:
                ok(S.post(f"{U}/edits/{edit}/listings/{loc}/phoneScreenshots?uploadType=media", headers={**H, "Content-Type": "image/png"}, data=f.read()), f"shot {loc} {p}")
        print("listing", loc, len(shots), "shots")
ok(S.post(f"{B}/edits/{edit}:commit", headers=H), "commit")
print("committed and sent for review")
