// The Patang Baaz kite shop: outlines of real Lahori kites, their patterns, the catalogue and the paper itself.
// Runs in the page (painted kites) and in the build (ready-made pictures of all the others).
const FRM=1.3,OY=.585; // picture frame in kite units, and how far down the middle of the kite sits
const INK={r:'#cf1019',m:'#7d1028',k:'#1b191f',w:'#f6f3ea',y:'#f7bd06',l:'#ece02a',o:'#f0600c',p:'#e6177d',q:'#f48db8',v:'#5f1fae',u:'#a98be0',b:'#1748c6',n:'#14265f',s:'#2596e0',t:'#069c9a',g:'#0a8440',h:'#6cbe1c',e:'#0b5237',c:'#efe0b2',z:'#7a4022',x:'#b4bcc8',a:'gold',i:'silver'};
const HEX={gold:'#e3ad22',silver:'#c9d0da'};
// ---------- outlines (nose near y -.5, base near +.45)
const QP=(...a)=>{const p=new Path2D();a.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p},poly=a=>QP(...a);
// mirror the right half of an outline: each step is a line [x,y] or a curve [ax,ay,bx,by,x,y]
function half(t,S,p=new Path2D()){const R=[];let x=0,y=t;p.moveTo(0,t);for(const s of S){s.length<3?p.lineTo(...s):p.bezierCurveTo(...s);R.push([x,y,s]);[x,y]=s.slice(-2)}for(const[a,b,s]of R.reverse())s.length<3?p.lineTo(-a,b):p.bezierCurveTo(-s[2],s[3],-s[0],s[1],-a,b);p.closePath();return p}
// an edge between two points that bulges out by k (minus = pulled in by its thread)
const edge=(ax,ay,bx,by,k)=>{const dx=bx-ax,dy=by-ay,q=Math.hypot(dx,dy),X=(ax+bx)/2+dy/q*k*2,Y=(ay+by)/2-dx/q*k*2;return[ax+(X-ax)*2/3,ay+(Y-ay)*2/3,bx+(X-bx)*2/3,by+(Y-by)*2/3,bx,by]};
const cap=(t,w,h)=>half(t-h,[[.012,t-h*.60,w*.42,t-h*.20,w,t+.02],[w*.55,t+.035,w*.2,t+.045,0,t+.045]]);
// gudda family: a rhombus; its lower corner opens into a flared paper tail (patta)
function gudda(t,wx,wy,e,l,jx,jy,px,py,b,ap){const c=.010;const S=[edge(0,t,wx,wy-c,e),[wx+.004,wy],[wx,wy+c],edge(wx,wy+c,jx,jy,l),edge(jx,jy,px,py,-.012),edge(px,py,0,b,.016)];
 return{fam:0,parts:[half(t,S)],patta:half(ap,[edge(0,ap,jx,jy,0),edge(jx,jy,px,py,-.012),edge(px,py,0,b,.016)]),ap,jx,jy,px,py,top:t,wx,wy,bot:b,cor:jy+(jy-wy)/(wx-jx)*jx,tail:'patta'}}
function guddi(t,wx,wy,b,e,l){const c=.010;return{fam:0,parts:[half(t,[edge(0,t,wx,wy-c,e),[wx+.004,wy],[wx,wy+c],edge(wx,wy+c,0,b,l)])],top:t,wx,wy,bot:b,cor:b,tail:'phundna'}}
// winged kites: a lens above, a boat below, a horn (chonch) on top and a tassel under
function patang({t,wx,wy,ws,nx,lx,b,sh=.86,sy=.10,nh=.175,nw=.062,lo=.52,hy=.004}){const ly=ws-hy;
 const up=half(t,[[wx*.46,t-.006,wx*sh,t+sy,wx,wy],[wx*.89,wy+(ws-wy)*.62,nx+.13,ws-.012,nx,ws],[0,ws]]),dn=half(ws,[[nx,ws],[nx+.05,ws+.010,lx-.05,ws+.012,lx,ly],[lx*.93,ly+(b-ly)*.64,lx*lo,b,0,b]]);
 return{fam:1,parts:[up,dn,cap(t,nw,nh)],top:t,nh,wx,wy,ws,nx,lx,ly,bot:b,cor:b,tail:'jhalar'}}
