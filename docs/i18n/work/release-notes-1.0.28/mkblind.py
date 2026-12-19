import json,sys,re
W=json.load(open('where_en.json'))
wave,langs=sys.argv[1],sys.argv[2:]
out={}
for l in langs:
    d=json.load(open(f'tr-{l}.json'))
    out[l]={}
    for k,v in d.items():
        w=W.get(k) or "Item 4 of the same bulleted list (Japanese edition only): "+W["email_ja_script"]
        if l=='ja' and k=='play': w+=" Japanese edition also mentions: "+W["play_ja_extra"]
        out[l][k]={"text":v["text"],"who":"public","where":w,**({"max":500} if k=="play" else {})}
        print(l,k,len(v["text"]),'|',v["text"].replace('\n',' ⏎ '), '|| NOTE:',v.get('note','') )
s=json.dumps(out,ensure_ascii=False,indent=1)
assert not re.search('[ąćęłńśźż]',s) or 'lt' in langs, 'polish chars'
open(f'blind-{wave}.json','w').write(s)
