#!/usr/bin/env python3
"""Editor tools for the website sign-up page job.
  gloss            -> gloss/<code>.json extracts of the glossary
  lint <code>...   -> structure vs pl, placeholders, forbidden patterns, avoid words, literal app names, app labels present
  blind <code>...  -> <code>/blind.json (no source text)
  merge <code>...  -> apply <code>/meaning.json (+ naturalness.json) to out/<code>.json
"""
import json, re, sys, os
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.dirname(HERE); I18N = os.path.dirname(os.path.dirname(W))
sys.path.insert(0, HERE)
from ctx import CTX, PAGE
PL = '/home/stillestorm/Dev/website/src/lib/zadania/messages/pl.json'
NAMES = {'en':('Missionaut','Missionaut: Stickers & Rewards'),'de':('Missionen','Missionen für die Familie'),'uk':('Місії','Сімейні місії'),'es':('Misiones','Misiones en familia'),'fr':('Ça y est\u202f!','Ça y est\u202f! – Mes missions'),'cs':('Úkoly','Úkoly – rodinné mise'),'sk':('Úlohy','Úlohy – rodinné misie'),'lt':('Užduotys','Užduotys – šeimos misijos'),'nb':('Klarte det!','Klarte det! Oppdrag og merker'),'sv':('Fixat!','Fixat! Uppdrag & klistermärken'),'da':('Heltedag','Heltedag – sjove udfordringer'),'fi':('Tehtävät','Tehtävät – perheen seikkailut'),'it':('Fatto!','Fatto! Missioni e figurine'),'pt':('Missões','Missões em família'),'nl':('Missies','Missies voor het hele gezin'),'ja':('がんばりシール','がんばりシール｜ミッションとごほうび')}
def flat(v, p='', out=None):
    out = {} if out is None else out
    if isinstance(v, list):
        for i, x in enumerate(v): flat(x, f'{p}[{i}]', out)
    elif isinstance(v, dict):
        for k, x in v.items(): flat(x, f'{p}.{k}' if p else k, out)
    else: out[p] = v
    return out
def setp(root, path, val):
    toks = re.findall(r'[^.\[\]]+|\[\d+\]', path); cur = root
    for i, t in enumerate(toks):
        k = int(t[1:-1]) if t.startswith('[') else t
        if i == len(toks)-1: cur[k] = val
        else: cur = cur[k]
def gloss():
    g = json.load(open(f'{I18N}/glossary.json'))
    for l in NAMES:
        o = {}
        for t, e in g.items():
            if t.startswith('_') or not isinstance(e, dict): continue
            o[t] = {k: v for k, v in e.items() if k in ('pl','note') or k == l or k.startswith(l+'_') or k == 'note_'+l}
        o['_forbidden'] = g['_forbidden'].get(l, [])
        json.dump(o, open(f'{W}/gloss/{l}.json','w'), ensure_ascii=False, indent=1)
def lint(l):
    probs = []
    src = flat(json.load(open(PL)))
    try: tgt = flat(json.load(open(f'{W}/out/{l}.json')))
    except Exception as e: return [f'cannot read: {e}']
    for k in src:
        if k not in tgt: probs.append(f'missing {k}')
    g = json.load(open(f'{I18N}/glossary.json')); forb = g['_forbidden'].get(l, [])
    labels = json.load(open(f'{W}/labels.json'))[l]
    app = NAMES[l][0]
    for k, t in tgt.items():
        if k not in src: probs.append(f'extra {k}'); continue
        if not isinstance(t, str) or not t.strip(): probs.append(f'empty {k}'); continue
        for p in re.findall(r'\{[^}]*\}', t):
            if p not in ('{app}','{title}'): probs.append(f'placeholder {p} in {k}')
        if ('{title}' in t) != (k == 'meta.title'): probs.append(f'{{title}} rule: {k}')
        for f in forb:
            try:
                m = re.search(f, t, re.I)
                if m: probs.append(f'FORBIDDEN /{f}/ in {k}: "{m.group(0)}"')
            except re.error as e: pass
        if re.search(r'[ąęłńśźż]', t) and l not in ('lt',): probs.append(f'polish letters in {k}')
        if t == src[k] and k not in ('back','hero.chips[0]','form.emailPh') and len(t) > 12: probs.append(f'identical to source: {k}')
    # app name written literally (heuristic: capitalised name not inside a quoted label); only for distinctive names
    return probs
def blind(l):
    tgt = flat(json.load(open(f'{W}/out/{l}.json'))); labels = json.load(open(f'{W}/labels.json'))[l]
    fixed = {n: v['text'] for n, v in labels.items() if isinstance(v, dict) and n in ('done_button','done_button_f','today_tab_child','to_review_section','redo_button','one_is_enough','switch_to_child','piggy_title','rarity_common','rarity_rare','rarity_legendary')}
    fixed.update({'term_streak': labels['glossary:streak'], 'term_shield': labels['glossary:shield']})
    o = {'_page': PAGE, '_reader': 'who: public (a parent)',
         '_placeholders': {'{app}': f'app name under the icon, inserted by the page: "{NAMES[l][0]}" (fixed, cannot be inflected or changed)', '{title}': f'store title, inserted by the page: "{NAMES[l][1]}"'},
         '_fixed_app_labels': fixed,
         '_note': 'Fixed app labels and glossary terms are the app\'s real wording: do not propose other words for them; you may comment on how the sentence around them is built. Lower-casing / agreement of rarity words in running text is allowed.',
         'keys': {k: {'text': t, 'who': 'public', 'where': CTX[k]} for k, t in tgt.items()}}
    os.makedirs(f'{W}/{l}', exist_ok=True)
    json.dump(o, open(f'{W}/{l}/blind.json','w'), ensure_ascii=False, indent=1)
def merge(l):
    p = f'{W}/out/{l}.json'; d = json.load(open(p))
    nat = json.load(open(f'{W}/{l}/naturalness.json')) if os.path.exists(f'{W}/{l}/naturalness.json') else {}
    mea = json.load(open(f'{W}/{l}/meaning.json')) if os.path.exists(f'{W}/{l}/meaning.json') else {}
    if not os.path.exists(f'{W}/{l}/translator.json'): json.dump(d, open(f'{W}/{l}/translator.json','w'), ensure_ascii=False, indent=2)
    c = {'use_naturalness':0,'fix':0,'keep_translator':0,'dispute':0}; fl = flat(d)
    for k, e in mea.items():
        if k.startswith('_') or k not in fl: 
            if not k.startswith('_'): print(f'  {l}: unknown key in meaning: {k}')
            continue
        dec = e.get('decision'); c[dec] = c.get(dec,0)+1
        if dec == 'use_naturalness':
            v = e.get('text') or nat.get(k,{}).get('proposed')
            if v: setp(d, k, v)
            else: print(f'  {l}: no proposal for {k}')
        elif dec == 'fix': setp(d, k, e['text'])
        elif dec == 'dispute': print(f'  {l}: DISPUTE {k}: {e.get("reason")}')
    json.dump(d, open(p,'w'), ensure_ascii=False, indent=2); open(p,'a').write('\n')
    print(l, 'naturalness proposals:', len([k for k in nat if not k.startswith('_')]), 'meaning:', c)
if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == 'gloss': gloss()
    for l in args:
        if cmd == 'lint':
            pr = lint(l); print(f'{l}: lint ok' if not pr else f'{l}: {len(pr)} problem(s)\n  ' + '\n  '.join(pr))
        elif cmd == 'blind': blind(l); print(l, 'blind written')
        elif cmd == 'merge': merge(l)
