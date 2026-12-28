import sys; sys.path.insert(0,'/home/claude/asli/gen')
from geo import *
WALLC=[(.95,.87,.70),(.93,.90,.83),(.60,.80,.76),(.93,.72,.62),(.66,.79,.90),(.92,.76,.48),(.75,.84,.62),(.86,.58,.44),(.97,.95,.90),(.88,.82,.74)]
WOODC=[(.62,.42,.28),(.42,.62,.55),(.36,.52,.68),(.55,.70,.44),(.75,.60,.45),(.50,.34,.24)]
TANKC=[(.07,.23,.56),(.05,.05,.06),(.82,.82,.80),(.07,.23,.56),(.10,.36,.24)]
CLOTH=[(.85,.12,.16),(.93,.72,.10),(.10,.45,.62),(.90,.90,.88),(.62,.16,.50),(.12,.52,.30),(.95,.48,.12),(.25,.28,.55),(.92,.55,.68)]
def tank(mb,x,y,z,R,s=1.,c=None):
    c=c or R.choice(TANKC); r=.62*s; h=1.35*s; mb.box(x-.62*s,y-.62*s,z,x+.62*s,y+.62*s,z+.42,BR,(1,1,1),'b'); z+=.42
    p=[(0,0),(r,0)]; 
    for i in range(6): a=h*i/6; p+=[(r,a+.02),(r*1.035,a+h/12),(r,a+h/6-.02)]
    p+=[(r*.96,h),(r*.62,h+.2*s),(r*.34,h+.26*s),(r*.34,h+.34*s),(0,h+.34*s)]; mb.lathe(x,y,z,p,18,PN,c)
def dish(mb,x,y,z,R):
    c=(.62,.62,.60); mb.rod((x,y,z),(x,y,z+.7),.035,ME,(.7,.7,.7),5); pr=[(0,0)]+[(.12*i,.32*(.12*i)**2/.36) for i in range(1,6)]; t=(math.radians(-38),R.uniform(-.6,.6)); mb.lathe(x,y,z+.78,pr,18,PN,c,0,t); mb.lathe(x,y,z+.785,[(r,q+.012) for r,q in reversed(pr)],18,PN,tuple(q*.9 for q in c),0,t)
def pot(mb,x,y,z,R,s=1.,plant=1,sw=None):
    sw=sw or mb
    mb.lathe(x,y,z,[(.0,0),(.13*s,0),(.19*s,.26*s),(.22*s,.27*s),(.22*s,.32*s),(.18*s,.32*s),(.17*s,.27*s),(0,.27*s)],12,CO,(.98,.50,.32))
    if plant:
        for i in range(int(46*plant)):
            a=R.uniform(0,6.28); e=R.uniform(.25,1.4); l=R.uniform(.22,.55)*s; b=(x+math.cos(a)*.08*s,y+math.sin(a)*.08*s,z+.27*s+R.uniform(0,.22)*s); d=np.array((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e))); t=np.array(b)+d*l; w=np.cross(d,(0,0,1)); w/=np.linalg.norm(w); w*=.045*s; m=(np.array(b)+t)/2+np.array((0,0,.05*s)); g=R.uniform(.6,1.25); c=(.10*g,.24*g,.06*g); sw.poly((b,m-w,t,m+w),PN,((0,0),(0,1),(1,1),(1,0)),c); sw.poly((b,m+w,t,m-w),PN,((0,0),(0,1),(1,1),(1,0)),c)
def cloth(mb,x0,y0,x1,y1,z,R,sw=None):   # washing line with clothes
    sw=sw or mb
    L=math.hypot(x1-x0,y1-y0); dx,dy=(x1-x0)/L,(y1-y0)/L
    for x,y in ((x0,y0),(x1,y1)): mb.rod((x,y,z),(x,y,z+2.0),.03,ME,(.55,.45,.38),5)
    S=lambda u:z+1.95-.30*(1-(2*u/L-1)**2); n=10
    for i in range(n): a,b=L*i/n,L*(i+1)/n; mb.rod((x0+dx*a,y0+dy*a,S(a)),(x0+dx*b,y0+dy*b,S(b)),.008,PN,(.7,.7,.66),3)
    u=.25
    while u<L-.6:
        cw=R.uniform(.5,1.3); 
        if u+cw>L-.1: break
        h=R.uniform(.7,1.35); c=R.choice(CLOTH); k=5; q=4
        for j in range(q):
            for i in range(k):
                def V(i,j): a=u+cw*i/k; f=.05*math.sin(i*2.1+u*3)*(j/q)+.03*math.sin(j*1.7+i); return (x0+dx*a-dy*f,y0+dy*a+dx*f,S(a)-h*j/q)
                a,b,cc,d=V(i,j+1),V(i+1,j+1),V(i+1,j),V(i,j); g=1-.14*(i%2); col=tuple(v*g for v in c); uv=((0,0),(1,0),(1,1),(0,1)); sw.poly((a,b,cc,d),PN,uv,col); sw.poly((b,a,d,cc),PN,uv,col)
        u+=cw+R.uniform(.08,.4)
