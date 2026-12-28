// The match. Every kite hangs on its own line in real 3D, from the hand that holds it; the wind blows away from us (towards -z).
// What touches is judged as you see it: two lines that cross in your view, at about the same distance, are in a pecha.
const G={on:0,fl:[],loot:[],pe:[],t:0,ev:()=>{}};
// each roof has its own wind
const WIND=[5,4,4.6,6.6,5.6,4.2,3.8,5,6,7,4.8,4.2],PZ=0,UP=Math.PI/2,NS=14;
// how a kite flies, in metres, seconds and radians. Pull (fly or khainch) and it runs where its nose points, as long as the wind can carry it there:
// full strength in the middle of the wind, nothing at its edge. Ease off and it rights itself and sinks to a hover; on slack line it falls away
const AIR={fly:15.5,pull:14.8,idle:5.03,wind:7.45,g:1.33,slack:2.2,c0:.075,c1:.453,out:10.5,in:5.4,hold:.114,free:.85};
// a kite's own hand, from its speed, turn and steadiness
const hand=k=>{if(!k.hand){const l=clamp(k.lf,3,9);k.hand={m:.92+.016*Math.min(10,k.sp),turn:2.9+.42*Math.min(9.5,k.tn),right:.9+.085*l,settle:.03+.032*Math.max(0,l-4),free:1.22-.05*l,sway:.55-.03*l}}return k.hand};
const wrapA=d=>Math.atan2(Math.sin(d),Math.cos(d)),lag=(dt,s)=>1-Math.exp(-dt/s),_sk={},_at=new THREE.Vector3(),_aq=new THREE.Vector3();
// far kites are drawn a little larger than life, so that you can tell them apart
let KZ=1;const kz=()=>KZ=Math.min(innerWidth,innerHeight)<520?1.28:1;kz();addEventListener('resize',kz);const kSize=d=>.56*KZ*Math.pow(Math.max(6,d),.56);
class Flier{
 constructor(o){Object.assign(this,{cuts:0,home:0,lost:0,pts:0,streak:0,best:0,wear:0,ls:0,rs:0,imm:2.5,out:0,inp:{},flyT:0,ph:rnd(9),jh:0,jt:9,js:1,spin:1,w:0,lv:0,sag:.4,bow:0,x:0,y:0,D:20,vs:0,vu:0,wo:0,wa:0,L:15,az:0,alt:.6,ai:{t:0,m:'roam'}},o);
  this.hm=this.hm??(this.hu||this.net?1:0);this.h=new THREE.Vector3(this.pos[0]+.16,this.pos[1]+1.98,this.pos[2]-.42);this.P=new THREE.Vector3();this.N=new THREE.Vector3(0,1,0);this.bd=new THREE.Vector3();this.bs=.5;this.C=Array.from({length:NS+1},()=>({x:0,y:0,d:0,z:0}));
  // rivals stand all round; each has the open sky in front of our roof before him
  this.st=STR[o.str||0];this.re=REEL[o.reel||0];this.reach=this.re.m;if(!this.hm){this.wa=Math.atan2(-this.h.x,this.h.z+17);this.far=Math.hypot(this.h.x,this.h.z+17);this.reach=Math.max(this.re.m,this.far+26)}
  this.m=kiteMesh(this.k);this.rb=ribbon(this.col,this.hu?1.25:1);W.dyn.add(this.m,this.rb);this.p=person(this.fit,this);W.dyn.add(this.p);this.spawn(1)}
 spawn(first){this.th=UP;this.w=0;this.wear=0;this.out=0;this.imm=4;this.vs=this.vu=this.lv=0;this.jt=9;this.wo=0;
  if(this.hm){this.L=first?6.5:6;this.alt=.56;this.az=this.wa+rnd(-.03,.03);this.rise=first?19:17}else{this.L=first?this.far*rnd(.34,.6):7;this.alt=first?rnd(.35,.8):.6;this.az=this.wa+(first?rnd(-.5,.5):0);this.rise=first?0:this.far*.4}this.place(0)}
 // ---------- one step of flying
 step(dt,w){if(this.out>0){this.out-=dt;if(this.out<=0){this.spawn();G.ev('respawn',this)}return}
  this.imm=Math.max(0,this.imm-dt);this.fly(dt,w);if(!this.pec)this.wear=Math.max(0,this.wear-dt*(this.hm?.15:.07))}
 fly(dt,w){const i=this.inp;this.rest=i.f||i.k||i.d||i.l||i.r||i.s?0:(this.rest||0)+dt;this.jh=Math.max(0,this.jh-dt*2.2);this.jt+=dt;
  // pressing fly tugs the line at once; let go quickly and it was a tunka
  if(i.f){if(!this.pf){this.flyT=0;this.tug()}this.flyT+=dt}else if(this.pf&&this.flyT<.22)this.tunka();this.pf=i.f;
  this.turn(dt);this.tether(dt,w);const l=this.L;
  this.sag+=(l*(i.k?.010:i.f?.016:i.d?.11:.040)*(1-this.wear*.2)-this.sag)*lag(dt,.22);this.bow+=(clamp(this.vs*l*.0045,-l*.05,l*.05)-this.bow)*lag(dt,.35);this.place(dt);
  this.ls=clamp(this.rs+Math.hypot(this.vs,this.vu)/11*.22+this.jh*1.1,0,2.4);
  // you hear the line: a swish for every pull, the rattle of the reel when it runs out
  if(this.hu===1&&this.rise<=0){this.rl=(this.rl||0)+Math.abs(this.lv)*dt;if(this.rl>(this.lv<0?1.5:.8)){this.rl=0;if(i.k&&this.lv<-1.2)SFX.pull();else if(i.d&&this.lv>2)SFX.reel()}}}
 // the nose: builds up speed, coasts to a stop; left alone it swings back up and sways; on slack line it spins
 turn(dt){const i=this.inp,st=i.s??((i.l?1:0)-(i.r?1:0)),H=hand(this.k),max=H.turn*[.72,1,1.3][this.hu?SAVE.steer:this.steer??1];
  if(st){this.spin=Math.sign(st);const to=st*max*1.15;this.w=clamp(this.w+(to-this.w)*lag(dt,this.w*to<0?.09:.23),-max,max)}
  else if(i.f||i.k)this.w*=Math.exp(-dt/.03);
  else if(i.d){const l=clamp(this.lv/AIR.out/this.re.d,0,1);this.w+=(this.spin*max*1.06*Math.pow(l,1.5)-this.w)*lag(dt,.12)}
  else if(this.hu&&SAVE.spin)this.w+=(this.spin*.8-this.w)*lag(dt,.2);
  else this.w+=((wrapA(UP-this.th)+(this.hu&&!SAVE.sway?0:H.sway*Math.sin(G.t*2.35+this.ph)))*H.right-this.w)*lag(dt,H.settle);
  this.th+=this.w*dt}
 // speeds run along the ball the line allows: thrust along the nose, wind towards the middle of its stream, a little weight
 tether(dt,w){const i=this.inp,pull=i.f||i.k,slack=i.d&&!pull,H=hand(this.k),q=.93+w.s*.0108,L=this.L;this.wo+=(clamp(w.x*.02,-.12,.12)-this.wo)*lag(dt,1.2);
  const da=this.az-this.wa-this.wo,ce=Math.cos(this.alt),se=Math.sin(this.alt),ca=Math.cos(da),sa=Math.sin(da),pw=pull?clamp((ce*ca-AIR.c0)/AIR.c1,0,1):1,T=(i.f?AIR.fly:i.k?AIR.pull:slack?AIR.idle*.3:AIR.idle)*H.m*q*pw,B=AIR.wind*q;
  let a=T*Math.cos(this.th)-B*sa,b=T*Math.sin(this.th)-B*se*ca-AIR.g*ce-(slack?AIR.slack:0);b=Math.max(b,(1.2-1.98-L*se)*1.8);
  const e=lag(dt,pull?AIR.hold:slack?.45:AIR.free*H.free);this.vs+=(a-this.vs)*e;this.vu+=(b-this.vu)*e;
  // the line: dheel lets out, khainch brings in; at the start it runs out by itself, and flying up on a short line lets a little slip
  let r=i.d?AIR.out*this.re.d*(pull?.55:1):i.k?-AIR.in*this.re.k:i.f&&this.alt>.66&&L<28?.16*(28-L):0;if(this.rise>0){if(L<this.rise&&!i.k)r=Math.max(r,4.9);else this.rise=0}if(r<0&&L<6.4||r>0&&L>this.reach-.1)r=0;
  this.lv+=(r-this.lv)*lag(dt,r?.19:.24);this.L=clamp(L+this.lv*dt,Math.min(L,6),this.reach);this.rs=this.rise>0?0:this.lv<0?-this.lv/AIR.in:this.lv/AIR.out*.765;
  this.alt=clamp(this.alt+this.vu*dt/L,-.12,1.5);this.az+=this.vs*dt/(L*Math.max(.12,ce))}
 tug(){this.jt=0;this.js=-this.js;if(this.L>11)this.lv-=2.6}
 tunka(){this.jh=1;this.jt=0;this.vs+=Math.cos(this.th)*4.6;this.vu+=Math.sin(this.th)*4.6;if(this.hu)SFX.tunka()}
 // ---------- where it is: the kite, its nose, and the line as your eye sees it
 place(){const P=this.P,h=this.h,c=Math.cos(this.th),s=Math.sin(this.th),L=this.L,ce=Math.cos(this.alt),se=Math.sin(this.alt),sa=Math.sin(this.az),ca=Math.cos(this.az);
  P.set(h.x+L*ce*sa,h.y+L*se,h.z-L*ce*ca);this.N.set(c*ca-s*se*sa,s*ce,c*sa+s*se*ca);const q=toSky(P,_sk);this.x=q.x;this.y=q.y;this.D=q.d;
  let a=1e9,b=-1e9;for(let i=0;i<=NS;i++){const p=toSky(this.at(i/NS,_at),this.C[i]);if(p.z<.3)continue;if(p.x<a)a=p.x;if(p.x>b)b=p.x}this.x0=a;this.x1=b}
 // the other way round: from a point in the world back to line length and angles
 put(p){const h=this.h,x=p.x-h.x,y=p.y-h.y,z=p.z-h.z;this.L=Math.max(1,Math.hypot(x,y,z));this.alt=Math.asin(clamp(y/this.L,-1,1));const a=Math.atan2(x,-z);this.az+=wrapA(a-this.az)}
 at(s,o){const P=this.P,h=this.h,u=4*s*(1-s),b=u*this.bow,k=s<this.bs?s/this.bs:(1-s)/(1-this.bs);return o.set(h.x+(P.x-h.x)*s-Math.cos(this.az)*b+this.bd.x*k,h.y+(P.y-h.y)*s-u*this.sag+this.bd.y*k,h.z+(P.z-h.z)*s-Math.sin(this.az)*b+this.bd.z*k)}
 draw(t){const v=this.out<=0,i=this.inp,d=clamp(t-(this.lt??t),0,.05);this.lt=t;this.m.visible=this.rb.visible=v;pose(this.p,this,t,d);if(!v)return;
  // caught lines lean on each other; freed ones spring straight again
  if(!this.pec)this.bd.multiplyScalar(Math.exp(-d/.12));
  // a tug shivers through the kite: the nose wags and the wings give
  const j=Math.exp(-this.jt/.42),k=kSize(this.D)*(this.hu?1.18:1),g=1-.07*Math.exp(-this.jt/.16)*Math.min(1,this.jt/.04);
  this.m.scale.set(k*g,k*(2-g),k);placeKite(this.m,this.P,this.N,t,this.ph,0,this.jt<2?.22*j*Math.sin(this.jt*19.3)*this.js:0,this);fade(this.m,this.imm>0&&G.count<=0?.86+.14*Math.sin(t*12):1);setRibbon(this.rb,this)}}
