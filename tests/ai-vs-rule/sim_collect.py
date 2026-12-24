"""Whom to ask for money so a supplier bill is met? Fixed rules vs a learned pick. All invented.
Written before seeing results. PRED = how strongly a shop's own traits drive whether it pays when asked;
it is unknown for real shops, so it is swept. Half the time the owner's past asks were oldest-first, half random."""
import sys, numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor
N,W,TR,K=80,52,32,8          # shops, weeks, training weeks, shops the owner is willing to press each week
sg=lambda x:1/(1+np.exp(-x))
def go(seed,PRED):
    g=np.random.default_rng(seed)
    usual=g.lognormal(np.log(12000),.45,N); trait=g.normal(0,1,N); t0=np.where(g.random(N)<.3,g.integers(5,60,N),999)
    due=np.zeros(N); age=np.zeros(N); asked=np.zeros(N); paidn=np.zeros(N); lastr=np.full(N,.5); log=[]; pol={}
    names=['Oldest dues first','Largest dues first','Rule: largest dues, shops that paid last time asked','Model picks','Perfect knowledge']
    score={n:[] for n in names}; allm=[]
    for w in range(W):
        order=g.random(N)<.8; stress=np.clip((w-t0)/10,0,1)
        new=np.where(order,usual*g.lognormal(0,.25,N),0); age=np.where(due>0,age+7,0); due=due+new
        # chance to pay within 4 days if asked: own trait, wants goods now, very old dues are stuck, cash trouble
        p=sg(-.2+PRED*trait+.8*order-1.0*(age>35)-2.5*stress); frac=g.uniform(.3,1,N); u=g.random(N)
        got=np.where(u<p,due*frac,0)
        rate=(paidn+1)/(asked+2)
        X=np.column_stack([age,due/usual,order,rate,asked,lastr])
        if w>=TR:
            m=HistGradientBoostingRegressor(max_iter=60,max_depth=3,learning_rate=.07,min_samples_leaf=15,l2_regularization=1).fit(np.vstack([a for a,_ in log]),np.concatenate([b for _,b in log])) if w==TR else m
            exp=np.clip(m.predict(X),0,1)*due
            S={'Oldest dues first':age+due/1e9,'Largest dues first':due,names[2]:due*(lastr>0),'Model picks':exp,'Perfect knowledge':p*due*.65}
            need=.10*due.sum()
            for n,s in S.items():
                i=np.argsort(-s)[:K]; score[n].append((got[i].sum()/due.sum()*100,got[i].sum()>=need))
            allm.append((got.sum()/due.sum()*100,got.sum()>=need))
        elig=np.where(due>0)[0]
        i=(np.argsort(-(age+due/1e9))[:K] if g.random()<.5 else g.choice(elig,K,replace=False))
        log.append((X[i],got[i]/np.maximum(due[i],1)))
        asked[i]+=1; paidn[i]+=got[i]>0; lastr[i]=(got[i]>0)*1.
        due[i]-=got[i]; age[i]=np.where(got[i]>0,age[i]*.5,age[i])
        # normal settling without being asked
        r=g.random(N)<np.where(stress>0,.1,.45); due=np.where(r,due*.35,due); age=np.where(r,7,age)
    out={n:np.mean(np.array(v,float),0) for n,v in score.items()}; out['Ask all 80 shops']=np.mean(np.array(allm,float),0); return out
for PRED in (0.,.5,1.,2.):
    R=[go(s,PRED) for s in range(int(sys.argv[1]))]; print(f'\nPRED={PRED}')
    for n in R[0]:
        a=np.array([r[n] for r in R]); print(f'  {n:52s} dues in {a[:,0].mean():5.1f}%  bill met {100*a[:,1].mean():5.1f}%')
    f=lambda n:np.array([r[n][0] for r in R])
    print('  model beats oldest in %.0f%%, best rule in %.0f%% of runs'%(100*(f('Model picks')>f('Oldest dues first')).mean(),100*(f('Model picks')>np.maximum(f('Largest dues first'),f('Rule: largest dues, shops that paid last time asked'))).mean()))
