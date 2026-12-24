"""Synthetic check: fixed rules vs a learned model on 'how much credit for this order'.
All shops and orders are invented. It tests the logic, not the market."""
import numpy as np, pandas as pd, sys
from sklearn.ensemble import HistGradientBoostingClassifier
MARGIN=float(sys.argv[2]) if len(sys.argv)>2 else 0.06; DUE=21; GRACE=7   # gross margin on goods shipped; days
def world(seed,n=80,weeks=52):
    g=np.random.default_rng(seed); rows=[]
    for s in range(n):
        usual=g.lognormal(np.log(12000),.45); disc=g.beta(6,2)       # payment discipline
        cap=usual*g.uniform(CAPLO,CAPLO*2)                                  # what cash flow can carry
        t0=g.integers(8,80) if g.random()<.3 else 999                 # cash trouble starts
        hist=[]; bal=0; owed=[]
        for w in range(weeks):
            owed=[(d,a) for d,a in owed if d>w]; bal=sum(a for _,a in owed)
            if g.random()>.8: continue
            fest=1 if w in(40,41,42,43,30,31) else 0
            stress=np.clip((w-t0)/10,0,1)
            q=usual*g.lognormal(0,.25)*(1+fest*g.uniform(.5,1.5))*(1+stress*g.uniform(0,1.5))
            late=[h[0] for h in hist[-4:]]
            f=dict(shop=s,w=w,q=q,usual=usual if len(hist)<3 else np.mean([h[1] for h in hist[-8:]]),bal=bal,
                   n=len(hist),d1=late[-1] if late else 21,dm=np.mean(late) if late else 21,
                   slope=(late[-1]-late[0]) if len(late)>1 else 0,fest=fest,
                   limit=4*usual,cap=cap*(1+.8*fest),disc=disc,stress=stress,cash=q*g.uniform(.1,.6)*(1-.4*stress),u=g.random(),v=g.random(),z=g.normal())
            # history: owner mostly ships in full on credit, sometimes trims
            c=q*(1 if g.random()<.75 else g.uniform(.3,.9)); f['c']=c
            d,df=outcome(f,c); f['ok']=int(d<=DUE+GRACE and not df); f['dflt']=df
            rows.append(f); hist.append((min(d,75),c)); owed.append((w+max(1,int(d//7)),c))
    return pd.DataFrame(rows)
def outcome(f,c):
    load=(c+f['bal'])/f['cap']
    d=14+10*(1-f['disc'])*2+9*load**1.5+16*f['stress']+4*f['z']
    p=np.clip(.002+.16*f['stress']*load,0,.6)
    return d, f['u']<p
def result(f,c,ask):
    """ship c on credit, ask for 'ask' first; rest held. Reliable shops may walk if asked a lot."""
    if f['v']<.35*(ask/f['q'])*f['disc']: return 0,0,0,0
    paid=min(ask,f['cash']); ship=c+paid
    d,df=outcome(f,c) if c>0 else (0,False)
    ok=ship if (c==0 or (d<=DUE+GRACE and not df)) else paid
    return ship,ok,(c if df else 0),MARGIN*ship-(c if df else 0)-.0005*max(0,d-DUE)*c
X=['c','q','usual','bal','n','d1','dm','slope','fest','rq','rb']
def feat(d,c):
    d=d.copy(); d['c']=c; d['rq']=(d.q/d.usual); d['rb']=(c+d.bal)/d.usual; return d[X]
def run(seed):
    D=world(seed); D=D.sort_values('w'); tr,te=D[D.w<32],D[(D.w>=32)&(D.n>=3)]
    m1=HistGradientBoostingClassifier(max_iter=80,max_depth=3,learning_rate=.06,min_samples_leaf=25,l2_regularization=1).fit(feat(tr,tr.c),tr.ok)
    grid=np.array([0,.25,.5,.75,1.])
    P=np.stack([m1.predict_proba(feat(te,te.q*g))[:,1] for g in grid],1)
    P=np.minimum.accumulate(P,1)                       # more credit is never safer
    V=np.stack([g*(MARGIN*P[:,i]-LOSS*(1-P[:,i]))+(1-g)*UP for i,g in enumerate(grid)],1)
    ai=grid[V.argmax(1)]
    out={}
    def ev(name,cr):
        r=np.array([result(f,c*f['q'],(1-c)*f['q'] if split else 0) for f,c,split in zip(te.to_dict('records'),cr[0],cr[1])])
        Q=te.q.sum(); out[name]=[r[:,0].sum()/Q*100,r[:,1].sum()/Q*100,r[:,2].sum()/Q*100,r[:,3].sum()/Q*100]
    k=len(te); one=np.ones(k,bool)
    ev('Ship everything',(np.ones(k),one))
    lim=((te.q+te.bal)<=te.limit).values.astype(float)
    ev('Fixed limit, block if over',(lim,~one))
    strict=lim*(te.d1<=DUE+GRACE).values
    ev('Limit + block if last bill late',(strict,~one))
    room=np.clip((te.limit-te.bal)/te.q,0,1).values*(te.d1<=DUE+GRACE).values
    ev('Same rule, but split instead of block',(room,one))
    ev('Model picks the split',(ai,one))
    return out
LOSS,UP,CAPLO=.10,.012,4
if __name__=='__main__' and sys.argv[1]!='cal':
    R=[run(s) for s in range(int(sys.argv[1]))]
    for k in R[0]:
        a=np.array([r[k] for r in R]); print(f"{k:40s} shipped {a[:,0].mean():5.1f}  good {a[:,1].mean():5.1f}±{a[:,1].std():.1f}  baddebt {a[:,2].mean():4.2f}  profit {a[:,3].mean():5.2f}")
    a=np.array([r['Model picks the split'] for r in R])
    for o in list(R[0])[:-1]:
        b=np.array([r[o] for r in R]); print('model beats',o,'on good sales in',(a[:,1]>b[:,1]).mean(),'profit',(a[:,3]>b[:,3]).mean())

if sys.argv[1]=='cal':
    for CAPLO in (3,3.5,4,4.5,5,6):
        D=pd.concat([world(i) for i in range(5)]); print(CAPLO,'late or unpaid %.1f%%  default bills %.2f%%  over limit %.0f%%'%(100-100*D.ok.mean(),100*D.dflt.mean(),100*((D.q+D.bal)>D.limit).mean()))