function hitLines(a,b){// where do two lines cross in this view, and are they about equally far away?
 if(a.x1<b.x0||b.x1<a.x0)return null;const A=a.C,B=b.C,tol=a.hu||b.hu||a.net||b.net?.42:.2;
 for(let i=0;i<NS;i++)for(let j=0;j<NS;j++){const p=A[i],q=A[i+1],r=B[j],s=B[j+1];if(p.z<.3||q.z<.3||r.z<.3||s.z<.3)continue;const ax=q.x-p.x,ay=q.y-p.y,bx=s.x-r.x,by=s.y-r.y,D=ax*by-ay*bx;if(Math.abs(D)<1e-6)continue;const u=((r.x-p.x)*by-(r.y-p.y)*bx)/D,v=((r.x-p.x)*ay-(r.y-p.y)*ax)/D;
  if(u>=0&&u<=1&&v>=0&&v<=1){const d=p.d+(q.d-p.d)*u,e=r.d+(s.d-r.d)*v;if(Math.abs(d-e)<tol*Math.min(d,e))return{sa:(i+u)/NS,sb:(j+v)/NS,near:Math.abs(d-e)}}}return null}
function startMatch(c){// c: {mode,scene,bots,diff,end,goal,team,two}
 stopMatch();G.c=c;G.t=0;G.over=0;G.slow=0;G.hkT=-9;G.count=3;G.pe=[];G.drift=4;G.msg='';G.wind={x:2,s:6.5,tx:2,n:12};G.fl=[];G.loot=[];
 if(W.scI!==c.scene||!W.st||W.gfx!==SAVE.gfx){buildScene(c.scene);W.gfx=SAVE.gfx}W.camInit=1;W.dyn.clear();
 const me={hu:1,name:c.two?'P1':L('You','Aap'),k:KITES[SAVE.kite],str:SAVE.str,reel:SAVE.reel,fit:FITS[SAVE.fit],col:c.two?'#ff5a36':STR[SAVE.str].c,tag:'#ff7a4d',pos:[c.two?-1.5:0,0,PZ],team:0};
 if(!c.demo)G.fl.push(new Flier(me));if(c.two)G.fl.push(new Flier({...me,hu:2,name:'P2',k:KITES[(SAVE.kite+4)%KITES.length],col:'#35c9ff',tag:'#35c9ff',pos:[1.5,0,PZ],team:1,fit:FITS[2]}));
 const mk=G.fl[0]?G.fl[0].k:{c:[]},ks=KITES.filter(k=>k.id<MINE&&k.id!==mk.id&&k.c[0]!==mk.c[0]).sort(()=>rnd()-.5);const names=[...BOTN].sort(()=>rnd()-.5);const mates=c.team?c.team-1:0,S=slots();for(let i=0;i<c.bots;i++){const ally=i<mates;const D=clamp(c.diff+(i%3===2?.35:0)-(i%3===1?.3:0),0,2.3);
  G.fl.push(new Flier({name:names[i],k:ks[i],col:c.team?(ally?'#6fe08a':'#ff5f6d'):BOTC[i%9],tag:c.team?(ally?'#6fe08a':'#ff8a94'):BOTC[i%9],pos:S[i%9],fit:FITS[(i+1)%6],team:c.team?(ally?0:1):i+2,sk:D,str:D>1.5?2:0,reel:D>1.5?2:0}))}
 const E={t2:120,t3:180,t5:300,f5:300,f10:480,un:0}[c.end];G.left=E||1e9;G.first=c.end==='f5'?5:c.end==='f10'?10:0;G.on=1;G.pause=0;if(c.demo){G.count=0;G.left=1e9;G.first=0}kTidy()}