def cot(mb,x,y,z,a,R):   # charpai
    ca,sa=math.cos(a),math.sin(a); T=lambda u,v,h:(x+ca*u-sa*v,y+sa*u+ca*v,z+h); W,L,H=.5,.95,.46; wc=(.75,.50,.32)
    for u in (-W,W):
        for v in (-L,L): mb.rod(T(u,v,0),T(u,v,H+.12),.04,WO,wc,6)
    for u in (-W,W): mb.rod(T(u,-L,H),T(u,L,H),.032,WO,wc,6)
    for v in (-L,L): mb.rod(T(-W,v,H),T(W,v,H),.032,WO,wc,6)
    n=11
    for i in range(n):
        v0=-L+2*L*i/n; v1=v0+2*L/n*.82; c=(.80,.70,.50) if i%2 else (.72,.60,.42); mb.poly((T(-W,v0,H-.02),T(W,v0,H-.02),T(W,v1,H-.02),T(-W,v1,H-.02)),PN,((0,0),(1,0),(1,.1),(0,.1)),c)
    c=(.72,.10,.16); p=[T(-.34,.52,H),T(.34,.52,H),T(.34,.86,H),T(-.34,.86,H)]; q=[(a[0]*.92+T(0,.69,0)[0]*.08,a[1]*.92+T(0,.69,0)[1]*.08,z+H+.15) for a in p]
    for i in range(4): mb.poly((p[i],p[(i+1)%4],q[(i+1)%4],q[i]),PN,((0,0),(1,0),(1,1),(0,1)),c)
    mb.poly(q,PN,((0,0),(1,0),(1,1),(0,1)),tuple(v*1.1 for v in c))
def mumty(mb,x0,y0,x1,y1,z,c,m,R,h=2.5):
    ops={}
    for i,(a,b) in enumerate((((x0,y0),(x1,y0)),((x1,y0),(x1,y1)),((x1,y1),(x0,y1)),((x0,y1),(x0,y0)))):
        L=math.dist(a,b); o=[(L/2-.45,L/2+.45,0.02,2.02,'door',dict(d=.12,fr=R.choice(WOODC)))] if i==R.choice((0,0,1,3)) and L>1.6 else []; mb.wall(a,b,z,z+h,m,c,o,R)
    mb.box(x0-.18,y0-.18,z+h,x1+.18,y1+.18,z+h+.16,CO,(1,1,1))
def ops_for(L,H,style,R,c,z0):
    st=3.35; o=[]; n=max(1,int(L/R.uniform(2.1,2.9))); bw=L/n; fl=int(H/st); wc=R.choice(WOODC); band=tuple(min(1,v*1.12+.06) for v in c) if style!='A' else (.90,.84,.72); g=R.random()<.6; hood=R.random()<.6; W=R.uniform(1.0,1.3); HH=R.uniform(1.25,1.7); shc=wc if R.random()<.55 else None; cusp=R.random()<.4
    for j in range(fl):
        v=H-(j+1)*st+.95
        if v<0: break
        for i in range(n):
            u=(i+.5)*bw; k=R.random()
            if k<.10: continue
            gl=tuple(x*R.uniform(.7,1.6) for x in (.05,.06,.07)); cur=R.choice(CLOTH) if R.random()<.35 else None
            if style=='A': w=.98; o.append((u-w/2,u+w/2,v-.35,v+1.75,'win',dict(d=.26,fr=wc,arch=.5,cusp=cusp,band=band,sill=band,sh=wc if R.random()<.5 else None,sa=R.uniform(.1,.9),gl=gl,cur=cur)))
            else: o.append((u-W/2,u+W/2,v,v+HH,'win',dict(d=.2,fr=wc if style=='B' else (.55,.55,.52),band=band if style=='B' and not g else None,sill=band,grill=(.10,.10,.10) if g else None,hood=(1,1,1) if hood else None,hd=R.uniform(.35,.6),sh=shc if R.random()<.5 else None,sa=R.uniform(.1,1.),gl=gl,cur=cur)))
    return o
