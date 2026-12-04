"""Generates the "Skarbonka" (piggy bank) art for Stille Storm Studio with the
OpenAI image API (gpt-image-1.5, medium, transparent PNG): piggy-normal first,
then piggy-full, piggy-broken and hammer via the edits endpoint with
piggy-normal as the reference, so it stays the same pig and style.

The model is asked for a white die-cut outline and NO shadow (its shadows come
out as haze); the subtle drop shadow is added here, the same for all four.

  python3 -I piggy.py generate [name ...]   # only missing images
  python3 -I piggy.py redo name             # move the raw PNG to rejected/, generate again
  python3 -I piggy.py finish                # raw -> final PNG + 512 px WebP + contact sheet
  python3 -I piggy.py cost                  # spend so far

Output: ~/Dev/ChoreApp/local-assets/piggy/ (raw/ = API originals, <name>.png final,
<name>.webp 512 px, contact.png). The key is read from ~/.config/choreapp/openai.key.
"""
import base64
import io
import json
import os
import sys
import time
import urllib.error
import urllib.request
import uuid

from PIL import Image, ImageChops, ImageDraw, ImageFilter

OUT = os.path.expanduser('~/Dev/ChoreApp/local-assets/piggy')
RAW = os.path.join(OUT, 'raw')
USAGE = os.path.join(RAW, 'usage.jsonl')
MODEL = 'gpt-image-1.5'
MAX_COST = 2.0  # USD, hard cap for the whole set incl. redos
PRICE = {'text_in': 5.0, 'image_in': 8.0, 'text_out': 10.0, 'image_out': 32.0}  # per 1M tokens
SIDE = 1024
WEBP = 512

BASE = (
    'A single die-cut sticker for a children\'s chore app, centered on a fully transparent background, '
    'square composition, the whole design fully inside the frame with generous margin on all sides, '
    'with a thick solid clean white outline around the whole shape. No drop shadow, no glow or haze '
    'outside the white outline, nothing outside the sticker shape. Style: cute cartoon sticker art, '
    'soft gentle shading, rounded friendly shapes, clean lines, bright warm colours. No text, no letters, '
    'no numbers, no logos. Original design, must not resemble any existing character, mascot or brand.'
)
PIG = 'the same pink ceramic piggy bank as in the reference image (same body shape, colour, face, ears, legs, coin slot and proportions), same 3/4 view'
ITEMS = {
    'piggy-normal': (None, 'Subject: a cute glossy pink ceramic piggy bank in 3/4 view, a coin slot on top of its back, '
                           'a friendly smiling face with big shiny eyes, small round ears, four short stubby legs, a curly tail.'),
    'piggy-full': ('piggy-normal', f'Subject: {PIG}, now happy and excited with a big open smile and sparkling eyes, '
                                   'shiny golden coins peeking out of the coin slot on top, a few small golden sparkles around it '
                                   '(sparkles touching the pig, inside the white outline) - "goal reached".'),
    'piggy-broken': ('piggy-normal', f'Subject: {PIG}, now broken into four or five big ceramic shards that are slightly apart, '
                                     'the front shard with the face has a big happy open-mouth smile and joyful eyes (same happy face as a celebrating pig), a pile of shiny golden coins spilling out '
                                     'between the shards. Joyful celebration, not sad. The shards and coins form one compact group '
                                     'inside one white outline.'),
    'hammer': ('piggy-normal', 'Subject: a friendly cartoon wooden toy mallet in exactly the same sticker art style, colours and '
                               'shading as the reference image (do NOT draw the pig): a chunky rounded light wooden handle and a big '
                               'barrel-shaped wooden head with pink bands matching the piggy\'s pink, angled diagonally as if about to '
                               'swing, the handle at the bottom-left and the head at the top-right.'),
}


def cost():
    total, n = 0.0, 0
    if os.path.exists(USAGE):
        for line in open(USAGE):
            u = json.loads(line).get('usage') or {}
            det = u.get('input_tokens_details') or {}
            img_in = det.get('image_tokens', 0)
            txt_in = det.get('text_tokens', u.get('input_tokens', 0) - img_in)
            out_det = u.get('output_tokens_details') or {}
            img_out = out_det.get('image_tokens', u.get('output_tokens', 0))
            txt_out = out_det.get('text_tokens', 0)
            total += (txt_in * PRICE['text_in'] + img_in * PRICE['image_in']
                      + txt_out * PRICE['text_out'] + img_out * PRICE['image_out']) / 1e6
            n += 1
    return n, total