function stopMatch(){G.on=0;for(const p of G.pe)W.dyn.remove(p.m);G.pe=[];G.loot.forEach(l=>W.dyn.remove(l.m,l.rb));G.loot=[];G.fl=[]}
const foe=(a,b)=>a.team!==b.team;
// a cut kite falls away with the wind, its line trailing
function dropKite(k,P,col,from){const m=kiteMesh(k),rb=ribbon(col,.9);W.dyn.add(m,rb);const o={k,t:0,r:rnd(6),m,rb,from,ph:rnd(9),P:P.clone(),V:new THREE.Vector3(from?(from.vs||0)*.35:0,1.2,-1),N:new THREE.Vector3(0,1,0),x:0,y:0,D:20,z:1};G.loot.push(o);return o}
function rmLoot(l){W.dyn.remove(l.m,l.rb);l.m.material.dispose();l.rb.geometry.dispose();G.loot.splice(G.loot.indexOf(l),1)}
function cutLine(w,l,p){// w cuts l
 w.cuts++;w.streak++;w.best=Math.max(w.best,w.streak);const bonus=w.streak>=3?w.streak-2:0;w.pts+=3+bonus;l.lost++;l.pts--;l.streak=0;dropKite(l.k,l.P,l.col,l);
 burst(p.X,['#fff',w.tag,'#ffd23c',l.tag],w.hu||l.hu?46:18,5);if(l.boss)w.bc=(w.bc||0)+1;l.out=l.hu||l.net||l.boss?1.7:rnd(4,7);w.wear*=.45;w.imm=Math.max(w.imm,.8);if(w.hu||l.hu)W.shk=.4;if(w.hu===1&&!G.c.net&&!G.c.two)G.slow=.75;if(w.hu)W.cheer=2.4;G.ev('cut',{w,l,bonus,p})}