def building(mb,hid,x0,y0,x1,y1,z0,top,R,style=None,c=None,roof=True,clear=False,far=False,allv=False):
    style=style or R.choice('ABBBC'); c=c or R.choice(WALLC); m=BR if style=='A' else PL if style=='B' else BR; col=(1,1,1) if m==BR else c; g=R.uniform(.82,1.08); col=tuple(v*g for v in col); H=top-z0
    cx,cy=(x0+x1)/2,(y0+y1)/2; P=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]; ph=R.uniform(.55,.95) if not clear else .42
    for i in range(4):
        a,b=P[i],P[(i+1)%4]; dx,dy=b[0]-a[0],b[1]-a[1]; nx,ny=dy,-dx; mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2; vis=allv or (nx*-mx+ny*-my)>0; L=math.dist(a,b)
        if not vis: hid.quad((*a,z0),(*b,z0),(*b,top),(*a,top),PL); continue
        side=style=='B' and R.random()<.4; mm,cc=(BR,(.98,.95,.92)) if side else (m,col); zb=max(z0,top-10.2); 
        if zb>z0: mb.quad((*a,z0),(*b,z0),(*b,zb),(*a,zb),mm,cc)
        o=ops_for(L,top-zb,style if not side else 'C',R,c,zb) if not (side and R.random()<.5) else []
        mb.wall(a,b,zb,top,mm,cc,o,R); PP=lambda u,v,d=0,a=a,dx=dx/L,dy=dy/L,zb=zb:(a[0]+dx*u+dy*d,a[1]+dy*u-dx*d,zb+v)
        if side or style=='C':
            for v in (top-zb-.12,top-zb-3.45,top-zb-6.8):
                if v>0: mb.pbox(PP,0,L,v-.16,v+.14,0,.03,CO,(1,1,1))
            for u in (.14,L-.14): mb.pbox(PP,u-.15,u+.15,0,top-zb,0,.028,CO,(.96,.96,.96))
        else:
            bc=tuple(min(1,v*1.1+.05) for v in c) if style=='B' else (.86,.80,.68)
            for v,d,h in ((top-zb-.06,.14,.18),(top-zb-3.4,.09,.12),(top-zb-6.75,.09,.12)):
                if v>0: mb.pbox(PP,-.02,L+.02,v-h/2,v+h/2,0,d,PL,bc)
        if R.random()<.55: u=R.uniform(.4,L-.4); q=PP(u,0,.09); mb.rod(q,(q[0],q[1],top-.1),.05,PN,R.choice([(.35,.33,.30),(.75,.73,.68),(.45,.30,.2)]),6)
        if R.random()<.35 and L>4: u=R.uniform(1,L-2); v=top-zb-R.choice((2.6,6.0)); v>0 and mb.pbox(PP,u,u+.85,v,v+.6,.05,.42,ME,(.95,.95,.92))
    if not roof: mb.poly([(p[0],p[1],top) for p in P],CO,P,(1,1,1)); return
    fm=R.choice((CO,CO,TI,BR)); mb.poly([(p[0],p[1],top) for p in P],fm,P,(1,1,1) if fm!=CO else (R.uniform(.85,1.1),)*3); t=.22; pm,pc=(m,col) if R.random()<.7 else (BR,(1,1,1)); cap=(.95,.92,.86)
    if ph>.6 or clear: 
        for a in ((x0,y0,x1,y0+t),(x0,y1-t,x1,y1),(x0,y0+t,x0+t,y1-t),(x1-t,y0+t,x1,y1-t)): mb.box(a[0],a[1],top,a[2],a[3],top+ph,pm,pc,'b'); mb.box(a[0]-.04,a[1]-.04,top+ph,a[2]+.04,a[3]+.04,top+ph+.07,CO,cap)
    if R.random()<.5:
        for p,q in ((x0+.15,y0+.15),(x1-.15,y0+.15),(x1-.15,y1-.15),(x0+.15,y1-.15)):
            mb.box(p-.14,q-.14,top,p+.14,q+.14,top+ph+.35,CO,(1,1,1),'b')
            for a,b in ((-.08,-.08),(.08,-.08),(.08,.08),(-.08,.08)): mb.rod((p+a,q+b,top+ph+.3),(p+a+R.uniform(-.05,.05),q+b+R.uniform(-.05,.05),top+ph+R.uniform(.7,1.2)),.012,PN,(.28,.15,.09),3)
    w,d=x1-x0,y1-y0; s=lambda v,a:a+(.0 if v else 0); back=(cx,cy)/np.hypot(cx,cy); 
    if min(w,d)>5.5 and (not clear or R.random()<.8):   # stair room on the far side
        mw,md=R.uniform(2.1,2.9),R.uniform(2.3,3.1); mx=x0+.4 if back[0]<0 else x1-.4-mw; my=y1-.4-md if back[1]>0 else y0+.4
        mumty(mb,mx,my,mx+mw,my+md,top,c if style=='B' else (1,1,1),PL if style=='B' else BR,R); R.random()<.7 and tank(mb,mx+mw/2,my+md/2,top+2.66,R,R.uniform(.8,1.05))
    if R.random()<.7: tank(mb,x1-1.2 if back[0]<0 else x0+1.2,y1-1.3 if back[1]>0 else y0+1.3,top,R,R.uniform(.75,1.1))
    if R.random()<.5: dish(mb,R.uniform(x0+1,x1-1),R.uniform(y0+1,y1-1),top,R)
    if R.random()<.45 and w>4: yy=cy+back[1]*R.uniform(0,1.5); cloth(mb,x0+.6,yy,x1-.6,yy+R.uniform(-.8,.8),top,R)
    if R.random()<.35: cot(mb,cx+R.uniform(-1,1),cy+R.uniform(-1,1),top,R.uniform(0,3),R)
    for i in range(R.choice((0,0,1,3))): pot(mb,x0+.6+i*.55,y0+.5 if back[1]>0 else y1-.5,top,R,1,.5)
