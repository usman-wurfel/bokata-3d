# mesh helpers. Blender space: X right, Y ahead, Z up; the flier stands at 0,0,0
import math, random, numpy as np
MATS=['brick','plaster','concrete','tiles','wood','metal','plain','glass']
BR,PL,CO,TI,WO,ME,PN,GL=range(8); SZ=[2.,3.,3.,5.2,1.4,1.5,1.,1.]
class MB:
    lite=False
    def __init__(s): s.V=[];s.F=[];s.U=[];s.M=[];s.C=[]
    def poly(s,p,m,uv,c=(1,1,1)):
        i=len(s.V); s.V+=[tuple(q) for q in p]; s.F.append(tuple(range(i,i+len(p)))); k=1/SZ[m]; s.U+=[(u*k,v*k) for u,v in uv]; s.M.append(m); s.C.append(c)
    def quad(s,a,b,c,d,m,col=(1,1,1),o=(0,0)):   # a,b along the bottom, c,d on top
        w=math.dist(a,b); h=math.dist(a,d); s.poly((a,b,c,d),m,((o[0],o[1]),(o[0]+w,o[1]),(o[0]+w,o[1]+h),(o[0],o[1]+h)),col)
    def box(s,x0,y0,z0,x1,y1,z1,m,c=(1,1,1),skip=''):
        if 's' not in skip: s.quad((x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1),m,c,(x0,z0))
        if 'e' not in skip: s.quad((x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1),m,c,(y0,z0))
        if 'n' not in skip: s.quad((x1,y1,z0),(x0,y1,z0),(x0,y1,z1),(x1,y1,z1),m,c,(-x1,z0))
        if 'w' not in skip: s.quad((x0,y1,z0),(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),m,c,(-y1,z0))
        if 't' not in skip: s.quad((x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1),m,c,(x0,y0))
        if 'b' not in skip: s.quad((x0,y1,z0),(x1,y1,z0),(x1,y0,z0),(x0,y0,z0),m,c,(x0,y0))
    def lathe(s,cx,cy,cz,prof,n,m,c=(1,1,1),rot=0,tilt=None,cols=None):
        def P(r,z,a):
            x,y,zz=r*math.cos(a),r*math.sin(a),z
            if tilt: t,h=tilt; y,zz=y*math.cos(t)-zz*math.sin(t),y*math.sin(t)+zz*math.cos(t); x,y=x*math.cos(h)-y*math.sin(h),x*math.sin(h)+y*math.cos(h)
            return (cx+x,cy+y,cz+zz)
        L=0
        for j in range(len(prof)-1):
            (r0,z0),(r1,z1)=prof[j],prof[j+1]; dl=math.hypot(r1-r0,z1-z0); rr=max(r0,r1); cc=cols[j] if cols else c
            for i in range(n):
                a,b=rot+2*math.pi*i/n,rot+2*math.pi*(i+1)/n; u0,u1=rr*(a-rot),rr*(b-rot)
                if r1<1e-4: s.poly((P(r0,z0,a),P(r0,z0,b),P(0,z1,a)),m,((u0,L),(u1,L),((u0+u1)/2,L+dl)),cc)
                elif r0<1e-4: s.poly((P(0,z0,a),P(r1,z1,b),P(r1,z1,a)),m,(((u0+u1)/2,L),(u1,L+dl),(u0,L+dl)),cc)
                else: s.poly((P(r0,z0,a),P(r0,z0,b),P(r1,z1,b),P(r1,z1,a)),m,((u0,L),(u1,L),(u1,L+dl),(u0,L+dl)),cc)
            L+=dl
    def rod(s,a,b,r,m,c=(1,1,1),n=4):   # thin bar between two points
        a=np.array(a,float); b=np.array(b,float); d=b-a; L=np.linalg.norm(d); d/=L; u=np.cross(d,(0,0,1)) if abs(d[2])<.95 else np.cross(d,(1,0,0)); u/=np.linalg.norm(u); v=np.cross(u,d)
        for i in range(n):
            p,q=2*math.pi*(i+.5)/n,2*math.pi*(i+1.5)/n; o0=r*(math.cos(p)*u+math.sin(p)*v); o1=r*(math.cos(q)*u+math.sin(q)*v)
            s.poly((a+o1,a+o0,b+o0,b+o1),m,((0,0),(r*1.5,0),(r*1.5,L),(0,L)),c)
    # a wall from p0 to p1 (outside is on the right hand), with openings (u0,u1,v0,v1,kind,opts)
    def wall(s,p0,p1,z0,z1,m,c,ops=(),R=random):
        dx,dy=p1[0]-p0[0],p1[1]-p0[1]; L=math.hypot(dx,dy); dx/=L; dy/=L; nx,ny=dy,-dx; uo=p0[0]*dx+p0[1]*dy
        P=lambda u,v,d=0:(p0[0]+dx*u+nx*d,p0[1]+dy*u+ny*d,z0+v)
        def Q(u0,v0,u1,v1,d,m,c): s.poly((P(u0,v0,d),P(u1,v0,d),P(u1,v1,d),P(u0,v1,d)),m,((u0+uo,v0+z0),(u1+uo,v0+z0),(u1+uo,v1+z0),(u0+uo,v1+z0)),c)
        H=z1-z0; us=sorted({0,L,*[o[0] for o in ops],*[o[1] for o in ops]}); vs=sorted({0,H,*[o[2] for o in ops],*[o[3] for o in ops]})
        for j in range(len(vs)-1):
            v0,v1=vs[j],vs[j+1]; run=None
            for i in range(len(us)-1):
                u0,u1=us[i],us[i+1]; hole=any(o[0]<=u0+1e-6 and o[1]>=u1-1e-6 and o[2]<=v0+1e-6 and o[3]>=v1-1e-6 for o in ops)
                if hole:
                    if run is not None: Q(run,v0,u0,v1,0,m,c); run=None
                elif run is None: run=u0
            if run is not None: Q(run,v0,L,v1,0,m,c)
        for o in ops: s.opening(P,o,m,c,uo,z0,R)
    def pbox(s,P,u0,u1,v0,v1,d0,d1,m,c):   # a box standing out from a wall, d0 inner, d1 outer
        a=[P(u0,v0,d1),P(u1,v0,d1),P(u1,v1,d1),P(u0,v1,d1)]; b=[P(u0,v0,d0),P(u1,v0,d0),P(u1,v1,d0),P(u0,v1,d0)]
        s.quad(*a,m,c,(u0,v0)); s.quad(a[1],b[1],b[2],a[2],m,c); s.quad(b[0],a[0],a[3],b[3],m,c); s.quad(a[3],a[2],b[2],b[3],m,c); s.quad(b[0],b[1],a[1],a[0],m,c)
    def opening(s,P,o,m,c,uo,z0,R):
        u0,u1,v0,v1,k,q=o; w=u1-u0; um=(u0+u1)/2; dep=q.get('d',.2); fr=q.get('fr',(.45,.32,.2)); arch=q.get('arch',0); top=v1-arch
        pts=[(u0,v0),(u1,v0),(u1,top)]
        if arch:
            n=8
            for i in range(1,n):
                t=i/n; a=math.pi*t; x=math.cos(a); y=math.sin(a)
                if q.get('cusp'): y=y**.8*(1+.10*(1-abs(x))); 
                pts.append((um+x*w/2,top+min(arch,y*arch/(1.1 if q.get('cusp') else 1))))
        pts.append((u0,top))
        if arch:   # wall left over around the curve
            cur=pts[2:]
            for a,b in zip(cur[:-1],cur[1:]): s.poly((P(*b),P(*a),P(a[0],v1),P(b[0],v1)),m,((b[0]+uo,b[1]+z0),(a[0]+uo,a[1]+z0),(a[0]+uo,v1+z0),(b[0]+uo,v1+z0)),c)
        rc=q.get('rc',tuple(x*.92 for x in c))
        for a,b in zip(pts,pts[1:]+pts[:1]): s.poly((P(*a),P(*b),P(*b,-dep),P(*a,-dep)),PL if m==BR else m,((0,0),(math.dist(a,b),0),(math.dist(a,b),dep),(0,dep)),rc)
        gl=q.get('gl',(.055,.065,.075)); s.poly([P(*p,-dep) for p in pts],GL if k!='door' else WO,[(p[0],p[1]) for p in pts],gl if k!='door' else fr)
        if s.lite: return
        if q.get('band'):   # plaster edge round the opening
            b=.11; s.pbox(P,u0-b,u0,v0,top,0,.045,PL,q['band']); s.pbox(P,u1,u1+b,v0,top,0,.045,PL,q['band'])
            if not arch: s.pbox(P,u0-b,u1+b,v1,v1+b,0,.05,PL,q['band'])
            else:
                cur=pts[2:]; cx,cy=um,top
                for a,e in zip(cur[:-1],cur[1:]):
                    f=1+b/(w/2); A=(cx+(a[0]-cx)*f,cy+(a[1]-cy)*f+.02); E=(cx+(e[0]-cx)*f,cy+(e[1]-cy)*f+.02); s.poly((P(*e,.045),P(*a,.045),P(*A,.045),P(*E,.045)),PL,((0,0),(.2,0),(.2,.1),(0,.1)),q['band']); s.poly((P(*E,.045),P(*A,.045),P(*A,0),P(*E,0)),PL,((0,0),(.2,0),(.2,.05),(0,.05)),q['band'])
        if k=='win':
            f=.055; D=-dep+.03
            for a,b in ((u0,u0+f),(um-f/2,um+f/2),(u1-f,u1)): s.pbox(P,a,b,v0,top+(arch*.9 if a==um-f/2 else 0),-dep,D,WO,fr)
            for v in (v0,(v0+top)/2,top-f): s.pbox(P,u0,u1,v,v+f,-dep,D,WO,fr)
            if q.get('cur'): s.poly((P(u0+f,v0+f,-dep+.006),P(um-w*.12,v0+f,-dep+.006),P(um-w*.2,top,-dep+.006),P(u0+f,top,-dep+.006)),PN,((0,0),(1,0),(1,1),(0,1)),q['cur'])
            if q.get('grill'):
                n=int(w/.13)
                for i in range(1,n): u=u0+w*i/n; s.poly((P(u-.009,v0,-.03),P(u+.009,v0,-.03),P(u+.009,top,-.03),P(u-.009,top,-.03)),PN,((0,0),(1,0),(1,1),(0,1)),q['grill'])
                for v in (v0+(top-v0)*.33,v0+(top-v0)*.66): s.poly((P(u0,v-.012,-.028),P(u1,v-.012,-.028),P(u1,v+.012,-.028),P(u0,v+.012,-.028)),PN,((0,0),(1,0),(1,1),(0,1)),q['grill'])
            if q.get('sh'):   # shutters standing open against the wall
                for a,sg in ((u0,-1),(u1,1)):
                    ang=q.get('sa',.25); e=w*.48; ex=a+sg*e*math.cos(ang); d=e*math.sin(ang)+.03
                    A,B=(P(ex,v0,d),P(a,v0,.03)) if sg<0 else (P(a,v0,.03),P(ex,v0,d)); C=(B[0],B[1],B[2]+top-v0); DD=(A[0],A[1],A[2]+top-v0)
                    s.quad(A,B,C,DD,WO,q['sh']); s.quad(B,A,DD,C,WO,q['sh'])
        if q.get('sill'): s.pbox(P,u0-.08,u1+.08,v0-.09,v0,0,.10,PL,q['sill'])
        if q.get('hood'): s.pbox(P,u0-.2,u1+.2,v1+.10,v1+.19,0,q.get('hd',.5),CO,q['hood'])