const GEO=[
 gudda(-.50,.505,-.045,.020,-.004,.150,.268,.285,.415,.462,.135),
 guddi(-.505,.480,-.050,.425,.024,-.004),
 (()=>{const t=-.49,wx=.50,wy=-.105,S=[edge(0,t,wx,wy-.01,.034),[wx+.004,wy],[wx,wy+.01],edge(wx,wy+.01,.070,.235,-.012),[.085,.30,.150,.40,.262,.455],[.175,.470,.075,.448,0,.375]];return{fam:0,parts:[half(t,S)],patta:half(.17,[[.070,.235],[.085,.30,.150,.40,.262,.455],[.175,.470,.075,.448,0,.375]]),ap:.17,jx:.07,jy:.235,px:.262,py:.455,top:t,wx,wy,bot:.40,cor:.30,tail:'pari'}})(),
 patang({t:-.365,wx:.545,wy:-.110,ws:.125,nx:.300,lx:.470,b:.385}),
 patang({t:-.405,wx:.440,wy:-.095,ws:.215,nx:.185,lx:.310,b:.440,sh:.95,sy:.085,nh:.150,nw:.055,lo:.60}),
 gudda(-.480,.525,-.075,.052,-.004,.165,.262,.300,.410,.452,.120),
 patang({t:-.345,wx:.565,wy:-.100,ws:.085,nx:.365,lx:.535,b:.400,nh:.160}),
 guddi(-.520,.415,-.055,.430,.016,-.006),
 gudda(-.460,.515,-.120,.080,.022,.118,.300,.215,.412,.448,.200)
];
const SHAPE=['Gudda','Guddi','Pari','Tukkal','Kup','Tawa','Patang','Machhar','Paan'];
// flight character by shape: speed, turn, steadiness (see SHAPE). Light ones are twitchy, big winged ones calm and wide
const FEEL=[[7,8,4],[7,9,4],[8,8,4],[4,4,8],[5,5,8],[7,6,6],[7,7,5],[8,9,3],[6,7,6]];
// ---------- cut-paper motifs
const starP=(x,y,r,n=5,k=.42)=>poly(Array.from({length:n*2},(_,i)=>{const q=i%2?r*k:r,t=-Math.PI/2+i*Math.PI/n;return[x+Math.cos(t)*q,y+Math.sin(t)*q]}));
const heartP=(x,y,h,s=1)=>{const w=h*.56,p=new Path2D(),Y=v=>y+v*h*s;p.moveTo(x,Y(.52));p.bezierCurveTo(x-w*1.65,Y(-.02),x-w*1.02,Y(-.74),x,Y(-.3));p.bezierCurveTo(x+w*1.02,Y(-.74),x+w*1.65,Y(-.02),x,Y(.52));p.closePath();return p};
const leafP=(x,y,X,Y,w,v=w)=>{const p=new Path2D(),dx=X-x,dy=Y-y,q=Math.hypot(dx,dy)||1,nx=-dy/q,ny=dx/q,m=.45;p.moveTo(x,y);p.quadraticCurveTo(x+dx*m+nx*w*2,y+dy*m+ny*w*2,X,Y);p.quadraticCurveTo(x+dx*m-nx*v*2,y+dy*m-ny*v*2,x,y);p.closePath();return p};
const moonP=(x,y,r,a=-.6,k=.8,o=.36)=>{const p=new Path2D(),d=r*o,R=r*k,h=(d*d+r*r-R*R)/(2*d),A=Math.acos(clamp(h/r,-1,1)),B=Math.acos(clamp((h-d)/R,-1,1));p.arc(x,y,r,a+A,a-A+TAU);p.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,R,a-B+TAU,a+B,true);p.closePath();return p};
const spadeP=(x,y,h)=>{const p=heartP(x,y,h,-1);p.moveTo(x,y+h*.12);p.quadraticCurveTo(x+h*.03,y+h*.48,x+h*.2,y+h*.6);p.lineTo(x-h*.2,y+h*.6);p.quadraticCurveTo(x-h*.03,y+h*.48,x,y+h*.12);p.closePath();return p};
const archP=(w,t,b)=>half(t,[[w*.16,t+w*.55,w*.95,t+w*.62,w,t+w*1.5],[w,b],[0,b]]);
const discP=(x,y,r,q=r)=>{const p=new Path2D();p.ellipse(x,y,r,q,0,0,TAU);p.closePath();return p};
const U3=(x,y,a,b)=>QP([x,y-b],[x+a,y],[x,y+b],[x-a,y]);
const PATN=['Chand Tara','Tirchi','Aankh','Patti','Dabbi','Dil','Kinari','Tara','Do Tikon','Kandha','Char Rang','Lakeerein','Dhanak','Phool','Aatish','Hukam','Leheriya','Chhatri','Panna','Khana','Matha','Chunri','Mehrab','Shola','Teer','Pankh','Damru','Do Rang','Do Patti','Lehr','Nagina','Zanjeer','Qainchi','Suraj','Gola','Phaank','Chilman','Jaali'];
// every pattern: d holds the colours A B C D, the outline G and the cutting tools; f = 1 for winged kites (T(1,..) works on the lower wing)
const lower=(d,c,line)=>{d.T(1,()=>d.R(c,-1,-1,1,1));if(line)d.R(line,-1,d.G.ws-.036,1,d.G.ws)};
const ART=[
 d=>{const{f,B,C,P,U}=d;if(f){lower(d,C);P(B,moonP(-.012,-.115,.150,-.55,.82,.30));P(B,starP(.088,-.175,.052))}else{P(B,moonP(-.014,-.090,.172,-.55,.82,.30));P(B,starP(.104,-.160,.060))}},
 d=>{const{f,A,B,C,R,U,T}=d;if(f){T(0,()=>{U(B,-.4,.5,1.4,1.4);U(C,-.4,.455,1.4,.545)});T(1,()=>{R(B,-1,-1,0,1);R(A,0,-1,1,1)})}else{U(B,-.4,.5,1.4,1.4);U(C,-.4,.46,1.4,.54)}},
 d=>{const{f,B,C,O,S}=d;if(f){lower(d,C);const x=d.G.wx*.55;S(s=>{O(B,s*x,-.110,.098);O(C,s*x,-.110,.050)})}else S(s=>{O(B,s*.200,-.092,.093);O(C,s*.200,-.092,.046)})},
 d=>{const{f,B,C,R,G}=d;if(f){lower(d,B);R(C,-1,-.215,1,.010);R(B,-1,-.190,1,-.015)}else{const y=G.wy;R(C,-1,y-.108,1,y+.108);R(B,-1,y-.084,1,y+.084)}},
 d=>{const{f,B,C,U,R}=d,n=f?5:4,E=i=>i<=0?-.4:i>=n?1.4:i/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i+j&1)U(B,E(i),E(j),E(i+1),E(j+1),.5);if(f)lower(d,C)},
 d=>{const{f,B,C,P,U}=d;if(f){lower(d,C);P(B,heartP(0,-.115,.235))}else{U(C,-.4,-.4,.17,.17);P(B,heartP(0,-.080,.290))}},
 d=>{const{f,B,C,K,O,G}=d,Q=G.parts.slice(0,f?2:1);Q.forEach(p=>K(C,.170,p));Q.forEach(p=>K(B,.105,p));O(B,0,f?-.125:G.wy-.02,.052)},
 d=>{const{f,B,C,P}=d;if(f){lower(d,C);P(B,starP(0,-.105,.155));for(const s of[-1,1])P(B,starP(s*.33,-.110,.060))}else{P(B,starP(0,-.075,.195));for(const s of[-1,1])P(C,starP(s*.32,-.050,.050))}},
 d=>{const{f,B,C,U,P,R}=d;if(f){lower(d,B);d.T(0,()=>{P(C,QP([0,-.250],[.44,.15],[-.44,.15]));P(B,QP([0,-.170],[.345,.15],[-.345,.15]))})}else{U(C,.40,.40,1.4,1.4);U(B,.47,.47,1.4,1.4)}},
 d=>{const{f,B,C,S,P,U,R}=d;if(f){lower(d,B);S(s=>{P(C,QP([s*.70,-.46],[s*.170,-.110],[s*.70,.24]));P(B,QP([s*.70,-.40],[s*.235,-.110],[s*.70,.18]))})}else{for(const[c,e]of[[C,0],[B,.065]]){U(c,.52+e,-.4,1.4,.48-e);U(c,-.4,.52+e,.48-e,1.4)}}},
 d=>{const{f,A,B,C,U,R,T}=d;if(f){T(0,()=>R(B,-1,-1,0,1));T(1,()=>{R(C,-1,-1,0,1);R(B,0,-1,1,1);})}else{U(B,.5,-.4,1.4,.5);U(B,-.4,.5,.5,1.4);U(C,.5,.5,1.4,1.4)}},
 d=>{const{f,B,C,V}=d;V(B,.040,.112);V(C,.184,.256);V(B,.328,.400);if(f)lower(d,C)},
 d=>{const{f,A,B,C,D,U}=d;const L=[B,C,D,A,B];L.forEach((c,i)=>U(c,.17+i*.13,.17+i*.13,1.4,1.4,.7));if(f)lower(d,B)},
 d=>{const{f,A,B,C,P,O}=d,y=f?-.105:-.075,r=f?.185:.228;if(f)lower(d,B);for(let i=0;i<8;i++){const a=i*TAU/8+TAU/16;P(B,leafP(Math.cos(a)*r*.16,y+Math.sin(a)*r*.16,Math.cos(a)*r,y+Math.sin(a)*r,r*.200),.8)}O(C,0,y,r*.28)},
 d=>{const{f,A,B,C,P,O,G}=d,y=f?G.ws:G.cor-.02,n=f?9:9,a0=f?Math.PI:Math.PI*1.22,a1=f?TAU:Math.PI*1.78,q=(a1-a0)/n;for(let i=0;i<n;i++){if(i%2===0)continue;const a=a0+i*q,b=a+q;P(B,QP([0,y],[Math.cos(a)*1.5,y+Math.sin(a)*1.5],[Math.cos(b)*1.5,y+Math.sin(b)*1.5]),.8)}if(f){lower(d,C);O(C,0,y,.105)}else O(C,0,y,.175)},
 d=>{const{f,B,C,P,O}=d;if(f){lower(d,B);O(C,0,-.105,.165);P(B,spadeP(0,-.125,.205))}else{O(C,0,-.075,.200);P(B,spadeP(0,-.098,.250))}},
 d=>{const{f,A,B,C,Z}=d;for(let i=0;i<8;i++)Z(i%2?C:B,-.50+i*.140,.058,.080,.7);if(f)lower(d,B)},
 d=>{const{f,A,B,C,P,G}=d,y=G.top-(f?.16:.03),n=f?10:8,s=f?1.04:.92,q=2*s/n;for(let i=0;i<n;i++){if(i%2)continue;const a=Math.PI/2-s+i*q,b=a+q;P(B,QP([0,y],[Math.cos(a)*1.7,y+Math.sin(a)*1.7],[Math.cos(b)*1.7,y+Math.sin(b)*1.7]),.8)}if(f)lower(d,C,B)},
 d=>{const{f,B,C,V,P}=d;V(C,0,.150);V(B,0,.120);for(const y of f?[-.235,-.03]:[-.27,-.09,.09])P(C,U3(0,y,.062,.076));if(f)lower(d,B)},
 d=>{const{f,A,B,C,U}=d,n=3,E=i=>i<=0?-.4:i>=n?1.4:i/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)U(i+j&1?A:B,E(i),E(j),E(i+1),E(j+1),.8);if(f)lower(d,C);else U(C,1/3,1/3,2/3,2/3,.8)},
 d=>{const{f,B,C,U,P,R}=d;if(f){lower(d,B);P(C,discP(0,-.40,.300,.235));P(B,discP(0,-.40,.240,.185))}else{U(C,-.4,-.4,.44,.44);U(B,-.4,-.4,.385,.385)}},
 d=>{const{f,B,C,K,O,P,G}=d,L=G.at;G.parts.slice(0,f?2:1).forEach(p=>K(B,.110,p));for(let i=0;i<7;i++)for(let j=0;j<7;j++){const[x,y]=L((i+.5)/7,(j+.5)/7);O(C,x,y,.0145,.0145,0)}P(B,starP(0,f?-.12:G.wy-.03,.085,8,.62))},
 d=>{const{f,B,C,P,O}=d;if(f){lower(d,B);P(B,archP(.235,-.320,.13));P(C,archP(.155,-.215,.13))}else{P(B,archP(.270,-.330,.6));P(C,archP(.180,-.205,.6))}},
 d=>{const{f,B,C,P,G}=d,b=f?G.ws+.01:G.cor-.03;for(const i of[3,-3,2,-2,1,-1,0]){const a=Math.abs(i);P(B,leafP(i*.012,b,i*(f?.150:.125),(f?-.330:-.330)+a*(f?.062:.100),.056),.8)}for(const i of[2,-2,1,-1,0]){const a=Math.abs(i);P(C,leafP(i*.012,b,i*(f?.125:.095),(f?-.180:-.110)+a*.070,.036),.8)}if(f)lower(d,B)},
 d=>{const{f,A,B,C,U}=d;U(B,.20,.20,1.4,1.4);U(A,.34,.34,1.4,1.4);U(C,.48,.48,1.4,1.4);if(f)lower(d,B)},
 d=>{const{f,B,C,S,P}=d;S(s=>{const w=(a,b,c)=>{const p=new Path2D();p.moveTo(s*a,-.7);p.bezierCurveTo(s*(a+.01),-.34,s*(b-.02),-.14,s*b,.34);p.lineTo(s*.9,.34);p.lineTo(s*.9,-.7);p.closePath();P(c,p)};f?(w(.150,.290,C),w(.205,.345,B)):(w(.115,.215,C),w(.175,.275,B))});if(f)lower(d,C)},
 d=>{const{f,A,B,C,D,V,S,P,G,T}=d,y=f?-.12:G.wy,w=.185;V(C,0,w+.085);V(B,0,w);S(s=>P(A,QP([s*w,y-w*.95],[0,y],[s*w,y+w*.95])));if(f)lower(d,B)},
 d=>{const{f,A,B,C,R,U,T,O}=d;if(f){T(0,()=>R(B,0,-1,1,1));T(1,()=>{R(B,-1,-1,0,1);R(A,0,-1,1,1)})}else{R(B,0,-1,1,1);U(C,-.4,-.4,.20,.20)}},
 d=>{const{f,A,B,C,U}=d;for(const[a,c]of[[.12,C],[.30,B],[.52,C],[.70,B]])U(c,a,-.4,a+.10,1.4);if(f)lower(d,B)},
 d=>{const{f,B,C,W}=d;W(B,-.270,.080);W(C,-.090,.080);W(B,.090,.080);if(f)lower(d,C);else W(C,.270,.080)},
 d=>{const{f,A,B,C,D,U}=d;U(B,.15,.15,.85,.85);U(A,.25,.25,.75,.75);U(C,.35,.35,.65,.65);if(f)lower(d,B)},
 d=>{const{f,A,B,C,V,P}=d;V(C,0,.105);V(B,0,.080);for(let i=0;i<4;i++)P(A,U3(0,-.300+i*.125,.044,.054),.7);V(B,.215,.250);V(C,.300,.335);if(f)lower(d,B)},
 d=>{const{f,B,C,U,K}=d;if(f){const y=-.115,q=s=>QP([-.7,y-s*.50],[.7,y+s*.50]);for(const[c,w]of[[C,.125],[B,.082]])for(const s of[1,-1])K(c,w,q(s));return lower(d,B)}U(C,.385,-.4,.615,1.4);U(B,.425,-.4,.575,1.4);U(C,-.4,.385,1.4,.615);U(B,-.4,.425,1.4,.575);U(B,.425,.425,.575,.575);if(f)lower(d,B)},
 d=>{const{f,B,C,P,O}=d,y=f?-.108:-.074,r=f?.100:.125,n=12;if(f)lower(d,B);for(let i=0;i<n;i++){const a=i*TAU/n,q=.150,k=r*1.86;P(B,QP([Math.cos(a-q)*r*1.18,y+Math.sin(a-q)*r*1.18],[Math.cos(a)*k,y+Math.sin(a)*k],[Math.cos(a+q)*r*1.18,y+Math.sin(a+q)*r*1.18]),.7)}O(B,0,y,r);O(C,0,y,r*.60)},
 d=>{const{f,B,C,O}=d;if(f){lower(d,B);O(C,0,-.110,.158);O(B,0,-.110,.124)}else{O(C,0,-.072,.185);O(B,0,-.072,.150)}},
 d=>{const{f,A,B,C,V,R,T}=d;if(f){T(0,()=>{V(B,.185,.8);V(C,.155,.190)});T(1,()=>{V(B,-0,.8);V(A,0,.185)})}else{V(B,.200,.8);V(C,.170,.205)}},
 d=>{const{f,B,C,U,V}=d;for(let i=0;i<5;i++)U(i%2?C:B,.14+i*.155,.14+i*.155,.20+i*.155+.02,1.4,.7),U(i%2?C:B,.14+i*.155,.14+i*.155,1.4,.20+i*.155+.02,.7);if(f)lower(d,B)},
 d=>{const{f,A,B,C,U,P}=d;for(let i=1;i<6;i++){U(B,i/6-.018,-.4,i/6+.018,1.4,.6);U(B,-.4,i/6-.018,1.4,i/6+.018,.6)}U(B,1/3,1/3,2/3,2/3);U(C,.385,.385,.615,.615);if(f)lower(d,B)}
];
// ---------- the paper. How light falls on each frame's taut sheet is worked out once (LM: R thrown back, T through, S shine);
// here a pattern is cut from coloured paper, glued with a little overlap, and seen in that light
const LM={},TASL=[null,null];
const shade=(c,k)=>'#'+[1,3,5].map(i=>Math.round(clamp(parseInt((HEX[c]||c).slice(i,i+2),16)*k,0,255)).toString(16).padStart(2,'0')).join('');
function ink(g,c){if(c[0]==='#')return c;const q=g.createLinearGradient(-.5,-.45,.45,.5);(c==='gold'?['#9a6408','#ffd95e','#c98a12','#fff2b8','#bd800e','#ffd34f','#94600a']:['#8791a0','#f4f8ff','#a9b4c4','#ffffff','#939eae','#e6edf8','#838e9d']).forEach((s,i)=>q.addColorStop(i/6,s));return q}
// scissors and glue: flat pieces of paper; where two pieces meet they overlap a little (g.seam)
function tools(g,k,G){const p=k.p||k.c,[A,B,C]=p,D=p[3]||(A===INK.k?INK.r:INK.k),wx=G.fam?.555:G.wx,t=G.fam?-.42:G.top,h=(G.fam?.02:G.wy)-t,at=(u,v)=>[(u-v)*wx,t+(u+v)*h],m=g.seam;
 const cut=(c,f,n)=>{g.save();g.fillStyle=g.strokeStyle=ink(g,HEX[c]?c:c);f(g);g.restore();if(m&&n){m.save();m.globalCompositeOperation='destination-out';m.fillStyle=m.strokeStyle='#000';f(m);m.restore()}};
 const P=(c,q,n=1)=>{cut(c,t=>t.fill(q),n);if(m&&n){m.save();m.globalAlpha=n;m.lineWidth=.0066;m.strokeStyle='#fff';m.stroke(q);m.restore()}},R=(c,x,y,X,Y,n)=>P(c,QP([x,y],[X,y],[X,Y],[x,Y]),n);
 const line=(c,w,n,f)=>{const d=t=>{t.lineJoin='miter';t.lineCap='butt';t.lineWidth=w;t.beginPath();f(t);t.stroke()};cut(c,d,1);if(m){m.save();m.strokeStyle='#fff';d(m);m.globalCompositeOperation='destination-out';m.lineWidth=w-.010;m.beginPath();f(m);m.stroke();m.restore()}};
 G.at=at;const U=(c,a,b,x,y,n)=>P(c,QP(at(a,b),at(x,b),at(x,y),at(a,y)),n);
 return{g,G,f:G.fam,A,B,C,D,P,R,U,V:(c,a,b)=>a?(R(c,a,-1,b,1),R(c,-b,-1,-a,1)):R(c,-b,-1,b,1),O:(c,x,y,r,q=r,n=1)=>P(c,discP(x,y,r,q),n),S:f=>{f(1);f(-1)},T:(i,f)=>{if(!G.fam)return;for(const q of m?[g,m]:[g]){q.save();q.clip(G.parts[i])}f();for(const q of m?[g,m]:[g])q.restore()},
  K:(c,w,q)=>line(c,w,1,t=>t.stroke(q)),
  Z:(c,y,w,a,n)=>line(c,w,n,t=>{for(let i=-5;i<=5;i++)t[i>-5?'lineTo':'moveTo'](i*.15,y+(i&1?a:0))}),
  W:(c,y,w)=>line(c,w,1,t=>{for(let x=-.7;x<=.7;x+=.02)t[x>-.7?'lineTo':'moveTo'](x,y+Math.sin(x*TAU/.44)*.045)})}}
