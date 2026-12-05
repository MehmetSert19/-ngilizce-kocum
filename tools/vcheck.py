import json,re,sys,glob
d=json.load(open('data/words.json'));core=[x[0] for x in d['core']]
seen={};bad=0
for f in sorted(glob.glob('content/vocab/*.txt')):
    for n,l in enumerate(open(f,encoding='utf-8'),1):
        if not l.strip() or l.startswith('#'): continue
        p=l.rstrip('\n').split('|')
        if len(p)<5 or len(p)>11: print(f,n,'fields',len(p)); bad+=1; continue
        w,pos,tr,s,st=p[:5]
        if not re.search(r'\*[^*]+\*',s): print(f,n,'no star',w); bad+=1
        if w in seen: print(f,n,'dup',w)
        seen[w]=1
miss=[w for w in core if w not in seen]
print('entries',len(seen),'core covered',len(core)-len(miss),'/',len(core),'bad',bad)
print('next missing:',' '.join(miss[:200]))