function ring(){const m=new THREE.Mesh(geo('ring',()=>new THREE.RingGeometry(.030,.0385,36)),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthTest:false,fog:false}));m.renderOrder=9;W.dyn.add(m);return m}
// the ring stays the same size on the screen; the two lines are drawn to one point
function drawRing(p,me){const d=toSky(p.X,_sk).d;p.x=_sk.x;p.y=_sk.y;p.m.position.copy(p.X);p.m.lookAt(EYE.x,EYE.y,EYE.z);p.m.material.color.set(me?((me===p.a?1:-1)*p.ga>=0?'#3dff8b':'#ff3b4e'):'#ffffff');p.m.scale.setScalar(d*(me?1:.62)*(1+Math.sin(G.t*13)*.12));p.m.material.opacity=me?1:.4}
function meet(p,dt){for(const[f,s]of[[p.a,p.sa],[p.b,p.sb]]){f.bs=clamp(s,.06,.97);const k=f.at(f.bs,_at),e=lag(dt,.10);f.bd.x+=(p.X.x-k.x)*e;f.bd.y+=(p.X.y-k.y)*e;f.bd.z+=(p.X.z-k.z)*e}}
function stepPecha(dt){const F=G.fl;
 for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const a=F[i],b=F[j];if(!foe(a,b)||a.out>0||b.out>0)continue;let p=G.pe.find(q=>q.a===a&&q.b===b);if(!p&&(a.imm>0||b.imm>0))continue;const h=hitLines(a,b);
  if(h&&!p){if(G.pe.filter(q=>q.a===a||q.b===a).length>1||G.pe.filter(q=>q.a===b||q.b===b).length>1)continue;p={a,b,t:0,miss:0,wa:0,wb:0,ga:0,top:a.P.y>b.P.y?a:b,X:new THREE.Vector3(),m:ring()};G.pe.push(p);if(a.hu||b.hu){SFX.hook();G.ev('hook',p)}}
  if(p){if(h){p.sa=h.sa;p.sb=h.sb;a.at(h.sa,_at);b.at(h.sb,_aq);_at.lerp(_aq,.5);p.t>0?p.X.lerp(_at,lag(dt,.06)):p.X.copy(_at);p.miss=0}else p.miss+=dt}}
 for(const f of F)f.pec=null;
 for(const p of[...G.pe]){const{a,b}=p;p.t+=dt;const end=()=>{W.dyn.remove(p.m);G.pe.splice(G.pe.indexOf(p),1)};
  if(a.out>0||b.out>0||p.miss>.22){end();continue}
  const pow=f=>{const top=p.top===f,s=f.ls*((f.inp.d&&top)||(f.inp.k&&!top)?1.55:1);return s*f.st.cut},pa=pow(a),pb=pow(b);
  // the faster line saws; a still line takes nearly all the wear
  const q=dt*(a.hm||b.hm?.185:.29),da=q*(pb*(1.25-.75*pa/(pa+pb+.15))+.05)/a.st.st,db=q*(pa*(1.25-.75*pb/(pa+pb+.15))+.05)/b.st.st;a.wear+=da;b.wear+=db;p.wa+=da;p.wb+=db;p.ga=db-da;
  a.pec=a.pec||p;b.pec=b.pec||p;meet(p,dt);if(rnd()<dt*22*(pa+pb))burst(p.X,['#fff','#ffe9a8','#ffb400'],1,2.4);drawRing(p,a.hu?a:b.hu?b:null);
  if(p.t>9&&a.wear<1&&b.wear<1){if(a.wear>b.wear)a.wear=1;else b.wear=1}
  if(a.wear>=1||b.wear>=1){const l=a.wear>=b.wear?a:b,w=l===a?b:a;end();cutLine(w,l,p)}}}