let paperArt=(g,k,G,d)=>{d.R(d.A,-1,-1,1,1,0);ART[k.st](d)};
// tissue is never even: soft clouds and long fibres (a tile)
let _ts;function tissue(){if(_ts)return _ts;const N=512,r=seeded(77),F=new Float32Array(N*N),lat=(c,a)=>{const v=Array.from({length:c*c},()=>r()*2-1);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/N*c,y=j/N*c,a0=x|0,b0=y|0;let u=x-a0,w=y-b0;u=u*u*(3-2*u);w=w*w*(3-2*w);const a1=(a0+1)%c,b1=(b0+1)%c;F[j*N+i]+=a*((v[b0*c+a0]*(1-u)+v[b0*c+a1]*u)*(1-w)+(v[b1*c+a0]*(1-u)+v[b1*c+a1]*u)*w)}};
 lat(7,.026);lat(17,.024);lat(41,.020);lat(97,.018);for(let k=0;k<2600;k++){let x=r()*N,y=r()*N,a=r()*TAU;const n=14+r()*40,v=(r()-.42)*.075;for(let i=0;i<n;i++){a+=(r()-.5)*.35;x+=Math.cos(a);y+=Math.sin(a);F[((y%N+N)%N|0)*N+((x%N+N)%N|0)]+=v}}
 for(let i=0;i<N*N;i++)F[i]+=(r()-.5)*.030;return _ts={N,F}}