OWN=(-10.5,-10.5,10.5,10.); RIV=[(-50,42,2.2),(56,33,1.9),(-27,60,3.0),(31,62,3.2),(-78,38,1.8),(82,44,2.0),(-108,46,2.2),(112,42,2.0),(176,48,2.6)]   # degrees, distance, roof level
def own(mb,R,sw=None):
    sw=sw or mb
    x0,y0,x1,y1=OWN; mb.poly(((x0,y0,0),(x1,y0,0),(x1,y1,0),(x0,y1,0)),TI,((x0,y0),(x1,y0),(x1,y1),(x0,y1)),(1,1,1)); t=.34; h=.92; cap=(.97,.93,.84)
    for a in ((x0,y1-t,x1,y1),(x0,y0,x1,y0+t),(x0,y0+t,x0+t,y1-t),(x1-t,y0+t,x1,y1-t)):
        mb.box(a[0],a[1],0,a[2],a[3],h,BR,(1,1,1),'b'); mb.box(a[0]-.06,a[1]-.06,h,a[2]+.06,a[3]+.06,h+.09,PL,cap)
    for x,y in [(x,y1-t/2) for x in np.linspace(x0+t/2,x1-t/2,7)]+[(x,y0+t/2) for x in np.linspace(x0+t/2,x1-t/2,7)]+[(q,y) for q in (x0+t/2,x1-t/2) for y in np.linspace(y0,y1,7)[1:-1]]:
        s=.27; mb.box(x-s,y-s,0,x+s,y+s,h+.22,BR,(.96,.94,.92),'b'); mb.box(x-s-.05,y-s-.05,h+.22,x+s+.05,y+s+.05,h+.31,PL,cap); mb.lathe(x,y,h+.31,[(.17,0),(.19,.06),(.10,.12),(.15,.24),(.13,.36),(.05,.44),(.0,.52)],10,PL,cap)
    tank(mb,x1-1.35,y1-1.5,0,R,1.12,(.06,.22,.56)); cot(mb,-5.4,6.6,0,1.42,R); cloth(mb,x0+1,1.2,x0+1.3,7.4,0,R,sw); dish(mb,x1-1.2,3.2,0,R); extras(mb,sw,R)
    for i,x in enumerate((-8.9,-8.1,-2.4,-1.7,2.3,3.0,3.8,6.6)): pot(mb,x,y1-.78,0,R,1.25+.2*math.sin(i*7),1.3,sw)
    for i in range(5): mb.box(x1-1.6-.0*i,-3+i*.0,.0+i*.09,x1-.6,-2.2,.08+i*.09,BR,(1,1,1))
