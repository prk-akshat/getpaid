# GetPaid business model, five years. Rupees in crore unless said otherwise. Every input is an assumption or a public figure named on the slide.
FIRMS=13e5; GOODS=4.5e5
FEE_FIRM=19900       # 80 shops x 48,000 x 12 x 40% credit x 18% late x 30% by link x 2%, rounded
LEND_FIRM=92000      # 0.5% of all credit bills in a year (1.84 crore); times the share a lender pays
PAYCOST=.65          # Razorpay's costs, FY26, all products
plan={1:(2000,0,3.0),2:(12000,.05,7.5),3:(40000,.10,15),4:(80000,.15,22),5:(130000,.20,30)}
def year(n,prev,fin,team,feex=1.0,linkx=1.0):
    f=n*FEE_FIRM*feex*linkx/1e7; l=n*LEND_FIRM*fin/1e7
    cost=dict(pay=f*PAYCOST,lend=l*.20,ai=n*1200/1e7,setup=max(0,n-prev)*5000/1e7,team=team)
    return f,l,f+l,cost,f+l-sum(cost.values())
def run(scale=1,lend=1,feex=1,linkx=1):
    prev=0; out=[]
    for y,(n,fin,team) in plan.items():
        n2=n*scale; out.append((y,n2)+year(n2,prev,fin*lend,team,feex,linkx)); prev=n2
    return out
if __name__=='__main__':
    cum=0
    for y,n,f,l,r,c,p in run():
        cum+=p; print(y,int(n),'fees %.2f lenders %.2f revenue %.2f'%(f,l,r),{k:round(v,2) for k,v in c.items()},'profit %.2f margin %.0f%% cumulative %.1f'%(p,100*p/r,cum))
    print('market fees %.0f lenders %.0f | goods %.0f %.0f'%(FIRMS*FEE_FIRM/1e7,FIRMS*LEND_FIRM*.2/1e7,GOODS*FEE_FIRM/1e7,GOODS*LEND_FIRM*.2/1e7))
    for nme,k in [('1% fee',dict(feex=.5)),('10% by link',dict(linkx=1/3)),('half the firms',dict(scale=.5)),('no lenders',dict(lend=0)),('1% fee, no lenders',dict(feex=.5,lend=0))]: print(nme,'%.1f'%run(**k)[-1][-1], [round(z[-1],1) for z in run(**k)])