def multipart(fields, files):
    b = uuid.uuid4().hex
    out = io.BytesIO()
    for k, v in fields.items():
        out.write(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
    for k, (fn, data) in files.items():
        out.write(f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{fn}"\r\n'
                  'Content-Type: image/png\r\n\r\n'.encode())
        out.write(data + b'\r\n')
    out.write(f'--{b}--\r\n'.encode())
    return out.getvalue(), 'multipart/form-data; boundary=' + b


def generate_one(key, name):
    ref, subject = ITEMS[name]
    prompt = BASE + ' ' + subject
    common = {'model': MODEL, 'prompt': prompt, 'size': f'{SIDE}x{SIDE}', 'quality': 'medium',
              'background': 'transparent', 'output_format': 'png', 'n': 1}
    if ref is None:
        url, body, ctype = 'https://api.openai.com/v1/images/generations', json.dumps(common).encode(), 'application/json'
    else:
        refpng = open(os.path.join(RAW, ref + '.png'), 'rb').read()
        url = 'https://api.openai.com/v1/images/edits'
        body, ctype = multipart({**common, 'input_fidelity': 'high'}, {'image[]': (ref + '.png', refpng)})
    for attempt in range(4):
        req = urllib.request.Request(url, data=body, headers={'Authorization': 'Bearer ' + key, 'Content-Type': ctype})
        try:
            d = json.load(urllib.request.urlopen(req, timeout=300))
            break
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')[:300]
            if e.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(20 * (attempt + 1))
                continue
            sys.exit(f'FAIL {name}: {e.code} {msg}')
        except Exception as e:  # network hiccup
            if attempt < 3:
                time.sleep(10)
                continue
            sys.exit(f'FAIL {name}: {e}')
    os.makedirs(RAW, exist_ok=True)
    with open(os.path.join(RAW, name + '.png'), 'wb') as f:
        f.write(base64.b64decode(d['data'][0]['b64_json']))
    with open(USAGE, 'a') as f:
        f.write(json.dumps({'id': name, 't': int(time.time()), 'usage': d.get('usage')}) + '\n')
    print(f'ok {name}  (total so far ${cost()[1]:.2f})', flush=True)


def generate(names):
    key = open(os.path.expanduser('~/.config/choreapp/openai.key')).read().strip()
    for name in names or list(ITEMS):
        if os.path.exists(os.path.join(RAW, name + '.png')):
            continue
        if cost()[1] + 0.12 > MAX_COST:
            sys.exit(f'budget: ${cost()[1]:.2f} spent, cap ${MAX_COST}')
        generate_one(key, name)


def redo(name):
    src = os.path.join(RAW, name + '.png')
    rej = os.path.join(RAW, 'rejected')
    os.makedirs(rej, exist_ok=True)
    os.replace(src, os.path.join(rej, f'{name}-{int(time.time())}.png'))
    generate([name])


def finish_one(name):
    """Raw -> clean alpha (cut model haze), trim, centre with padding, add a soft drop shadow."""
    im = Image.open(os.path.join(RAW, name + '.png')).convert('RGBA')
    r, g, b, a = im.split()
    hard = a.point(lambda v: 255 if v >= 235 else 0)
    soft = hard.filter(ImageFilter.GaussianBlur(1.0)).point(lambda v: 0 if v < 24 else v)
    alpha = ImageChops.darker(a, ImageChops.lighter(hard, soft))
    im = Image.merge('RGBA', (r, g, b, alpha))
    im = im.crop(alpha.getbbox())
    inner = int(SIDE * 0.84)  # ~8% padding each side, room for the shadow
    k = inner / max(im.size)
    im = im.resize((round(im.size[0] * k), round(im.size[1] * k)), Image.LANCZOS)
    canvas = Image.new('RGBA', (SIDE, SIDE), (0, 0, 0, 0))
    x, y = (SIDE - im.size[0]) // 2, (SIDE - im.size[1]) // 2 - 8
    sh = Image.new('RGBA', (SIDE, SIDE), (0, 0, 0, 0))
    sh.paste(Image.new('RGBA', im.size, (30, 20, 50, 90)), (x + 4, y + 14), im.getchannel('A'))
    canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(12)))
    canvas.alpha_composite(im, (x, y))
    canvas.save(os.path.join(OUT, name + '.png'))
    canvas.resize((WEBP, WEBP), Image.LANCZOS).save(os.path.join(OUT, name + '.webp'), 'WEBP',
                                                    quality=88, alpha_quality=95, method=6)
    return canvas


def finish():
    ims = [finish_one(n) for n in ITEMS]
    t, pad = 300, 20
    sheet = Image.new('RGBA', (pad + len(ims) * (t + pad), 2 * (t + pad) + pad), (128, 128, 128, 255))
    d = ImageDraw.Draw(sheet)
    for row, bg in enumerate([(250, 246, 240), (28, 30, 44)]):
        y = pad + row * (t + pad)
        d.rectangle((0, y - pad // 2, sheet.size[0], y + t + pad // 2), fill=bg + (255,))
        for i, im in enumerate(ims):
            sheet.alpha_composite(im.resize((t, t), Image.LANCZOS), (pad + i * (t + pad), y))
    sheet.convert('RGB').save(os.path.join(OUT, 'contact.png'))
    print('finished', ', '.join(ITEMS))


if __name__ == '__main__':
    cmd, args = (sys.argv[1] if len(sys.argv) > 1 else 'generate'), sys.argv[2:]
    if cmd == 'generate':
        generate(args)
    elif cmd == 'redo':
        redo(args[0])
    elif cmd == 'finish':
        finish()
    if cmd in ('generate', 'redo', 'cost'):
        n, c = cost()
        print(f'images {n}, cost ${c:.2f}')