const _kc={},G22=(()=>{const t=new Float32Array(256);for(let i=0;i<256;i++)t[i]=Math.pow(i/255,2.2);return t})(),OUT=(()=>{const t=new Uint8ClampedArray(4097);for(let i=0;i<4097;i++)t[i]=255*Math.pow(i/4096,1/2.2)+.5;return t})();
function kiteCanvas(k,S=384){const key=k.id+'_'+S;if(_kc[key])return _kc[key];const c=drawKite(k,S);if(LM[k.sh])_kc[key]=c;return c}
const bowY=G=>G.fam?G.top+.012:G.top+(G.wy-G.top)*.30;
function drawKite(k,S,M=LM[k.sh]){const G=GEO[k.sh],U=S/FRM,p=k.p||k.c,D=p[3]||(p[0]===INK.k?INK.r:INK.k),id=k.id|0,r=seeded(id*97+5),at=q=>{q.setTransform(U,0,0,U,S/2,U*OY);q.lineJoin='round'},lay=f=>cvs(S,S,q=>{at(q);f(q)}),pix=c=>c.getContext('2d').getImageData(0,0,S,S).data;
 let sm;const seam=lay(q=>{sm=q}),by=bowY(G),foil=p.some(c=>HEX[c]);
 const art=lay(q=>{q.seam=sm;const d=tools(q,k,G);paperArt(q,k,G,d);if(G.fam)d.P(p[3]||D,G.parts[2]);
  if(G.patta){d.P(D,G.patta)}
  // little corners that take the strain: the nose and the two wing tips
  if(!G.fam)d.U(D===p[0]?p[1]:D,-.4,-.4,.075,.075);d.S(s=>d.P(G.fam?(p[3]||D):D===p[0]?p[1]:D,QP([s*(G.wx+.03),G.wy-.05],[s*(G.wx-.034),G.wy],[s*(G.wx+.03),G.wy+.05])))});
 const shape=lay(q=>{G.parts.forEach(p=>q.fill(p))});
 const hem=lay(q=>{q.globalCompositeOperation='source-over';q.strokeStyle='#fff';q.lineWidth=.0165;(G.fam?G.parts:[G.parts[0]]).forEach(p=>q.stroke(p))});
 const A=pix(art),K=pix(shape),E=pix(seam),H=pix(hem),out=cvs(S,S,()=>{}),g=out.getContext('2d'),I=g.createImageData(S,S),O=I.data,t=tissue(),n=t.N,cs=n*1.0/S,ox=(id*53)%n,oy=(id*131)%n,fl=id&1;
 const mn=M?M.n:1,md=M?M.d:null,mk=mn/S;
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const q=y*S+x,i=q*4,m=K[i+3];if(m<2)continue;let Rr=.66,Tt=.72,Ss=.02;
  if(md){const u=Math.min(mn-1.001,Math.max(0,(x+.5)*mk-.5)),v=Math.min(mn-1.001,Math.max(0,(y+.5)*mk-.5)),a=u|0,b=v|0,f=u-a,h=v-b,j=(b*mn+a)*4,w=mn*4,k0=(1-f)*(1-h),k1=f*(1-h),k2=(1-f)*h,k3=f*h;Rr=(md[j]*k0+md[j+4]*k1+md[j+w]*k2+md[j+w+4]*k3)/255;Tt=(md[j+1]*k0+md[j+5]*k1+md[j+w+1]*k2+md[j+w+5]*k3)/255;Ss=(md[j+2]*k0+md[j+6]*k1+md[j+w+2]*k2+md[j+w+6]*k3)/255}
  Rr=.655+(Rr-.655)*1.45;Tt=.715+(Tt-.715)*1.45;const tx=((x*cs+ox)|0)%n,ty=((y*cs+oy)|0)%n,fb=t.F[ty*n+tx],e=Math.min(1.25,E[i+3]/255*.85+H[i+3]/255*.55);
  let R=G22[A[i]],Q=G22[A[i+1]],B=G22[A[i+2]];const l=(R+Q+B)/3*.02+.016;R=R*.94+l;Q=Q*.94+l;B=B*.94+l;
  const pw=1.12+.62*e,tr=Tt*.86*(1-.10*e)*(1+fb),re=Rr*.74,s=Ss*(foil?.24:.155);
  let a=R*re+Math.pow(R,pw)*tr+s,b=Q*re+Math.pow(Q,pw)*tr+s,c=B*re+Math.pow(B,pw)*tr+s*.97;
  if(a>.70)a=.70+.30*(1-Math.exp((.70-a)*2.9));if(b>.70)b=.70+.30*(1-Math.exp((.70-b)*2.9));if(c>.70)c=.70+.30*(1-Math.exp((.70-c)*2.9));
  O[i]=OUT[a*4096|0];O[i+1]=OUT[b*4096|0];O[i+2]=OUT[c*4096|0];O[i+3]=m}
 g.putImageData(I,0,0);at(g);
 // the straight stick lies on the face, held by scraps of paper; its shadow falls to the right
 const y0=G.top+.003,y1=G.cor-(G.patta?.012:.004),w=.0034;g.save();g.globalCompositeOperation='source-atop';let q=g.createLinearGradient(0,0,.017,0);q.addColorStop(0,'rgba(14,8,20,.42)');q.addColorStop(.35,'rgba(14,8,20,.20)');q.addColorStop(1,'rgba(14,8,20,0)');g.fillStyle=q;g.fillRect(0,y0,.017,y1-y0);g.restore();
 q=g.createLinearGradient(-w,0,w,0);[[0,'#8a6432'],[.22,'#e6c48c'],[.45,'#d8b073'],[.75,'#a97b40'],[1,'#5f4220']].forEach(s=>q.addColorStop(...s));g.fillStyle=q;g.fillRect(-w,y0,2*w,y1-y0);
 for(let i=0;i<26;i++){g.fillStyle=`rgba(${r()<.5?'70,44,16':'250,226,180'},${.10+.16*r()})`;const l=.02+.10*r();g.fillRect(-w+2*w*r()*.8,y0+(y1-y0-l)*r(),w*.28,l)}for(let i=1;i<4;i++){const y=y0+(y1-y0)*(i/4+(r()-.5)*.08);g.fillStyle='rgba(74,46,18,.55)';g.fillRect(-w,y,2*w,.0022);g.fillStyle='rgba(255,236,200,.45)';g.fillRect(-w,y+.0022,2*w,.0016)}
 const sc=(y,c,ww,hh)=>{g.save();g.translate(0,y);g.rotate((r()-.5)*.10);g.fillStyle='rgba(12,6,18,.28)';g.fillRect(-ww+.002,-hh+.0024,ww*2,hh*2);const q=g.createLinearGradient(-ww,0,ww,0),z=HEX[c]||c;[[0,.88],[.36,1.02],[.46,1.22],[.54,1.0],[.62,.70],[.74,.90],[1,.84]].forEach(([a,b])=>q.addColorStop(a,shade(z,b)));g.fillStyle=q;g.fillRect(-ww,-hh,ww*2,hh*2);g.restore()},cc=D===p[0]?p[1]:D;
 if(G.fam){sc(G.top+.075,p[2],.018,.0080);sc(G.ws,p[2],.018,.0080);sc(G.bot-.05,p[2],.015,.0070)}else{sc(by,cc,.017,.0080);sc(by+(y1-by)*.52,cc,.015,.0070);if(!G.patta)sc(y1-.035,cc,.012,.0060)}
 // the paper tassel
 const big=G.tail==='jhalar',ts=TASL[big?1:0];if(ts&&(big||G.tail==='phundna')){const z=big?.21:.19,c=G.fam?p[4]||p[3]||D:D,yy=G.bot-.010,im=cvs(ts.width,ts.height,h=>{h.drawImage(ts,0,0);h.globalCompositeOperation='multiply';h.fillStyle=ink0(c);h.fillRect(0,0,ts.width,ts.height);h.globalCompositeOperation='destination-in';h.drawImage(ts,0,0)});g.imageSmoothingQuality='high';g.drawImage(im,-z/2,yy-.012,z,z)}
 return out}
