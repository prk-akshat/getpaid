"""Message every shop, then call only 8 of those that have not paid. Whom to call? All invented.
Written before seeing results. PRED = how strongly a shop's own habits decide if it pays after a call (swept)."""
import sys, numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor
N,W,TR,K=80,52,32,8; sg=lambda x:1/(1+np.exp(-x))
NM=['Oldest dues first','Largest dues first','Rule: largest dues, paid after last call','Model picks','Perfect knowledge']
def go(seed,PRED):
    g=np.random.default_rng(seed); usual=g.lognormal(np.log(12000),.45,N); a=g.normal(0,1,N); b=.5*a+.866*g.normal(0,1,N)
    t0=np.where(g.random(N)<.3,g.integers(5,60,N),999); due=np.zeros(N); age=np.zeros(N); asked=np.zeros(N); pn=np.zeros(N); last=np.full(N,.5)
    mp=np.zeros(N); mn=np.zeros(N); log=[]; sc={n:[] for n in NM}; left=[]
    for w in range(W):
        order=g.random(N)<.8; st=np.clip((w-t0)/10,0,1); age=np.where(due>0,age+7,0); due=due+np.where(order,usual*g.lognormal(0,.25,N),0)
        msg=g.random(N)<sg(-.2+a+.8*order-(age>35)-2.5*st); f=g.uniform(.3,1,N)
        due=np.where(msg,due*(1-f),due); age=np.where(msg,age*.5,age); mn+=1; mp+=msg
        cand=np.where(~msg&(due>0))[0]; left.append(len(cand))
        pc=sg(-.5+PRED*b+.8*order-(age>35)-1.5*st); got=np.where(g.random(N)<pc,due*g.uniform(.3,1,N),0)
        X=np.column_stack([age,due/usual,order,(pn+1)/(asked+2),asked,last,(mp+1)/(mn+2)])
        if w>=TR:
            if w==TR: m=HistGradientBoostingRegressor(max_iter=60,max_depth=3,learning_rate=.07,min_samples_leaf=15,l2_regularization=1).fit(np.vstack([x for x,_ in log]),np.concatenate([y for _,y in log]))
            S=[age+due/1e9,due,due*(last>0),np.clip(m.predict(X),0,1)*due,pc*due*.65]
            for n,s in zip(NM,S): i=cand[np.argsort(-s[cand])[:K]]; sc[n].append(got[i].sum()/K)
        i=cand[np.argsort(-age[cand])[:K]] if g.random()<.5 else g.choice(cand,min(K,len(cand)),replace=False)
        log.append((X[i],got[i]/np.maximum(due[i],1))); asked[i]+=1; pn[i]+=got[i]>0; last[i]=(got[i]>0)*1.; age[i]=np.where(got[i]>0,age[i]*.5,age[i]); due[i]-=got[i]
        r=g.random(N)<np.where(st>0,.1,.45); due=np.where(r,due*.35,due); age=np.where(r,7,age)
    return {n:np.mean(v) for n,v in sc.items()}|{'left':np.mean(left)}
for P in (0.,.5,1.,2.):
    R=[go(s,P) for s in range(int(sys.argv[1]))]; print(f'\nPRED={P}, shops still unpaid after the message: {np.mean([r["left"] for r in R]):.0f}')
    for n in NM: print(f'  {n:42s} Rs {np.mean([r[n] for r in R]):7.0f} per call')
    print('  model beats the paid-last-time rule in %.0f%% of runs, largest-first in %.0f%%'%tuple(100*np.mean([r['Model picks']>r[n] for r in R]) for n in (NM[2],NM[1])))