function stepLoot(dt){const w=G.wind;for(const l of[...G.loot]){l.t+=dt;const P=l.P,V=l.V;
  if(l.by){const f=l.by;if(f.out>0){l.by=null;l.t=1;continue}l.s-=dt*(.13+(f.inp.k?.42:0)+(f.hu?.03:0));f.at(Math.max(0,l.s),_at);_at.y-=.55*kSize(l.D)*.5;P.lerp(_at,lag(dt,.08));toSky(P,l);if(l.s<=.07){f.home++;f.pts+=2;G.ev('home',{f,k:l.k});rmLoot(l)}continue}
  const e=lag(dt,.6);V.x+=(w.x*.35+Math.sin(l.t*1.7+l.ph)*1.5-V.x)*e;V.y+=(-1.75+Math.sin(l.t*2.6+l.ph)*.7-V.y)*e;V.z+=(-w.s*.16+Math.cos(l.t*1.3+l.ph)*.7-V.z)*e;if(!l.kd&&l.t>1&&P.y<3)l.kd=1;P.addScaledVector(V,dt);l.r+=dt*(1.6+Math.sin(l.t*2)*1.6);toSky(P,l);
  if(l.t>.7&&l.z>.3)for(const f of G.fl){if(f.out>0||(f===l.from&&l.t<2))continue;let best=99,bs=0;for(let i=3;i<=NS;i++){const p=f.C[i];if(p.z<.3||Math.abs(p.d-l.d)>.5*Math.min(p.d,l.d))continue;const d=Math.hypot(p.x-l.x,p.y-l.y);if(d<best){best=d;bs=i/NS}}if(best<(f.hu||f.net?3.5+(f.lr||0):1.5)){l.by=f;l.s=bs;G.ev('wrap',{f,l});break}}
  if(P.y<-1.5||l.t>38){if(P.y<-1.5)G.ev('kids',l);rmLoot(l)}}}