def garland(mb,x0,x1,y,z,sag,R):   # gainday ke phool
    n=int((x1-x0)/.062)
    for i in range(n+1):
        t=i/n; x=x0+(x1-x0)*t; zz=z-sag*4*t*(1-t)+R.uniform(-.006,.006); r=.040*R.uniform(.9,1.15); k=R.uniform(.8,1.15); c=(.98*k,.50*k,.03) if (i//7)%2 else (1.*k,.74*k,.05); p=[(x+r,y,zz),(x,y+r,zz),(x-r,y,zz),(x,y-r,zz)]; u=((0,0),(.1,0),(.05,.1))
        for q in range(4): a,b=p[q],p[(q+1)%4]; mb.poly((a,b,(x,y,zz+r)),PN,u,c); mb.poly((b,a,(x,y,zz-r)),PN,u,tuple(v*.8 for v in c))
def bunting(mb,p0,p1,sag,R,n=26):   # kaghaz ki jhandiyan
    p0,p1=np.array(p0,float),np.array(p1,float); P=lambda t:p0+(p1-p0)*t-np.array((0,0,sag*4*t*(1-t))); d=(p1-p0)/np.linalg.norm(p1-p0)
    for i in range(n): mb.rod(P(i/n),P((i+1)/n),.005,PN,(.8,.8,.75),3)
    for i in range(n):
        t=(i+.5)/n; q=P(t); w=.13; c=[(.85,.08,.14),(.95,.72,.06),(.06,.50,.26),(.90,.20,.52),(.10,.40,.75),(.95,.45,.05)][i%6]; a,b=q-d*w,q+d*w; m=q-np.array((0,0,.30)); mb.poly((b,a,m),PN,((0,0),(1,0),(.5,1)),c); mb.poly((a,b,m),PN,((0,0),(1,0),(.5,1)),c)
def extras(mb,sw,R):
    x0,y0,x1,y1=OWN; X=np.linspace(x0+.17,x1-.17,7)
    for a,b in zip(X[:-1],X[1:]): h=(a+b)/2; garland(mb,a+.30,h,y1-.40,.93,.26,R); garland(mb,h,b-.30,y1-.40,.93,.26,R)
    for x in (x0+.55,x1-.55):
        for y in (y1-.6,0.,y0+1.): mb.rod((x,y,0),(x,y,3.7),.035,WO,(.95,.80,.55),6)
        bunting(sw,(x,y1-.6,3.62),(x,0,3.62),.55,R); bunting(sw,(x,0,3.62),(x,y0+1,3.62),.55,R)
    # stool with a clay water pot, a second cot, rolls of line, a radio
    mb.box(5.6,8.2,0,6.2,8.8,.42,WO,(1,1,1)); mb.lathe(5.9,8.5,.42,[(0,0),(.12,0),(.23,.10),(.27,.22),(.22,.34),(.11,.40),(.13,.45),(0,.44)],16,CO,(1.0,.55,.36)); mb.lathe(5.9,8.5,.87,[(.13,0),(.13,.02),(0,.03)],12,ME,(.9,.9,.9))
    cot(mb,7.6,5.2,0,.2,R); mb.box(-7.4,8.4,0,-6.7,8.8,.36,PN,(.10,.09,.09)); mb.lathe(-7.22,8.39,.18,[(.12,0),(.10,.012),(0,.014)],14,ME,(.8,.8,.8),0,(math.pi/2,0)); mb.lathe(-6.88,8.39,.18,[(.12,0),(.10,.012),(0,.014)],14,ME,(.8,.8,.8),0,(math.pi/2,0))
    for i,(x,y,c) in enumerate(((3.0,7.3,(.85,.85,.82)),(-3.4,7.0,(.78,.12,.14)))):   # plastic chairs
        for u in(-.2,.2):
            for v in(-.2,.2): mb.rod((x+u,y+v,0),(x+u*.9,y+v*.9,.44),.022,PN,c,5)
        mb.box(x-.23,y-.23,.42,x+.23,y+.23,.46,PN,c); mb.box(x-.23,y+.19,.46,x+.23,y+.23,.92,PN,c)
def layout(R,sparse=0,openf=0):
    B=[]; 
    for a,d,z in RIV:
        t=math.radians(a); x,y=math.sin(t)*d,math.cos(t)*d; w=R.uniform(3.9,4.8); e=R.uniform(3.9,4.8); B.append((x-w,y-e,x+w,y+e,z,1))
    o=(OWN[0]-3.2,OWN[1]-3.2,OWN[2]+3.2,OWN[3]+3.2); hit=lambda a,b,g:not(a[2]+g<b[0] or b[2]+g<a[0] or a[3]+g<b[1] or b[3]+g<a[1])
    for g,(gx,n) in enumerate(((9.6,9),(6.2,14),(4.4,20))):
        pts=[(i,j) for i in range(-n,n+1) for j in range(-n,n+1)]; R.shuffle(pts)
        for i,j in pts:
            x=i*gx+R.uniform(-1,1); y=j*gx+R.uniform(-1,1); r=math.hypot(x,y)
            if r>84: continue
            w,e=gx*R.uniform(.40,.52),gx*R.uniform(.40,.52); b=(x-w,y-e,x+w,y+e)
            if hit(b,o,0) or any(hit(b,q,.25 if R.random()<.7 else 1.6) for q in B): continue
            if sparse and R.random()<sparse: continue
            if openf and y>34 and abs(math.atan2(x,y))<.95: continue
            z=R.uniform(-6.5,-1.6) if r<34 else R.uniform(-6,.6) if r<55 else R.uniform(-5,2.2); B.append((*b,z,0))
    return B
def near(seed=5,sparse=0,ground=(.5,.47,.42),openf=0):
    R=random.Random(seed); tw,mb,hid,ow,sw=MB(),MB(),MB(),MB(),MB(); own(ow,random.Random(seed+50),sw); x0,y0,x1,y1=OWN; hid.box(x0,y0,-14,x1,y1,-.05,PL); L=layout(R,sparse,openf)
    for b in L: building(tw if b[5] else mb,hid,b[0],b[1],b[2],b[3],-14,b[4],R,style=('B' if R.random()<.6 else 'A') if b[5] else None,clear=bool(b[5]),far=math.hypot(b[0],b[1])>50)
    mb.quad((-95,-95,-14),(95,-95,-14),(95,95,-14),(-95,95,-14),CO,ground); return dict(tow=tw,mid=mb,hid=hid,own=ow,sway=sw,L=L)
# ---------- further away: whole neighbourhoods from a few house types, big buildings, trees
RED=(.60,.27,.18); MAR=(.95,.93,.88)
def dome(mb,x,y,z,r,h,c=MAR,m=PL,fin=True,seg=28,drum=.5):
    p=[(r*.98,0),(r*.98,r*drum)]; 
    for i in range(1,15): t=i/14; a=t*math.pi*.5; q=r*(1.0+.13*math.sin(min(1,t*1.9)*math.pi))*math.cos(a)**.72; p.append((max(0,q) if i<14 else 0,r*drum+h*t**1.02))
    mb.lathe(x,y,z,p,seg,m,c)
    if fin: mb.lathe(x,y,z+r*drum+h-.05*r,[(.10*r,0),(.05*r,.10*r),(.10*r,.2*r),(.03*r,.3*r),(0,.62*r)],8,ME,(1.,.75,.25))
def minaret(mb,x,y,z,h,r,c=RED,top=MAR,seg=8):
    p=[(r*1.35,0),(r*1.35,h*.03),(r,h*.035),(r*.94,h*.30),(r*1.18,h*.305),(r*1.18,h*.325),(r*.90,h*.33),(r*.84,h*.58),(r*1.08,h*.585),(r*1.08,h*.605),(r*.80,h*.61),(r*.72,h*.80),(r*1.05,h*.81),(r*1.05,h*.835)]; mb.lathe(x,y,z,p,seg,PL,c,math.pi/8)
    for i in range(8): a=math.pi/8+i*math.pi/4; mb.rod((x+r*.72*math.cos(a),y+r*.72*math.sin(a),z+h*.835),(x+r*.72*math.cos(a),y+r*.72*math.sin(a),z+h*.90),r*.09,PL,top,4)
    mb.lathe(x,y,z+h*.90,[(r*.95,0),(r*.95,h*.008)],seg,PL,top,math.pi/8); dome(mb,x,y,z+h*.908,r*.74,r*1.25,top,drum=.12,seg=16)
def arch(mb,x,y,z,w,h,c,frame,dep=.5,dark=(.10,.07,.06)):   # pointed niche on a wall that faces us (-Y)
    n=10; P=[(-w/2,0),(w/2,0)]+[(w/2*math.cos(math.pi*i/n*1.0),h*.62+h*.38*math.sin(math.pi*i/n)**.82) for i in range(n+1)]
    mb.poly([(x+a,y-.06,z+b) for a,b in [(-w*.62,0),(w*.62,0),(w*.62,h*1.12),(-w*.62,h*1.12)]],PL,((0,0),(w,0),(w,h),(0,h)),frame); mb.poly([(x+a,y-.12,z+b) for a,b in P],PL,P,dark)
def badshahi(mb,x,y,z,s=1.,a=0):
    m=MB(); W=84; D=26
    m.box(-W/2,0,0,W/2,D,17,PL,RED,'b'); m.box(-14,-4,0,14,6,25,PL,RED,'b'); m.box(-W/2-.4,-.4,17,W/2+.4,D+.4,18,PL,MAR); m.box(-14.4,-4.4,25,14.4,6.4,26.2,PL,MAR)
    arch(m,0,-4,1,15,20,RED,MAR); 
    for u in(-36.5,-29.5,-22.5,22.5,29.5,36.5): arch(m,u,0,1,4.6,11,RED,MAR)
    for u in np.linspace(-W/2+1.6,W/2-1.6,27): m.box(u-.5,-.2,18,u+.5,.4,19.3,PL,MAR)
    for u,r,h in((0,10.5,17),(-27,7.6,12.5),(27,7.6,12.5)): dome(m,u,14,18 if u else 21,r,h)
    for u in(-W/2,W/2): minaret(m,u,2,0,33,1.9)
    for u in(-84,84):
        for v in(12,-150): minaret(m,u,v,0,58,4.3)
    for (p,q) in(((-84,-150),(84,-150)),((-84,12),(-84,-150)),((84,-150),(84,12))): m.wall(p,q,0,8.5,PL,RED)
    ca,sa=math.cos(a)*s,math.sin(a)*s; mb.V+= [] ; i=len(mb.V); mb.V+=[(x+ca*p[0]-sa*p[1],y+sa*p[0]+ca*p[1],z+p[2]*s) for p in m.V]; mb.F+=[tuple(k+i for k in f) for f in m.F]; mb.U+=m.U; mb.M+=m.M; mb.C+=m.C
def minarpak(mb,x,y,z,h=62):
    c=(.80,.78,.73); mb.lathe(x,y,z,[(30,0),(30,1.2),(24,1.2),(24,2.6),(15,2.6),(15,4)],10,CO,(1.1,1.08,1.0)); 
    for i in range(10): a=2*math.pi*i/10; mb.rod((x+11*math.cos(a),y+11*math.sin(a),z+4),(x+5.6*math.cos(a),y+5.6*math.sin(a),z+15),1.4,PL,c,5)
    mb.lathe(x,y,z+4,[(5.4,0),(4.9,h*.2),(4.2,h*.45),(3.7,h*.7),(3.6,h*.80),(5.6,h*.83),(5.6,h*.86),(3.4,h*.865),(3.2,h*.92),(4.2,h*.93),(4.2,h*.945),(2.7,h*.95)],10,PL,c); dome(mb,x,y,z+4+h*.95,2.6,3.4,(.86,.88,.90),ME)
def masjid(R):
    m=MB(); c=R.choice(((.93,.92,.87),(.75,.85,.76),(.90,.84,.70))); g=R.choice(((.10,.42,.24),(.93,.92,.88),(.93,.92,.88),(.12,.45,.55))); m.box(-7,-6,0,7,6,9,PL,c,'b'); m.box(-7.3,-6.3,9,7.3,6.3,9.6,PL,MAR); dome(m,0,0,9.6,4.2,6.,g)
    for u,v in((-6.6,-5.6),(6.6,-5.6)): minaret(m,u,v,0,R.uniform(22,28),1.15,c,g)
    for u in(-4.4,0,4.4): arch(m,u,-6,1,2.6,5.6,c,MAR)
    return m
def tree(R,h=9.):
    m=MB(); m.rod((0,0,0),(R.uniform(-.4,.4),R.uniform(-.4,.4),h*.55),.22,WO,(.45,.36,.28),6); B=[(R.uniform(-2.2,2.2),R.uniform(-2.2,2.2),h*R.uniform(.5,.95),R.uniform(1.3,2.4)) for _ in range(9)]
    for i in range(1500):
        x,y,z,r=R.choice(B); a=R.uniform(0,6.28); e=math.asin(R.uniform(-1,1)); q=r*R.uniform(.72,1.05); p=np.array((x+q*math.cos(a)*math.cos(e),y+q*math.sin(a)*math.cos(e),z+q*.8*math.sin(e))); u=np.array([R.gauss(0,1) for _ in range(3)]); u/=np.linalg.norm(u); v=np.cross(u,(R.gauss(0,1),R.gauss(0,1),1)); v/=np.linalg.norm(v); s=R.uniform(.14,.26); k=R.uniform(.55,1.3)*(.7+.5*(z+q*math.sin(e))/h); c=(.10*k,.17*k,.045*k); m.poly((p-u*s,p-v*s*.6,p+u*s,p+v*s*.6),PN,((0,0),(1,0),(1,1),(0,1)),c)
    return m
# ---------- hills, peaks, fields, the sea
def fbm(x,y,seed,oc=7,ridge=False):
    r=np.random.default_rng(seed); o=np.zeros_like(x); am=1.; f=1.; tot=0
    for k in range(oc):
        G=r.random((257,257)); px,py=x*f+r.random()*99,y*f+r.random()*99; i,j=np.floor(px).astype(int),np.floor(py).astype(int); u,v=px-i,py-j; u=u*u*(3-2*u); v=v*v*(3-2*v); g=lambda a,b:G[a%256,b%256]; n=(g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
        n=1-abs(2*n-1) if ridge else n; o+=am*(n**1.5 if ridge else n); tot+=am; am*=.5; f*=2.03
    return o/tot
def terrain(mb,kind,seed,r0,r1,h,z0,a0=-180,a1=180,da=.22,nr=46,sc=700.):
    A=np.radians(np.arange(a0,a1+da/2,da)); Rr=r0*(r1/r0)**(np.linspace(0,1,nr)); T,RR=np.meshgrid(A,Rr,indexing='ij'); X,Y=np.sin(T)*RR,np.cos(T)*RR; t=(np.log(RR/r0)/np.log(r1/r0)); env=np.clip(t*1.9,0,1)**1.4; n=fbm(X/sc,Y/sc,seed,8,True); big=fbm(X/sc/2.6,Y/sc/2.6,seed+5,3); H=env*h*(n*.75+.25*big)*(.55+.9*big)
    Z=z0+H; gx=np.gradient(Z,axis=0); gy=np.gradient(Z,axis=1); d=fbm(X/60,Y/60,seed+9,4); st=np.hypot(gx,gy)/(RR*da*.0175); k=(.75+.5*d)[...,None]
    if kind=='green': C=np.array([.085,.115,.045])*k*(1-.0*env[...,None])+np.clip((d-.56)*4,0,1)[...,None]*np.array([.16,.10,.05])
    elif kind=='dry': C=np.array([.42,.33,.235])*k*(.85+.3*n[...,None])
    else: sn=np.clip((H/h-.30+.22*(d-.5)-.10*(st-.8))*7,0,1)[...,None]; C=np.array([.27,.235,.21])*k*(1-sn)+np.array([.93,.95,1.])*sn
    C=np.clip(C,.01,1); W=len(A); i0=len(mb.V); mb.V+=[tuple(p) for p in np.stack([X,Y,Z],-1).reshape(-1,3)]
    for i in range(W-1):
        for j in range(nr-1): a,b,cc,dd=i*nr+j,(i+1)*nr+j,(i+1)*nr+j+1,i*nr+j+1; mb.F.append((i0+a,i0+b,i0+cc,i0+dd)); mb.U+=[(0,0)]*4; mb.M.append(PN); mb.C.append(tuple(C[i,j]))
def faisal(mb,x,y,z):
    c=(.93,.93,.92); h=42; b=31; ap=[(x,y,z+h)]; P=[(-b,-b),(b,-b),(b,b),(-b,b)]
    for i in range(4):
        (ax,ay),(bx,by)=P[i],P[(i+1)%4]; mx,my=(ax+bx)/2,(ay+by)/2; m=(x+mx*.60,y+my*.60,z+h*.30); t=(x+mx*.07,y+my*.07,z+h); A=(x+ax,y+ay,z); B=(x+bx,y+by,z)
        mb.poly((A,m,t),PL,((0,0),(40,0),(20,45)),c); mb.poly((m,B,t),PL,((0,0),(40,0),(20,45)),tuple(v*.93 for v in c)); mb.poly((A,B,m),GL,((0,0),(60,0),(30,12)),(.10,.12,.14))
    for sx in(-1,1):
        for sy in(-1,1): u,v=x+sx*46,y+sy*46; mb.lathe(u,v,z,[(2.2,0),(2.0,60),(3.0,62),(2.9,66),(1.8,67),(0,90)],4,PL,c,math.pi/4)
    mb.box(x-70,y-70,z-3,x+70,y+70,z,PL,(.9,.89,.86))
def rukn(mb,x,y,z):
    b=(.66,.38,.26); mb.lathe(x,y,z,[(17,0),(14.6,15),(15.2,15),(15.2,16),(12.4,16),(11.6,24.5),(12.2,24.5),(12.2,25.6)],8,BR,(1.05,.95,.9),math.pi/8); dome(mb,x,y,z+25.6,10.4,10.5,MAR,drum=.12)
    for i in range(8): a=math.pi/8+i*math.pi/4; mb.lathe(x+16.2*math.cos(a),y+16.2*math.sin(a),z,[(2.0,0),(1.5,17),(1.7,17.2),(1.2,19.5),(0,20.6)],10,PL,b)
    for k,q in((3,.35),(9,.35),(14,.5)): mb.lathe(x,y,z+k,[(17.05-k*.155,0),(17.0-(k+q)*.155,q)],8,PL,(.10,.36,.55),math.pi/8)
def tower(mb,x,y,z,w,d,h,c):
    mb.box(x-w/2,y-d/2,z,x+w/2,y+d/2,z+h,PL,c,'b'); n=int(h/3.6)
    for i in range(n): mb.box(x-w/2-.05,y-d/2-.05,z+i*3.6+1.2,x+w/2+.05,y+d/2+.05,z+i*3.6+2.9,GL,(.10,.15,.19),'tb')
    mb.box(x-w*.2,y-d*.2,z+h,x+w*.2,y+d*.2,z+h+5,PL,c)
def poplar(R,h=15.):
    m=MB(); m.rod((0,0,0),(0,0,h*.8),.16,WO,(.6,.55,.48),5)
    for i in range(1100):
        z=h*R.uniform(.12,1); r=1.15*math.sin(min(1,(1-z/h)*1.7+.12)*1.57)*R.uniform(.5,1.); a=R.uniform(0,6.28); p=np.array((r*math.cos(a),r*math.sin(a),z)); s=R.uniform(.13,.24); k=R.uniform(.6,1.25); c=(.42*k,.34*k,.05*k) if R.random()<.55 else (.20*k,.24*k,.05*k); u=np.array((math.cos(a+1.6),math.sin(a+1.6),R.uniform(-.4,.4)))*s; v=np.array((math.cos(a)*.3,math.sin(a)*.3,.9))*s; m.poly((p-u,p-v,p+u,p+v),PN,((0,0),(1,0),(1,1),(0,1)),c)
    return m
if __name__=='__main__':
    n=near(); print(len(n['L']),'houses; towers',len(n['tow'].F),'middle',len(n['mid'].F),'faces; roof',len(n['own'].F))
