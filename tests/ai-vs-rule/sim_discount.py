"""Does an early-payment discount on the 'ask first' amount add to AI's share of the gain?
Extends sim.py (same invented shops, same split). All behaviour here is assumed, so the
strength of the response E is swept instead of picked. Written before seeing any result.

A shop pays min(ask, cash). With discount x the cash it brings rises by E*lat per 1% offered
(capped at 2%), where lat is a hidden per-shop trait and cash trouble cancels it.
The model learns lat only from past offers in weeks 1-32, made at random (0, 1 or 2%)."""
import sys, numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier, HistGradientBoostingRegressor
import sim
M=sim.MARGIN; XS=np.array([0,.005,.01,.02])
def paid(ask,cash,lat,stress,x,E): return np.minimum(ask,cash*(1+E*lat*(1-stress)*x/.01))
def go(seed,E,offers):
    D=sim.world(seed).sort_values('w').reset_index(drop=True); g=np.random.default_rng(seed+999)
    lat=g.beta(.6,.6,80); D['lat']=lat[D['shop'].astype(int)]
    tr,te=D[D.w<32].copy(),D[(D.w>=32)&(D.n>=3)].copy()
    clf=HistGradientBoostingClassifier(max_iter=80,max_depth=3,learning_rate=.06,min_samples_leaf=25,l2_regularization=1).fit(sim.feat(tr,tr.c),tr.ok)
    grid=np.array([0,.25,.5,.75,1.])
    P=np.minimum.accumulate(np.stack([clf.predict_proba(sim.feat(te,te.q*k))[:,1] for k in grid],1),1)
    V=np.stack([k*(M*P[:,i]-sim.LOSS*(1-P[:,i]))+(1-k)*sim.UP for i,k in enumerate(grid)],1)
    ai=grid[V.argmax(1)]
    lim=((te.limit-te.bal)/te.q).clip(0,1).values*(te.d1<=28).values
    # past offers
    H=tr[tr.w>=32-offers].copy(); H['x']=g.choice([0,.01,.02],len(H)); H['ask']=.5*H.q
    H['r']=paid(H.ask,H.cash,H.lat,H.stress,H.x,E)/H.ask
    base=H[H.x==0].groupby('shop').r.mean(); off=H[H.x>0].groupby('shop').r.mean()
    def F(d,ask,x): 
        return np.column_stack([ask/d.q,d.q/d.usual,d.bal/d.usual,d.d1,d.dm,d.slope,d.shop.map(base),d.shop.map(off),np.broadcast_to(x,len(d))]).astype(float)
    reg=HistGradientBoostingRegressor(max_iter=80,max_depth=3,learning_rate=.06,min_samples_leaf=25,l2_regularization=1).fit(F(H,H.ask,H.x),H.r)
    def ev(cr,x):
        ask=((1-cr)*te.q).values; c=(cr*te.q).values
        walk=te.v.values<.35*(1-cr)*te.disc.values
        p=np.where(walk,0,paid(ask,te.cash.values,te.lat.values,te.stress.values,x,E)); c=np.where(walk,0,c)
        load=(c+te.bal)/te.cap; d=14+20*(1-te.disc)+9*load**1.5+16*te.stress+4*te.z
        df=(te.u<np.clip(.002+.16*te.stress*load,0,.6))&(c>0); ok=p+np.where((d<=28)&~df,c,0)
        prof=M*(c+p)-x*p-np.where(df,c,0)-np.where(c>0,.0005*np.maximum(0,d-21)*c,0)
        Q=te.q.sum()/100; return [(c+p).sum()/Q,ok.sum()/Q,np.where(df,c,0).sum()/Q,prof.sum()/Q,(x*p).sum()/Q]
    def pick(cr):
        ask=((1-cr)*te.q).values
        G=np.stack([(M-x)*np.clip(reg.predict(F(te,ask,x)),0,1) for x in XS],1); return XS[G.argmax(1)]
    def best(cr):
        ask=((1-cr)*te.q).values
        G=np.stack([(M-x)*paid(ask,te.cash.values,te.lat.values,te.stress.values,x,E) for x in XS],1); return XS[G.argmax(1)]
    z=np.zeros(len(te)); late=np.where(te.d1>21,.01,0); one=z+.01
    return dict(rule=ev(lim,z),rule_flat1=ev(lim,one),model=ev(ai,z),model_flat1=ev(ai,one),model_ifLate1=ev(ai,late),model_AIpicks=ev(ai,pick(ai)),model_perfect=ev(ai,best(ai)))
if __name__=='__main__':
    n=int(sys.argv[1])
    for E in (.1,.2,.4,.8):
        for offers in ((32,8) if E in(.2,.4,.8) else (32,)):
            R=[go(s,E,offers) for s in range(n)]
            print(f'\nE={E}: a fully responsive shop brings {E*100:.0f}% more cash per 1% off; {offers} weeks of past offers')
            for k in R[0]:
                a=np.array([r[k] for r in R]).mean(0); print(f'  {k:15s} shipped {a[0]:5.1f} good {a[1]:5.1f} bad {a[2]:.2f} profit {a[3]:.3f} discount {a[4]:.3f}')
            pr=lambda k:np.array([r[k][3] for r in R]); print('  AI pick beats no discount on profit in %.0f%% of runs'%(100*(pr('model_AIpicks')>pr('model')).mean()))