// ---------- the rivals: they fly with the same nose, the same line and the same wind as you
function brain(f,dt){const i=f.inp,A=f.ai,sk=f.sk;if(f.out>0){f.inp={};A.m='roam';A.t=0;return}A.t-=dt;i.l=i.r=false;
 // steer until my line runs through X and my kite hangs ext metres behind it
 const go=(X,ext)=>{const x=X.x-f.h.x,y=X.y-f.h.y,z=X.z-f.h.z,d=Math.hypot(x,y,z)||1,ce=Math.cos(f.alt),de=Math.asin(clamp(y/d,-1,1))-f.alt+.02,da=wrapA(Math.atan2(x,-z)-f.az)*Math.max(.25,ce),r=Math.hypot(da,de),n=wrapA(Math.atan2(de,da)-f.th),L=d+ext;i.s=Math.abs(n)<.05?0:clamp(n*1.7,-1,1);i.f=r>.035&&Math.abs(n)<1.05;if(r<.035)i.s=0;i.d=!f.pec&&f.L<Math.min(L,f.reach)-1.5;i.k=!i.d&&!f.pec&&f.L>L+3&&f.L>9;if(i.k)i.f=false;return r*f.L};
 const spot=(a,e,r)=>{const c=Math.cos(e);return new THREE.Vector3(f.h.x+r*c*Math.sin(f.wa+a),f.h.y+r*Math.sin(e),f.h.z-r*c*Math.cos(f.wa+a))};
 // can the wind carry my line there?
 const can=X=>{const x=X.x-f.h.x,y=X.y-f.h.y,z=X.z-f.h.z,d=Math.hypot(x,y,z);return d+5<f.reach&&(x*Math.sin(f.wa)-z*Math.cos(f.wa))/d>.42},p=f.pec;
 if(p){const top=p.top===f,o=p.a===f?p.b:p.a;if(A.p!==p){A.p=p;A.re=rnd(.25,.9)-sk*.2;A.good=rnd()<.42+sk*.26;A.du=0}A.re-=dt;i.s=0;i.f=i.k=i.d=false;if(A.re>0)return;A.du-=dt;if(A.du<=0){A.on=rnd()<.5+sk*.22;A.du=rnd(.25,.6)}
  let pull=A.good?!top:top;if(pull&&f.L<10)pull=false;if(!pull&&f.L>f.reach-4)pull=true;if(A.on)i[pull?'k':'d']=true;if(sk>.9&&rnd()<dt*.7*sk&&f.jh<=0)f.tunka();
  if(f.wear>o.wear+.4&&rnd()<dt*sk*.5){A.m='flee';A.t=1.6;A.X=spot(-Math.sign(f.az-f.wa||1)*.7,.8,f.L)}if(A.m==='flee'&&A.t>0)go(A.X,0);return}
 i.k=i.d=false;
 // the rival of the lesson waits aside, then hangs his line in front of yours
 if(f.tame){const me=G.fl[0];if(tut&&tut.i>3&&me.out<=0){me.at(.74,_aq);go(_aq,5)}else go(spot(-.15,.5,f.far*.55),0);return}
 if(A.t<=0){A.t=rnd(2.6,5)-sk*.5;const E=G.fl.filter(o=>foe(o,f)&&o.out<=0&&o.imm<=0&&can(o.at(.72,_aq))),lo=G.loot.find(l=>!l.by&&l.t>1&&l.P.y>7&&can(l.P)&&l.P.distanceTo(f.P)<24);
  if(lo&&rnd()<.35){A.m='loot';A.l=lo}else if(E.length&&f.imm<=0&&rnd()<.36+sk*.12){E.sort((a,b)=>a.P.distanceTo(f.P)-b.P.distanceTo(f.P));let e=E[rnd()<.6?0:rnd(E.length)|0];if(e.hu&&!G.c.goal&&G.c.mode!=='duel'&&rnd()<(e.rest>5?[.85,.6,.3]:[.15,.1,0])[Math.min(2,G.c.diff)]||e.hu&&G.fl.filter(o=>o!==f&&o.ai.e===e&&o.ai.m==='hunt').length>=(G.c.diff>1?2:1))e=E.find(o=>!o.hu)||e;A.m='hunt';A.e=e;A.s=rnd(.5,.86);A.o=rnd(3,8);if(e.hu)A.t+=1.8}
  else{A.m='roam';A.X=spot(rnd(-.95,.95),rnd(.3,1.02),f.far*rnd(.4,.86))}}
 if(A.m==='hunt'){if(A.e.out>0)A.t=0;else go(A.e.at(A.s,_aq),A.o)}
 else if(A.m==='loot'){if(!G.loot.includes(A.l)||A.l.by)A.t=0;else{_aq.copy(A.l.P);_aq.y+=1.2;go(_aq,1.5)}}
 else if(A.X&&go(A.X,0)<1.6){i.f=false;i.s=0}}