const ink0=c=>{const h=HEX[c]||c,v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return`rgb(${v.map(x=>Math.min(255,x*1.08+16)|0).join()})`};
const CATALOG=`Neela Chand|50|bwyry;Laal Baadshah|6s|rykk;Jamni Aankh|02|vywk;Hari Patti|03|gwryr;Kesri Split|51|okyr;Gulabi Chand|60|pwvkv;Sabz Guddi|1g|hwek;Dabbi Guddi|14|rwkk;Gulabi Pari|27|qpwvp;Aasmani Pari|2o|swbyb;Kesri Tukkal|3b|owgke;Kaali Tukkal|3i|kyrry;Zard Kup|4e|yrkkr;Feroza Kup|4v|twvvy;Dabbi Gudda|54|vylk;Raat Sitara|57|nywys;Paan Patang|65|wrgkg;Akhal Tukkal|3z|tkoko
Surkh Lahori|08|rykk;Sabz Lahori|0a|gwyk;Neela Lahori|58|bywkr;Kesri Lahori|09|okyk;Jamni Lahori|5o|vqyn;Gulabi Lahori|51|pkyk;Zard Lahori|0c|yrkwk;Feroza Lahori|5u|tywkr;Safed Lahori|0o|wrbkr;Siyah Lahori|52|kyrkr;Chambeli|1d|wyogg;Motia|0l|wgyeg;Raat ki Rani|67|nwuku;Surajmukhi|5x|syzkg;Kanwal|2n|tqpwp;Nargis|1x|gwoyw
Gainda|0y|yorgg;Sosan|6p|uvykv;Lala|0n|kroyr;Yasmin|17|wpypp;Gul-e-Daudi|0d|mwylw;Kachnar|2c|pqwvu;Bulbul|6a|kwrrr;Maina|62|kywko;Tota|5p|hrgyr;Chakor|0b|cokrr;Shaheen|6z|xknkn;Baaz|5k|yokkr;Bagla|1g|wsbkb;Chirya|5a|owkkr;Fakhta|68|xwbkw;Lalmuniya|1l|rwykw;Papiha|6r|nowkr;Kunj|33|wnrkr;Mor Pankh|5q|bgytg;Zamurrad|0u|ghwyy;Moti|1d|xwqpp;Heera|06|swbwb;Akeek|49|royky;Pukhraj|5e|yowkr
Marjan|2t|owpkp;Feroza Takht|3m|tywvv;Lajward|67|byssy;Sang-e-Marmar|0r|wkxkk;Kehruba|4i|oykky;Subh-e-Basant|5c|lopvp;Dopehar|0e|ywokr;Chandni|60|nwiiw;Kehkashan|57|kwuvu;Bijli|3g|kywyy;Toofan|6t|nwsks;Badal|1t|swwbb;Dhanak|5c|roygb;Shabnam|0l|twqvw;Ghata|6b|nxwkx;Aandhi|3t|oyrkk;Surmai Shaam|5a|vonyk;Sitara-e-Subh|27|swypy;Kheer|1i|wyrgg;Halwa|58|owkrr
Barfi|3a|whpkg;Gulab Jamun|4r|mqwkw;Samosa|09|ygrkg;Pakora|54|oykkk;Nihari|5n|royky;Kachori|1u|yrwkr;Rasmalai|2d|ygwoo;Sheer Khurma|67|cgpkp;Sohan Halwa|3u|ygokr;Doodh Patti|4t|cowko;Chana Chaat|0a|rygwk;Shakarkandi|59|mopyk;Gajar Halwa|1a|owgkg;Imli|68|mykkr;Aloo Bukhara|2l|mpyyq;Sharbat|4c|pwoky;Shalimar Bagh|5y|gwpyr;Sheesh Mahal|6h|iwbkn;Hazuri Bagh|1m|hwgrr;Kashmiri Darwaza|3m|rywkk
Delhi Darwaza|5m|bywrr;Akbari Mandi|4b|ygrkr;Mall Road|0v|kywyy;Baradari|6m|twykk;Chauburji|26|swyrr;Minar|5o|ewyry;Shahi Qila|3a|rcmkk;Androon Shehr|14|okykk;Jahangir|5s|vyrkr;Noor Jahan|2s|pywvy;Dhol|0w|rywkk;Sitar|47|nyoky;Tabla|1r|kwrrw;Bansuri|6v|hyekk;Shehnai|3v|rywkk;Ghungroo|5j|yowkr;Qawwali|5h|eywry;Bhangra|0c|pyobk;Luddi|4a|tpyky;Mela|1c|sypwr
Gilli Danda|0w|ywrrr;Kanche|1l|nsyys;Latoo|4u|rywkk;Shatranj|54|wkkkr;Kabaddi|6a|rwbkb;Pithu Garam|3d|yrbkb;Kokla Chhapaki|2a|uvyyy;Barf Paani|6g|swbkb;Tanga|5f|yrkkr;Charpai|1h|yworr;Matka|4g|owkkr;Surahi|2m|swbyb;Lalten|0m|kyory;Phulkari|3y|pyogg;Ajrak|5l|rwnnw;Khussa|6y|mayky;Mehndi|4y|gyowk;Kashida|1g|wrbbr;Rilli|0y|bwryy;Chikan|1l|wqssq
Patakha|3n|kyrry;Phuljhari|67|kypyp;Hawai|5n|nyooy;Jugnu|47|klhyl;Basant Bahar|5c|yphsp;Peela Rumal|18|ywook;Hara Bhara|0p|hygkg;Toota Tara|57|vwyyq;Chhatri|6e|pwvkv;Pehelwan|3r|okyrk
Rangrez|0g|pytvv;Khwab|7d|uvyky;Naqqash|0y|twrvr;Jharoka|7m|owrkk;Zari Gota|8l|maykk;Kundan|7u|ryaky;Mehrab|8m|nywrr;Minakari|8j|bwyyr;Banarsi|7l|payvk;Jamawar|8h|vyqkk;Lehnga|8o|pywvv;Shisha Kaari|8h|kwiip;Kalamkari|7y|crnkn;Block Print|8h|wbrkr;Sindhi Topi|8w|rwkkw;Multani Tile|7h|wbsnb;Hala Kaashi|8y|bwssw;Peshawari|7b|mwyky;Chitrali|8c|wrkgk;Balochi Doch|8g|ryokk
Swati Shawl|8g|kpyyp;Khaddar|8i|cronr;Karandi|7i|wmrkm;Gulkari|7d|pywkw;Sozni|8l|xmrrm;Tilla|7z|kayyy;Ullu Baba|82|oykkr;Cheeta Ankh|72|okykr;Kala Jadu|8j|kvyrw;Bijli Ghar|8g|ykwkr;Titli Rani|7p|syvkp;Malka|7s|vyqkq;Nawabzada|7o|eywyk;Shehzori|7q|okyky;Laal Qila|8m|rwykk;Rangoli|7x|pyovy;Teej|8q|gpywp;Neela Kanwal|7n|bqpkp;Sunehri Shaam|8e|aorkr;Meena Bazaar|7c|pygtk`;
const SWAP={};
// a tail in a fourth colour where the shop would otherwise paste black on everything
const TAILC=(c,i)=>{if(c[3]!=='k'||c.slice(0,3).includes('k')&&i%2||i%4===0)return c;const o=('bnstvg'.includes(c[0])?'yropw':'kwxceiu'.includes(c[0])?'rpbgy':'bgvtnw'),n=o.length;for(let j=0;j<n;j++){const q=o[(i*7+j)%n];if(!c.slice(0,3).includes(q)){c=[...c];if(c[4]==='k')c[4]=q;c[3]=q;break}}return c};
const hex3=p=>[0,1,2].map(i=>HEX[p[i]]||p[i]);
const KITES=CATALOG.split(/[;\n]/).map((s,i)=>{const[n,k,c]=s.split('|'),sh=+k[0],r=i<2?0:i%10<4?0:i%10<7?1:i%10<9?2:3,b=FEEL[sh],p=TAILC([...c],i).map(q=>INK[q]);
 return{id:i,n,sh,st:(q=>SWAP[q]??q)(parseInt(k[1],36)),p,c:hex3(p),r,price:i<2?0:[120,350,800,1800][r]+(i%5)*[20,40,80,150][r],sp:Math.min(12,b[0]+r+(i%3===0)),tn:Math.min(12,b[1]+r+(i%3===1)),lf:Math.min(12,b[2]+r+(i%3===2))}});
