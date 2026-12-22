"""Email Play testers about a new closed-test version (HTML + text, in the tester's language).

Usage:
  [EMAIL_LANG=<code>] python3 -I scripts/tester-email.py <version> <notes.txt> <to> [bcc ...]

EMAIL_LANG: app language code (pl, en, de, uk, es, fr, cs, sk, lt, nb, sv, da, fi, it, pt, nl, ja, vi);
default pl. Site sign-ups carry the same code in the `locale:` line of the TESTER-SIGNUP block
(old sign-ups: `no`, `dk`; these are mapped, anything unknown gets English). Send one message per language, with
that language's testers in BCC and a notes file written in that language.
Texts come from docs/i18n (`tester_email.*` in api.json, the app name from `app.name`); they are
changed only through /teksty.

notes.txt: one "what's new" item per line. Adults test only through Google Play
(the 12-tester requirement). Separate parent and child sections: a child without a phone uses
the parent's Play app via "Switch to child account"; a child with a phone gets the APK link
(Play forbids minors in tests). Sent from hello@stillestormstudio.com via Cloudflare Email
Sending (wrangler, run from apps/api). Put the testers in BCC and hello@ in <to>, so nobody
sees the others' addresses. Send only after Google has approved the version.
DUMP_HTML=<file> / DUMP_TEXT=<file>: write the message to a file and send nothing.
"""
import html, json, os, subprocess, sys

OPT_IN = "https://play.google.com/apps/testing/app.choreapp.family"
STORE = "https://play.google.com/store/apps/details?id=app.choreapp.family"
FROM = "hello@stillestormstudio.com"
KIDS_APK = "https://github.com/StilleStorm/choreapp/releases/download/v{v}/choreapp-{v}.apk"
ICON = os.environ.get("EMAIL_ICON_URL", "https://choreapp-api.stillestormstudio.workers.dev/builtin/brand/icon-128.png")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
LANGS = "pl en de uk es fr cs sk lt nb sv da fi it pt nl ja vi".split()
# The sign-up form's `locale:` line can be passed as it is: old site codes are mapped, and a
# missing or unknown value ("-", anything else) falls back to English, the site's default.
ALIASES = {"no": "nb", "dk": "da"}
_asked = os.environ.get("EMAIL_LANG", "pl").strip().lower()
LANG = ALIASES.get(_asked, _asked)
if LANG not in LANGS:
    print(f"EMAIL_LANG={_asked}: not an app language, using en", file=sys.stderr)
    LANG = "en"

version, notes_path, to, bcc = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
kids_apk = KIDS_APK.format(v=version)
notes = [l.strip() for l in open(notes_path, encoding="utf-8") if l.strip()]


def _load(name):
    """Key -> text for LANG. Polish keeps the original sentences (the name is inflected there)."""
    src = json.load(open(os.path.join(ROOT, "docs/i18n/source", name), encoding="utf-8"))
    if LANG == "pl":
        return {k: v["pl"] for k, v in src.items() if isinstance(v.get("pl"), str)}
    tr = json.load(open(os.path.join(ROOT, "docs/i18n/translations", LANG, name), encoding="utf-8"))
    return {k: v["text"] for k, v in tr.items() if isinstance(v.get("text"), str)}


APP = _load("routes-other-lib-core.json")["app.name"]
_T = _load("api.json")


def t(key):
    """Plain text of a tester_email key."""
    return _T["tester_email." + key].replace("{app_name}", APP).replace("{version}", version)


def h(key):
    """The same text, escaped for HTML."""
    return html.escape(t(key), quote=False)


INK, ORANGE, CREAM, SOFT = "#4A2A14", "#FA901D", "#FFF7EC", "#FFE9CC"


def button(href, label, primary):
    bg, fg = (ORANGE, INK) if primary else ("#FFFFFF", INK)
    return (f'<a href="{href}" style="display:inline-block;background:{bg};color:{fg};'
            f'border:2px solid {INK};border-radius:14px;box-shadow:0 3px 0 {INK};'
            f'padding:9px 16px;font-weight:700;font-size:14px;text-decoration:none;margin:4px 6px 4px 0">{label}</a>')