function rankList(){return[...G.fl].sort((a,b)=>b.pts-a.pts||b.cuts-a.cuts)}
const teamCuts=t=>G.fl.filter(f=>f.team===t).reduce((s,f)=>s+f.cuts,0);
function checkEnd(){const c=G.c,me=G.fl[0];if(G.over||c.demo)return;let done=G.left<=0;if(G.first&&(c.team?Math.max(teamCuts(0),teamCuts(1)):Math.max(...G.fl.map(f=>f.cuts)))>=G.first)done=1;if(c.goal){const{g,q}=c.goal;if((g==='c'&&me.cuts>=q)||(g==='h'&&me.home>=q)||(g==='s'&&me.best>=q)||(g==='b'&&me.bc>=q)){G.goalOk=1;done=1}}if(done){G.over=1.6}}
function stepGame(dt){if(!G.on||G.pause)return;if(G.slow>0){G.slow-=dt;dt*=G.slow>.2?.28:1-.72*Math.max(0,G.slow)/.2}if(G.count>0){const a=Math.ceil(G.count);G.count-=dt;if(Math.ceil(G.count)!==a)G.ev('count',Math.ceil(G.count));for(const f of G.fl)f.imm=3}
 G.t+=dt;if(G.over){G.over-=dt;if(G.over<=0){G.on=0;G.ev('end');return}}else if(G.count<=0)G.left-=dt;
 const w=G.wind;w.n-=dt;if(w.n<=0){w.n=rnd(12,24);w.tx=rnd(-1.4,1.4)*WIND[G.c.scene];G.ev('wind',w)}w.x+=(w.tx-w.x)*dt*.5;w.s=WIND[G.c.scene]+Math.abs(w.x)*.5+Math.sin(G.t*.5)*.5;
 for(const f of G.fl){if(!f.hu||f.auto)brain(f,dt);f.step(dt,w)}if(G.count<=0&&!G.over){stepPecha(dt)}stepLoot(dt);
 if(G.c.fest&&(G.drift-=dt)<0){G.drift=rnd(5,9);dropKite(KITES[rnd(MINE)|0],new THREE.Vector3(rnd(-15,15),rnd(27,33),rnd(-19,-9)),'#ffffff',null)}checkEnd()}
const _up=new THREE.Vector3();
function drawGame(t){for(const f of G.fl)f.draw(t);for(const l of G.loot){const b=l.by,s=b?.6+.4*clamp(l.s,0,1):1;if(b)l.N.set(Math.sin(t*3+l.ph)*.5,1,0);else{const c=Math.cos(CAM.a),q=Math.sin(CAM.a);l.N.set(Math.cos(l.r)*c,Math.sin(l.r),Math.cos(l.r)*q)}l.m.scale.setScalar(kSize(l.d||l.D)*s);placeKite(l.m,l.P,l.N,t*(b?1:1.6),l.ph,b?.15:.8);
 l.rb.visible=!b;if(!b)setRibbon(l.rb,{at:(u,o)=>o.set(l.P.x-l.V.x*u*.9+Math.sin(u*7+t*4)*u*.55,l.P.y-u*4.4+u*u*.9,l.P.z-l.V.z*u*1.2+Math.cos(u*5+t*3)*u*.4)})}}
