import json,sys,random
lang=sys.argv[1]
d=json.load(open(f'{lang}-candidates.json'))
cs=list(d['candidates']); random.Random(7).shuffle(cs)
lim={'da':'at most 11 characters','en':'at most 11 characters','ja':'at most 6 full-width characters'}[lang]
out={"context":{"who":"public",
 "where":"Candidate names for a family app. 'label' = name under the app icon on the Android home screen ("+lim+"); the same name is inserted into sentences as {app_name} and shown alone as a brand title. 'store_title' = Google Play title (at most 30 characters). The app: parents set playful missions (everyday things, routines) for children aged 5-12; the child taps a big 'done' button, the parent approves, the child earns points, swaps them for rewards the family invents, collects stickers in albums, avatars, frames and themes. No ads. The order of candidates is random.",
 "task":"For EACH candidate give a verdict: natural / acceptable / odd - would a native parent find this a natural, unembarrassing name for such an app, and can a 6-year-old say and understand it? Judge label, store_title and the sentence separately in the comment when they differ."},
 "candidates":[]}
km={}
for i,c in enumerate(cs,1):
    e={"id":f"n{i}","label":c['label'],"store_title":c['store_title'],"sentence_with_name":c['in_sentence']}
    out['candidates'].append(e); km[f"n{i}"]=c['label']
json.dump(out,open(f'{lang}-blind.json','w'),ensure_ascii=False,indent=1)
json.dump(km,open(f'{lang}-blind-keymap.json','w'),ensure_ascii=False,indent=1)
print(lang,len(cs))
