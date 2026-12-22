#!/usr/bin/env python3
"""Google Play feature graphic (1024x500) in every app language.

    python3 scripts/feature-graphic.py            # all languages
    python3 scripts/feature-graphic.py pl ja      # only these
    python3 scripts/feature-graphic.py --sheet local-assets/qa-i18n/pokaz/feature-graphic-17-languages.png

Output: docs/play/feature-graphic/<lang>.png (PNG, RGB, no alpha).
Template: docs/play/feature-graphic/template.html (layout, fonts, auto-fit of too-wide texts).
Texts come from docs/i18n only (never typed here):
    name    = app.name
    tagline = welcome.tagline
    lines   = store.feature_graphic_line (exactly one "\\n" = the line break)
Polish from docs/i18n/source/*.json (field "pl"), the rest from docs/i18n/translations/<lang>/*.json ("text").

Needs: google-chrome (headless) and Pillow. Optional: fontTools + brotli, then every character is checked
against the bundled font files (a character outside them would render in a system font).
Chrome runs twice per language, one run at a time: pass 1 measures and fits, pass 2 takes the screenshot
with the sizes from pass 1.
"""
import base64
import glob
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
I18N = os.path.join(ROOT, 'docs', 'i18n')
OUT = os.path.join(ROOT, 'docs', 'play', 'feature-graphic')
TEMPLATE = os.path.join(OUT, 'template.html')
LANGS = ['pl', 'en', 'de', 'uk', 'es', 'fr', 'cs', 'sk', 'lt', 'nb', 'sv', 'da', 'fi', 'it', 'pt', 'nl', 'ja', 'vi']
KEYS = {'name': 'app.name', 'tagline': 'welcome.tagline', 'lines': 'store.feature_graphic_line'}
W, H = 1024, 500
FONTS = os.path.join(ROOT, 'apps', 'mobile', 'static', 'fonts')
FONT_FILES = ['Inter-700-latin.woff2', 'Inter-700-latin-ext.woff2', 'vi/Inter-700-vietnamese.woff2', 'cyrillic/Inter-700-cyrillic.woff2',
              'ja/ZenMaruGothic-700-ja.woff2', 'ja/NotoSansJP-700-ja-supplement.woff2']


def chrome():
    for name in ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'):
        path = shutil.which(name)
        if path:
            return path
    sys.exit('no Chrome/Chromium found')


def texts(lang):
    field = 'pl' if lang == 'pl' else 'text'
    folder = os.path.join(I18N, 'source') if lang == 'pl' else os.path.join(I18N, 'translations', lang)
    found = {}
    for path in sorted(glob.glob(os.path.join(folder, '*.json'))):
        with open(path, encoding='utf-8') as f:
            data = json.load(f)
        for what, key in KEYS.items():
            if key in data and data[key].get(field):
                found[what] = data[key][field]
    missing = [KEYS[k] for k in KEYS if k not in found]
    if missing:
        sys.exit(f'{lang}: missing {missing} in {folder}')
    lines = found['lines'].split('\n')
    if len(lines) != 2:
        sys.exit(f'{lang}: {KEYS["lines"]} must contain exactly one line break, has {len(lines) - 1}')
    return {'lang': lang, 'name': found['name'], 'tagline': found['tagline'], 'lines': lines}


def coverage():
    """Characters the bundled font files can draw, or None when fontTools/brotli are not installed."""
    try:
        from fontTools.ttLib import TTFont
        import brotli  # noqa: F401
    except ImportError:
        return None
    chars = set()
    for name in FONT_FILES:
        chars |= set(TTFont(os.path.join(FONTS, name)).getBestCmap().keys())
    return chars


def run_chrome(binary, profile, data, extra):
    payload = base64.urlsafe_b64encode(json.dumps(data, ensure_ascii=False).encode('utf-8')).decode('ascii')
    url = 'file://' + TEMPLATE + '?d=' + payload
    cmd = ['nice', '-n', '19', binary, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
           '--force-device-scale-factor=1', '--allow-file-access-from-files', '--user-data-dir=' + profile,
           '--window-size=%d,%d' % (W, H + 200), '--virtual-time-budget=5000', *extra, url]
    return subprocess.run(cmd, capture_output=True, text=True, timeout=120)