// the player's own painted kite sits after the shop's kites
const MINE=KITES.length;SAVE.mine=SAVE.mine||{sh:8,st:16,c:['#f61d78','#ffc40c','#13276b']};
function setMine(){const m=SAVE.mine,b=FEEL[m.sh];KITES[MINE]={id:MINE,n:L('My kite','Meri Patang'),sh:m.sh,st:m.st,c:m.c,r:1,price:0,sp:b[0]+1,tn:b[1]+1,lf:b[2]+1};if(!SAVE.own.includes(MINE))SAVE.own.push(MINE)}
setMine();
// ---------- flag kites
const FLAGS=[['Pakistan','#01512b'],['Palestine','#17171c'],['Türkiye','#e30a17'],['Bangladesh','#006a4e'],['India','#ff9933'],['UAE','#00843d'],['Indonesia','#e0202c'],['Japan','#fcfaf4'],['Italy','#009246'],['France','#1f3fa0'],['Germany','#17171b'],['Argentina','#74b9ec'],['England','#fcfaf4'],['Sweden','#1762a8']],WH='#fcfaf4',FTAIL=['#fcfaf4','#e4312b','#fcfaf4','#f42a41','#138808','#e4312b','#fcfaf4','#c8102e','#ce2b37','#e0303a','#ffce00','#f6b40e','#ce1126','#ffcd1f'];
FLAGS.forEach(([n,c],i)=>{const id=MINE+1+i,t=FTAIL[i];KITES[id]={id,n,sh:5,st:'flag',flag:i,p:[c,WH,t,t,t],c:[c,WH,t],r:1,price:300,sp:7,tn:8,lf:7}});PATN.flag='Jhanda';
const flagArt=(k,G,{P,R,O,S,K})=>{const y=-.02,H=(...c)=>{const h=[-1,...(c.length>2?[-.15,.115]:[-.02]),1];c.forEach((q,i)=>R(q,-1,h[i],1,1))},V=(...c)=>c.forEach((q,i)=>R(q,[-1,-.175,.175][i],-1,1,1)),mt=(x,r)=>{P(WH,moonP(x,y,r,-.5,.8,.34));P(WH,starP(x+r*.62,y-r*.36,r*.36))},g=FLAGS[k.flag][1];R(g,-1,-1,1,1,0);
 [()=>{R(WH,-1,-1,-.25,1);mt(.06,.185)},()=>{H(g,WH,'#149954');P('#e4312b',QP([-.62,-.42],[-.62,.4],[-.06,y]))},()=>mt(-.04,.2),()=>O('#f42a41',-.04,y,.2),()=>{H(g,WH,'#138808');for(let i=0;i<24;i++){const a=i*TAU/24;K('#0b1f8a',.004,QP([0,y],[Math.cos(a)*.085,y+Math.sin(a)*.085]))}K('#0b1f8a',.014,discP(0,y,.088));O('#0b1f8a',0,y,.018)},()=>{H(g,WH,'#17171c');R('#e4312b',-1,-1,-.25,1)},()=>H(g,WH),()=>O('#c8102e',0,y,.2),()=>V(g,WH,'#ce2b37'),()=>V(g,WH,'#e0303a'),()=>H(g,'#dd1c1a','#ffce00'),()=>{H(g,WH,g);P('#f6b40e',starP(0,y,.085,16,.62));O('#f6b40e',0,y,.05)},()=>{R('#ce1126',-.07,-1,.07,1);R('#ce1126',-1,y-.07,1,y+.07)},()=>{R('#ffcd1f',-.2,-1,-.07,1);R('#ffcd1f',-1,y-.065,1,y+.065)}][k.flag]()};
const _pa=paperArt;paperArt=(g,k,G,d)=>k.flag===undefined?_pa(g,k,G,d):flagArt(k,G,d);