PENDING = os.environ.get("PENDING_REVIEW") == "1"
PENDING_HTML = (f'<p style="margin:-6px 0 14px;font-size:13px;color:#7A5A40;">{h("pending_review")}</p>' if PENDING else "")
items = "".join(f'<li style="margin:0 0 6px">{html.escape(n)}</li>' for n in notes)
P = '<p style="margin:0 0 {m};">{body}</p>'
HEAD = '<p style="margin:0 0 4px;font-weight:800;">{body}</p>'
body_html = f"""<!doctype html><html lang="{LANG}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:{CREAM};-webkit-text-size-adjust:100%;text-size-adjust:100%;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{CREAM};">
<tr><td align="center" style="padding:12px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:2px solid {INK};border-radius:22px;font-family:'Trebuchet MS',Verdana,Arial,sans-serif;color:{INK};">
<tr><td style="background:{ORANGE};border-radius:20px 20px 0 0;padding:14px 18px;border-bottom:2px solid {INK};">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
  <td style="padding-right:12px;"><img src="{ICON}" width="48" height="48" alt="" style="display:block;border:2px solid {INK};border-radius:12px;"></td>
  <td><div style="font-size:20px;font-weight:800;line-height:1.1;">{html.escape(APP)}</div>
  <div style="font-size:13px;font-weight:600;">{h("header_tagline")}</div></td>
  </tr></table>
</td></tr>
<tr><td style="padding:18px 18px 6px;font-size:14px;line-height:1.45;">
  {P.format(m="14px", body=h("greeting"))}
  {P.format(m="14px", body=h("intro_html"))}
  <div style="background:{SOFT};border:2px solid {INK};border-radius:16px;padding:10px 14px;margin:0 0 16px;">
    <div style="font-weight:800;margin:0 0 8px;">{h("whats_new_heading")}</div>
    <ul style="margin:0;padding-left:20px;">{items}</ul>
  </div>
  <div style="border:2px solid {INK};border-radius:16px;padding:10px 14px;margin:0 0 16px;">
    <div style="font-weight:800;font-size:16px;margin:0 0 8px;">&#128104;&#8205;&#128105; {h("parents_heading")}</div>
    {HEAD.format(body=h("parents_not_yet_heading"))}
    {P.format(m="10px", body=h("parents_join_html"))}
    {P.format(m="14px", body=button(OPT_IN, h("join_button"), True))}
    {PENDING_HTML}
    {HEAD.format(body=h("parents_already_heading"))}
    {P.format(m="10px", body=h("parents_update_html"))}
    <p style="margin:0;">{button(STORE, h("store_button"), False)}</p>
  </div>
  <div style="border:2px dashed {INK};border-radius:16px;padding:10px 14px;margin:0 0 16px;">
    <div style="font-weight:800;font-size:16px;margin:0 0 8px;">&#129490; {h("kids_heading")}</div>
    {P.format(m="10px", body=h("kids_intro"))}
    {HEAD.format(body=h("kids_no_phone_heading"))}
    {P.format(m="12px", body=h("kids_no_phone_body"))}
    {HEAD.format(body=h("kids_own_phone_heading"))}
    {P.format(m="10px", body=h("kids_own_phone_body"))}
    {P.format(m="10px", body=button(kids_apk, h("kids_apk_button"), False))}
    <p style="margin:0;font-size:13px;color:#7A5A40;">{h("kids_after_launch")}</p>
  </div>
  {P.format(m="14px", body=h("feedback_html"))}
  <p style="margin:0 0 22px;">{h("signoff")}<br><strong>Stille Storm Studio</strong></p>
</td></tr>
<tr><td style="padding:12px 18px 16px;border-top:2px dashed {SOFT};font-size:11px;line-height:1.45;color:#7A5A40;">
  {h("footer_unsubscribe")}
</td></tr>
</table></td></tr></table></body></html>"""

body_text = "\n".join([
    t("greeting"), "",
    t("intro_text"), "",
    t("whats_new_heading") + ":", *[f"- {n}" for n in notes], "",
    t("parents_heading").upper(), "",
    t("parents_join_text"), OPT_IN, "",
    *([t("pending_review"), ""] if PENDING else []),
    t("parents_update_text"), STORE, "",
    t("kids_heading").upper(), "",
    t("kids_intro"), "",
    t("kids_no_phone_text"), "",
    t("kids_own_phone_text"), kids_apk, "",
    t("kids_after_launch"), "",
    t("feedback_text"), "",
    t("signoff"), "Stille Storm Studio",
])

if os.environ.get("DUMP_HTML") or os.environ.get("DUMP_TEXT"):
    if os.environ.get("DUMP_HTML"):
        open(os.environ["DUMP_HTML"], "w", encoding="utf-8").write(body_html)
    if os.environ.get("DUMP_TEXT"):
        open(os.environ["DUMP_TEXT"], "w", encoding="utf-8").write(t("subject") + "\n\n" + body_text)
    sys.exit(0)

cmd = ["npx", "wrangler", "email", "sending", "send", "--from", FROM, "--from-name", "Stille Storm Studio",
       "--reply-to", FROM, "--to", to, "--subject", t("subject"),
       "--text", body_text, "--html", body_html]
for b in bcc:
    cmd += ["--bcc", b]
sys.exit(subprocess.run(cmd, cwd=os.path.join(ROOT, "apps", "api")).returncode)