def render(binary, profile, lang, cover):
    data = texts(lang)
    problems = []
    if cover is not None:
        bad = sorted({c for c in data['name'] + data['tagline'] + ''.join(data['lines']) if not c.isspace() and ord(c) not in cover})
        if bad:
            problems.append('no glyph in the bundled fonts: ' + ' '.join(f'{c} (U+{ord(c):04X})' for c in bad))
    # pass 1: fit
    dom = run_chrome(binary, profile, data, ['--dump-dom']).stdout
    m = re.search(r'<body[^>]*\sdata-fit="([^"]*)"', dom)
    if not m:
        sys.exit(f'{lang}: the template did not report the fit (Chrome output: {dom[:300]!r})')
    fit = json.loads(html.unescape(m.group(1)))
    if 'error' in fit:
        sys.exit(f'{lang}: template error: {fit["error"]}')
    if fit['fontsFailed']:
        problems.append('fonts not loaded: ' + ', '.join(fit['fontsFailed']))
    time.sleep(1)
    # pass 2: screenshot with the fitted sizes
    data['sizes'] = {k: fit[k]['size'] for k in ('name', 'tagline', 'lines')}
    raw = os.path.join(profile, 'shot.png')
    if os.path.exists(raw):
        os.remove(raw)
    res = run_chrome(binary, profile, data, ['--screenshot=' + raw])
    if not os.path.exists(raw):
        sys.exit(f'{lang}: no screenshot ({res.stderr[-300:]})')
    img = Image.open(raw).convert('RGB')
    if img.width < W or img.height < H:
        sys.exit(f'{lang}: screenshot is {img.size}, expected at least {W}x{H}')
    out = os.path.join(OUT, lang + '.png')
    img.crop((0, 0, W, H)).save(out, 'PNG', optimize=True)
    notes = []
    for k in ('name', 'tagline', 'lines'):
        f = fit[k]
        if f['size'] != f['base']:
            notes.append(f'{k} {f["base"]:g}->{f["size"]:g}px')
        if f['overflow']:
            problems.append(f'{k} still too wide at the floor ({f["width"]}px > {fit["maxWidth"]}px)')
    print(f'{lang}: {os.path.relpath(out, ROOT)}  fit: {", ".join(notes) or "none"}'
          + ''.join(f'\n    PROBLEM: {p}' for p in problems), flush=True)
    time.sleep(1)
    return not problems


def sheet(path):
    """Contact sheet of all rendered languages (3 columns, half size, language code above each)."""
    from PIL import ImageDraw, ImageFont
    cols, tw, th, pad, label = 3, 768, 375, 16, 30
    have = [l for l in LANGS if os.path.exists(os.path.join(OUT, l + '.png'))]
    rows = -(-len(have) // cols)
    img = Image.new('RGB', (pad + cols * (tw + pad), pad + rows * (th + label + pad)), '#ffffff')
    draw = ImageDraw.Draw(img)
    try:
        font = ImageFont.truetype('DejaVuSans-Bold.ttf', 20)
    except OSError:
        font = ImageFont.load_default()
    for i, lang in enumerate(have):
        x = pad + (i % cols) * (tw + pad)
        y = pad + (i // cols) * (th + label + pad)
        draw.text((x, y), lang, fill='#222222', font=font)
        img.paste(Image.open(os.path.join(OUT, lang + '.png')).resize((tw, th), Image.LANCZOS), (x, y + label))
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    img.save(path, 'PNG', optimize=True)
    print('sheet:', path)


def main():
    args = sys.argv[1:]
    if args and args[0] == '--sheet':
        return sheet(args[1])
    langs = args or LANGS
    unknown = [l for l in langs if l not in LANGS]
    if unknown:
        sys.exit(f'unknown language(s): {unknown}')
    binary = chrome()
    cover = coverage()
    if cover is None:
        print('note: fontTools/brotli not installed, glyph coverage is not checked')
    ok = True
    with tempfile.TemporaryDirectory(prefix='feature-graphic-') as profile:
        for lang in langs:
            ok = render(binary, profile, lang, cover) and ok
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
