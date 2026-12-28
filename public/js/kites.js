// The Patang Baaz kite shop: outlines, patterns, the catalogue and the paper itself.
// Runs in the page (painted kites) and in the build (ready-made pictures of all the others).
const FRM=1.3,OY=.585; // picture frame in kite units, and how far down the middle of the kite sits
const INK={r:'#cf1420',m:'#7d1028',k:'#17151b',w:'#f3efe2',y:'#f3bd05',l:'#f1dc2c',o:'#ee6408',p:'#e0166f',q:'#f08fb4',v:'#5a1c9c',u:'#a583d8',b:'#1743bd',n:'#13235c',s:'#2a9ddb',t:'#07958d',g:'#0c7f3a',h:'#78bd1c',e:'#0c4f34',c:'#ecdcae',z:'#7a4022',x:'#aeb7c2',a:'gold',i:'silver'};
const HEX={gold:'#e9b425',silver:'#c4ccd8'};
// ---------- outlines (nose near y -.5, base near +.45)
const QP=(...a)=>{const p=new Path2D();a.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p},poly=a=>QP(...a);
// mirror the right half of an outline: each step is a line [x,y] or a curve [ax,ay,bx,by,x,y]
function half(t,S,p=new Path2D()){const R=[];let x=0,y=t;p.moveTo(0,t);for(const s of S){s.length<3?p.lineTo(...s):p.bezierCurveTo(...s);R.push([x,y,s]);[x,y]=s.slice(-2)}for(const[a,b,s]of R.reverse())s.length<3?p.lineTo(-a,b):p.bezierCurveTo(-s[2],s[3],-s[0],s[1],-a,b);p.closePath();return p}
const nose=(t,h)=>half(t-h,[[.014,t-h*.62,.042,t-h*.26,.1,t+.014],[.05,t+.03,.02,t+.034,0,t+.034]]);
function rhomb(t,wx,wy,b,e,l,tail){const c=.011,n=(ax,ay,bx,by,k)=>{const dx=bx-ax,dy=by-ay,q=Math.hypot(dx,dy),X=(ax+bx)/2+dy/q*k*2,Y=(ay+by)/2-dx/q*k*2;return[ax+(X-ax)*2/3,ay+(Y-ay)*2/3,bx+(X-bx)*2/3,by+(Y-by)*2/3,bx,by]};
 return{fam:0,parts:[half(t,[n(0,t,wx,wy-c,e),[wx,wy+c],n(wx,wy+c,0,b,l)])],top:t,wx,wy,bot:b,tail,an:[[0,t],[wx,wy],[-wx,wy],[0,b]]}}
function wings(t,wx,wy,ws,lx,ly,b,fl,nh=.165,k=.77){const w=wx*k;
 return{fam:1,parts:[half(t,[[wx*.42,t-.012,wx*(.8+fl),t+.075,wx,wy],[wx*.95,wy+.085,wx*(k+.09),ws-.03,w,ws],[0,ws]]),half(ws-.002,[[w,ws-.002],[lx*.9,ws,lx*.97,ws+.01,lx,ly],[lx*.9,ly+(b-ly)*.62,lx*.5,b,0,b]]),nose(t,nh)],top:t,nh,wx,wy,ws,lx,ly,bot:b,tail:'jhalar',an:[[0,t],[wx,wy],[-wx,wy],[lx,ly],[-lx,ly],[0,b],[w,ws],[-w,ws]]}}
const GEO=[
 rhomb(-.47,.5,-.03,.42,.03,.008,'patta'),
 rhomb(-.48,.45,-.05,.42,.024,.003,'phundna'),
 (()=>{const g=rhomb(-.48,.5,-.08,.41,.045,0,'pari');g.parts=[half(-.48,[[.14,-.44,.36,-.30,.5,-.092],[.5,-.068],[.36,.01,.17,.10,.105,.2],[.12,.29,.19,.36,.27,.41],[.2,.452,.15,.452,.09,.425],[.06,.455,.03,.462,0,.462]])];g.an=[[0,-.48],[.5,-.08],[-.5,-.08],[.105,.2],[-.105,.2]];g.bot=.46;return g})(),
 wings(-.375,.535,-.1,.115,.475,.165,.455,.06),
 (()=>{const g=wings(-.37,.45,-.06,.2,.3,.27,.44,.1,.165,.52);return g})(),
 rhomb(-.44,.52,-.04,.42,.066,.006,'patta'),
 wings(-.345,.57,-.06,.1,.52,.135,.42,.02),
 (()=>{const g=wings(-.31,.57,-.2,.075,.44,.2,.40,.04);g.parts=[half(-.29,[[.13,-.42,.44,-.43,.575,-.215],[.6,-.12,.47,.03,.335,.075],[0,.075]]),half(.073,[[.335,.073],[.45,.09,.5,.2,.415,.3],[.34,.4,.14,.42,0,.36]]),nose(-.29,.2)];g.rim=[half(-.29,[[.13,-.42,.44,-.43,.575,-.215],[.6,-.12,.47,.03,.335,.074],[.45,.09,.5,.2,.415,.3],[.34,.4,.14,.42,0,.36]]),g.parts[2]];g.top=-.29;g.nh=.2;g.wx=.565;g.wy=-.2;g.bot=.36;g.an=[[0,-.29],[.565,-.2],[-.565,-.2],[.44,.22],[-.44,.22],[.335,.075],[-.335,.075]];return g})(),
 (()=>{const g=rhomb(-.455,.53,-.07,.42,.056,0,'fan');g.parts=[half(-.455,[[.16,-.425,.41,-.3,.53,-.082],[.53,-.058],[.232,.262]].concat([[.262,.3,.262,.33,.246,.36],[.17,.425,.08,.448,0,.448]]))];g.bot=.448;g.an=[[0,-.455],[.53,-.07],[-.53,-.07],[.232,.262],[-.232,.262]];return g})()
];
const SHAPE=['Gudda','Guddi','Pari','Tukkal','Kup','Tawa','Patang','Titli','Dhaal'];
// flight character by shape: speed, turn, steadiness (see SHAPE). Light ones are twitchy, big winged ones calm and wide
const FEEL=[[7,8,4],[7,9,4],[8,8,4],[4,4,8],[5,5,8],[7,6,6],[7,7,5],[5,6,7],[6,7,6]];
// ---------- cut-paper motifs
const starP=(x,y,r,n=5,k=.44)=>poly(Array.from({length:n*2},(_,i)=>{const q=i%2?r*k:r,t=-Math.PI/2+i*Math.PI/n;return[x+Math.cos(t)*q,y+Math.sin(t)*q]}));
const heartP=(x,y,h,s=1)=>{const w=h*.56,p=new Path2D(),Y=v=>y+v*h*s;p.moveTo(x,Y(.52));p.bezierCurveTo(x-w*1.65,Y(-.02),x-w*1.02,Y(-.74),x,Y(-.3));p.bezierCurveTo(x+w*1.02,Y(-.74),x+w*1.65,Y(-.02),x,Y(.52));p.closePath();return p};
const leafP=(x,y,X,Y,w,v=w)=>{const p=new Path2D(),dx=X-x,dy=Y-y,q=Math.hypot(dx,dy)||1,nx=-dy/q,ny=dx/q,m=.45;p.moveTo(x,y);p.quadraticCurveTo(x+dx*m+nx*w*2,y+dy*m+ny*w*2,X,Y);p.quadraticCurveTo(x+dx*m-nx*v*2,y+dy*m-ny*v*2,x,y);p.closePath();return p};
const moonP=(x,y,r,a=-.6,k=.8,o=.36)=>{const p=new Path2D(),d=r*o,R=r*k,h=(d*d+r*r-R*R)/(2*d),A=Math.acos(clamp(h/r,-1,1)),B=Math.acos(clamp((h-d)/R,-1,1));p.arc(x,y,r,a+A,a-A+TAU);p.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,R,a-B+TAU,a+B,true);p.closePath();return p};
const lf=(s,x,y,X,Y,a,b)=>leafP(s*x,y,s*X,Y,s>0?a:b,s>0?b:a);
const spadeP=(x,y,h)=>{const p=heartP(x,y,h,-1);p.moveTo(x,y+h*.12);p.quadraticCurveTo(x+h*.03,y+h*.48,x+h*.22,y+h*.62);p.lineTo(x-h*.22,y+h*.62);p.quadraticCurveTo(x-h*.03,y+h*.48,x,y+h*.12);p.closePath();return p};
const archP=(w,t,b)=>half(t,[[w*.16,t+w*.55,w*.95,t+w*.62,w,t+w*1.5],[w,b],[0,b]]);
const discP=(x,y,r,q=r)=>{const p=new Path2D();p.ellipse(x,y,r,q,0,0,TAU);p.closePath();return p};
const PATN=['Chand','Tirchi','Aankh','Patti','Dabbi','Paan','Kinara','Sitaray','Pann','Tikona','Chaukor','Lakeerein','Dhanak','Phool','Kiran','Hukam','Leheriya','Ajrak','Panna','Pankhay','Ullu','Chunri','Mehrab','Shola','Teer','Par','Morpankh','Do Rang','Taj','Lehr','Nagina','Zanjeer','Qainchi','Suraj','Truck Phool','Sher','Kinari','Dumdaar'];
// every pattern: d holds the colours A B C D, the outline G and the cutting tools; f = 1 for winged kites
const ART=[
 ({f,A,B,C,D,P,V,U,S,T,O,R})=>{if(f){V(C,.4,.8);T(1,()=>{R(C,-1,-1,1,1);for(const x of[-.2,0,.2])P(B,starP(x,.27+Math.abs(x)*-.15,.045))});P(B,moonP(-.01,-.13,.165));P(B,starP(.095,-.2,.055))}else{U(C,.68,.68,1.4,1.4);P(B,moonP(-.015,-.075,.195));P(B,starP(.115,-.165,.066))}},
 ({f,A,B,C,R,U,V,T})=>{if(f){R(B,0,-1,1,1);T(1,()=>{R(B,-1,-1,0,1);R(A,0,-1,1,1)});V(C,0,.03)}else{U(B,-.4,.5,1.4,1.4);U(C,-.4,.47,1.4,.53)}},
 ({f,B,C,D,O,S,U,V,T,P})=>{if(f){V(C,0,.055);S(s=>{O(B,s*.3,-.125,.14,.125);O(C,s*.3,-.125,.09,.08);O(D,s*.3,-.125,.045)});T(1,()=>S(s=>{P(C,lf(s,.07,.13,.4,.4,.075,.03));O(B,s*.33,.215,.045)}))}else{U(C,.5,.5,1.4,1.4);S(s=>{O(B,s*.2,-.12,.088);O(D,s*.2,-.12,.043)})}},
 ({f,B,C,R,O,U,T,G,P})=>{if(f){T(1,()=>{R(B,-1,-1,1,1)});R(C,-1,G.ws-.06,1,G.ws);P(B,discP(0,G.top-.02,.2,.13))}else{R(C,-1,G.wy-.125,1,G.wy+.135);R(B,-1,G.wy-.095,1,G.wy+.105);U(C,-.4,-.4,.2,.2)}},
 ({f,B,C,U,V,T,R})=>{const n=f?5:4,E=(i,s)=>i<=0?-.4:i>=n?1.4:i/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i+j&1)U(B,E(i),E(j),E(i+1),E(j+1),.5);if(f){V(C,.33,.8);T(1,()=>{V(C,.3,.8)})}},
 ({f,B,C,D,P,V,U,S,T,K,G})=>{if(f){V(C,.3,.8);T(1,()=>S(s=>P(B,leafP(0,.12,s*.34,.42,.07,.03))));P(B,heartP(0,-.09,.27));K(C,.012,QP([0,-.17],[0,.05]))}else{U(C,-.4,-.4,.16,.16);U(C,.84,-.4,1.4,.16);U(C,-.4,.84,.16,1.4);P(B,heartP(0,-.03,.36));K(C,.013,QP([0,-.13],[0,.15]));S(s=>K(C,.01,QP([0,.05],[s*.085,-.05])))}},
 ({f,B,C,K,U,G,P,O})=>{G.parts.slice(0,2).forEach(p=>K(C,.215,p));G.parts.slice(0,2).forEach(p=>K(B,.15,p));if(f){P(C,starP(0,-.13,.1,8,.55));O(B,0,-.13,.032)}else{U(C,.34,.34,.66,.66);U(B,.41,.41,.59,.59)}},
 ({f,B,C,P,T,R,U})=>{if(f){T(1,()=>R(C,-1,-1,1,1));P(B,starP(0,-.12,.17));for(const s of[-1,1]){P(B,starP(s*.33,-.12,.075));P(B,starP(s*.2,.27,.05))}}else{P(B,starP(0,-.055,.225));for(const[x,y,r]of[[-.31,-.06,.042],[.31,-.06,.042],[-.17,.17,.042],[.17,.17,.042],[0,.31,.036],[0,-.36,.036]])P(C,starP(x,y,r))}},
 ({f,B,C,U,T,R,P,G})=>{if(f){T(1,()=>R(B,-1,-1,1,1));P(C,QP([0,-.2],[.4,.13],[-.4,.13]));P(B,QP([0,-.135],[.32,.13],[-.32,.13]))}else{U(C,.44,.44,1.4,1.4);U(B,.5,.5,1.4,1.4)}},
 ({f,B,C,U,S,P,T})=>{if(f){S(s=>{P(B,QP([s*.62,-.36],[s*.17,-.1],[s*.62,.16]));P(C,QP([s*.7,-.2],[s*.36,-.1],[s*.7,0]))});T(1,()=>P(B,QP([0,.1],[.26,.5],[-.26,.5])))}else{U(B,-.4,-.4,.38,.38);U(B,.62,.62,1.4,1.4);U(C,.62,-.4,1.4,.38);U(C,-.4,.62,.38,1.4)}},
 ({f,B,C,D,U,R,T,V,O,P})=>{if(f){R(B,-1,-1,0,1);T(1,()=>{R(C,-1,-1,0,1);R(B,0,-1,1,1)});P(D,starP(0,-.12,.09,4,.5))}else{U(B,.5,-.4,1.4,.5);U(B,-.4,.5,.5,1.4);U(C,.5,.5,1.4,1.4)}},
 ({f,B,C,V,T,D})=>{V(B,.045,.115);V(C,.16,.23);V(B,.275,.345);V(C,f?.42:.39,.8);if(f)T(1,()=>{V(C,.36,.8)})},
 ({f,A,B,C,D,U})=>{[B,C,D,A,B,C].forEach((c,i)=>U(c,.13+i*.125,.13+i*.125,1.4,1.4,.6))},
 ({f,B,C,P,O,S,T,R,G})=>{const F=(x,y,r,n=8)=>{for(let i=0;i<n;i++){const a=i*TAU/n;P(B,leafP(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,r*.17),.6)}O(C,x,y,r*.27)};if(f){T(1,()=>R(B,-1,-1,1,1));F(0,-.13,.17);S(s=>F(s*.33,-.12,.1,6))}else{S(s=>{O(B,s*G.wx,G.wy,.16);O(C,s*G.wx,G.wy,.1)});F(0,-.05,.23)}},
 ({f,B,C,P,O,T,R,G})=>{const y=f?G.ws:G.wy,n=f?9:16;for(let i=0;i<n;i++){const a=f?Math.PI*(1+(i+.0)/n):i*TAU/n,b=a+(f?Math.PI:TAU)/n/2;P(B,QP([0,y],[Math.cos(a)*1.3,y+Math.sin(a)*1.3],[Math.cos(b)*1.3,y+Math.sin(b)*1.3]),.5)}if(f){T(1,()=>R(C,-1,-1,1,1));O(C,0,y,.13)}else O(C,0,y,.105)},
 ({f,A,B,C,P,O,V,S,T,U})=>{if(f){V(C,0,.2);S(s=>P(C,U.d(s*.36,-.1,.05,.075)));T(1,()=>V(B,.2,.8));P(B,spadeP(0,-.13,.27))}else{O(C,0,-.055,.265);P(B,spadeP(0,-.07,.33))}},
 ({f,B,C,Z,T,R})=>{for(let i=0;i<9;i++)Z(i%2?C:B,-.55+i*.135,.058,.085,.5);if(f)T(1,()=>{R(C,-1,-1,1,1);Z(B,.27,.058,.085)})},
 ({f,A,B,C,D,U,O,P})=>{const n=6;for(let i=-1;i<=n;i++)for(let j=-1;j<=n;j++){const u=i/n,v=j/n,q=1/n;U((i+j)%2?B:D,u+q*.12,v+q*.12,u+q*.88,v+q*.88,0);U(A,u+q*.3,v+q*.3,u+q*.7,v+q*.7,0);U(C,u+q*.42,v+q*.42,u+q*.58,v+q*.58,0)}U(C,-.4,.425,1.4,.575);U(C,.425,-.4,.575,1.4);U(A,-.4,.445,1.4,.555,0);U(A,.445,-.4,.555,1.4,0);U(C,.36,.36,.64,.64);U(B,.4,.4,.6,.6)},
 ({f,B,C,D,V,P,U,S,T,R,G})=>{V(C,0,.17);V(B,0,.14);for(const y of f?[-.24,-.02,.2,.34]:[-.25,-.03,.19])P(C,U.d(0,y,.06,.075));if(f){S(s=>P(B,leafP(s*.6,-.32,s*.6,.16,.13)))}else S(s=>P(B,QP([s*.6,-.3],[s*.36,G.wy],[s*.6,.25])))},
 ({f,B,C,A,O})=>{const u=.19;for(let j=6;j>=-5;j--)for(let i=-4;i<=4;i++){const x=i*u+(j&1?u/2:0),y=j*u*.5;O(C,x,y,u*.56,u*.56,.5);O(A,x,y,u*.47,u*.47,0);O(B,x,y-.004,u*.3,u*.3,0)}},
 ({f,A,B,C,D,O,P,S,U,G})=>{const y=f?-.12:-.1;P(B,QP([-.62,-.62],[0,y+.02],[.62,-.62]));P(B,discP(0,.3,.2,.2));for(let j=0;j<4;j++)for(let i=-2;i<=2;i++){const x=(i+(j&1?.5:0))*.082,y=.165+j*.075;if(Math.hypot(x,y-.27)<.155)P(C,QP([x-.026,y],[x+.026,y],[x,y+.045]),.4)}S(s=>{O(C,s*.155,y,.142);O(B,s*.155,y,.105);O(D,s*.155,y,.062);O('#fff',s*.155-.02,y-.024,.017,.017,0)});P(C,QP([-.045,y+.075],[.045,y+.075],[0,y+.185]))},
 ({f,A,B,C,D,O,K,G,P})=>{G.parts.slice(0,2).forEach(p=>K(B,.13,p));const L=G.at;for(let i=-1;i<9;i++)for(let j=-1;j<9;j++){const[x,y]=L((i+.5)/8,(j+.5)/8);O((i+j)%2?B:C,x,y,.017,.017,0)}P(B,starP(0,f?-.12:-.03,.15,8,.72));P(C,starP(0,f?-.12:-.03,.105,8,.72));O(B,0,f?-.12:-.03,.04)},
 ({f,B,C,D,P,S,V,T,R,O})=>{if(f){V(B,.36,.8);P(B,archP(.23,-.34,.13));P(C,archP(.155,-.23,.13));T(1,()=>{R(B,-1,-1,1,1);for(const x of[-.24,-.08,.08,.24])P(C,archP(.055,.19,.6))});P(B,starP(0,-.02,.06,8,.55))}else{S(s=>P(B,QP([s*.62,-.32],[s*.33,-.03],[s*.62,.26])));P(B,archP(.255,-.34,.6));P(C,archP(.175,-.215,.6));P(B,starP(0,.03,.085,8,.55));O(C,0,.03,.022)}},
 ({f,B,C,P,G,T,R})=>{const b=G.bot+.03,h=[-.36,-.24,-.12,.02];for(const i of[3,-3,2,-2,1,-1,0]){const a=Math.abs(i),X=i*(f?.165:.14),Y=(f?-.33:-.36)+a*(f?.075:.115);P(B,leafP(i*.035,b,X,Y,.075+a*.004,.075-a*.004))}for(const i of[3,-3,2,-2,1,-1,0]){const a=Math.abs(i),X=i*(f?.125:.105),Y=-.12+a*.085;P(C,leafP(i*.03,b,X,Y,.042))}},
 ({f,B,C,D,U,V,T,R})=>{U(B,.19,.19,1.4,1.4);U(C,.31,.31,1.4,1.4);if(f)T(1,()=>{R(B,-1,-1,1,1)});V(D,0,.03)},
 ({f,B,C,D,P,S,U,V,T,G,K})=>{if(f){S(s=>{const w=(a,b,c)=>{const p=new Path2D();p.moveTo(s*a,-.6);p.bezierCurveTo(s*(a+.02),-.3,s*(b-.04),-.16,s*b,.2);p.lineTo(s*.9,.2);p.lineTo(s*.9,-.6);p.closePath();P(c,p)};w(.18,.36,C);w(.23,.41,B)});T(1,()=>S(s=>{P(C,lf(s,.04,.12,.4,.44,.09,.02));P(B,lf(s,.1,.1,.52,.38,.08,.02))}))}else{S(s=>{P(C,lf(s,.02,.40,.60,-.10,0,.15));P(B,lf(s,.02,.42,.58,-.04,0,.085))});U(C,-.4,-.4,.24,.24);U(B,-.4,-.4,.17,.17)}},
 ({f,A,B,C,D,P,O,G})=>{const b=G.bot-.02;for(const i of[2,-2,1,-1,0]){const a=i*(f?.52:.42),l=(f?.62:.68)-Math.abs(i)*(f?.035:.085),x=Math.sin(a),y=-Math.cos(a);P(A,leafP(0,b,x*l*1.06,b+y*l*1.06,.128));P(i&1?D:B,leafP(0,b,x*l*1.02,b+y*l*1.02,.112));O(C,x*l*.76,b+y*l*.76,.074);O(i&1?B:D,x*l*.75,b+y*l*.75,.049);O(C,x*l*.735,b+y*l*.735,.02)}},
 ({f,A,B,C,R,O,P,G,K})=>{const y=f?-.12:-.03,r=f?.17:.19;R(B,0,-1,1,1);O(C,0,y,r+.02);const h=(s,c)=>{const p=new Path2D();p.arc(0,y,r,s>0?-Math.PI/2:Math.PI/2,s>0?Math.PI/2:Math.PI*1.5);p.closePath();P(c,p,0)};h(-1,B);h(1,A);O(A,-.075,y,.032,.032,0);O(B,.075,y,.032,.032,0)},
 ({f,B,C,D,P,O,U,T,R,V,G})=>{const y=f?-.03:-.1;if(f){T(1,()=>R(B,-1,-1,1,1));V(C,.44,.8)}else U(C,.62,.62,1.4,1.4);P(B,QP([-.27,y+.09],[-.3,y-.12],[-.15,y-.03],[0,y-.2],[.15,y-.03],[.3,y-.12],[.27,y+.09]));P(C,QP([-.262,y+.052],[.262,y+.052],[.258,y+.074],[-.258,y+.074]));for(const[x,q]of[[-.3,-.12],[0,-.2],[.3,-.12]])O(C,x,y+q,.03);for(const x of[-.15,0,.15])O(D,x,y+.018,.02)},
 ({f,B,C,W})=>{W(B,-.24,.085);W(C,-.03,.085);W(B,.18,.085);W(C,.36,.085)},
 ({f,A,B,C,D,U})=>{U(B,.13,.13,.87,.87);U(C,.235,.235,.765,.765);U(A,.33,.33,.67,.67);U(D,.42,.42,.58,.58)},
 ({f,A,B,C,V,P,O,S,U})=>{V(C,0,.105);V(B,0,.085);for(let i=0;i<6;i++){const y=-.36+i*.145;P(i%2?A:C,U.d(0,y,.042,.056),.5)}S(s=>{for(const x of[.21,.3])P(x>.25?C:B,(()=>{const p=new Path2D();p.rect(s*x-.016,-1,.032,2);return p})())});if(f)S(s=>P(B,discP(s*.62,-.08,.13,.2)))},
 ({f,B,C,U,O})=>{U(C,.375,-.4,.625,1.4);U(B,.41,-.4,.59,1.4);U(C,-.4,.375,1.4,.625);U(B,-.4,.41,1.4,.59);U(C,.41,.41,.59,.59)},
 ({f,B,C,P,O,T,R,S})=>{const y=f?-.115:-.04,r=f?.12:.13,n=14;if(f)T(1,()=>R(B,-1,-1,1,1));for(let i=0;i<n;i++){const a=i*TAU/n,q=.13,k=r*(i%2?1.55:1.95);P(B,QP([Math.cos(a-q)*r*1.04,y+Math.sin(a-q)*r*1.04],[Math.cos(a)*k,y+Math.sin(a)*k],[Math.cos(a+q)*r*1.04,y+Math.sin(a+q)*r*1.04]),.6)}O(B,0,y,r);O(C,0,y,r*.76)},
 ({f,A,B,C,D,P,O,S,T,R,K,G})=>{const y=f?-.12:-.045;G.parts.slice(0,2).forEach(p=>K(B,.11,p));S(s=>{P(B,leafP(s*.16,y,s*.42,y+.0,.055));P(C,leafP(s*.19,y,s*.37,y,.026))});O(B,0,y,.17);O(C,0,y,.145);for(let i=0;i<8;i++){const a=i*TAU/8+.39;O(i%2?D:B,Math.cos(a)*.082,y+Math.sin(a)*.082,.04,.04,.4)}O(A,0,y,.05);if(!f){P(C,heartP(0,.23,.1));P(B,leafP(0,-.4,0,-.25,.035))}},
 ({f,B,C,P,S,O,G})=>{const L=f?[[-.27,.5,.1],[-.15,.36,.12],[-.02,.33,.12],[.21,.4,.1],[.33,.36,.1]]:[[-.27,.3,.1],[-.14,.38,.13],[-.0,.36,.14],[.13,.28,.11],[.25,.2,.09]];S(s=>{for(const[y,l,q]of L)P(B,leafP(s*.66,y-.02,s*(.52-l*.98+.0),y+.03,.036,.028))});for(const[y,w]of[[-.32,.09],[-.24,.13]])P(B,leafP(-w,y+.035,w,y+.035,-.05,.018));P(C,U3(0,f?.27:.2,.05,.07))},
 ({f,A,B,C,D,R,U,V,T,P,G})=>{const w=f?.10:.115,e=f?.0:.115;if(f){T(0,()=>{for(const[c,o]of[[B,0],[C,.075],[A,.135]])P(c,half(G.top-.2+o*1.25,[[.30,G.top-.13+o,.62,G.top+.05+o*1.2,.8,G.wy+.05+o],[.8,1],[0,1]]))});T(1,()=>{R(B,-1,-1,1,1);V(C,0,.07)});V(D,0,.035)}else{U(C,w,w,1.5,1.5);U(A,w+.07,w+.07,1.5,1.5);const[x,y]=G.at(w+.07,w+.07);V(D,0,.045)}},
 ({f,A,B,C,D,R,U,V,T,P,G,S})=>{if(f){T(1,()=>R(B,-1,-1,1,1));V(C,.27,.8)}else{const y=G.wy+.05;P(B,QP([0,y-.03],[.34,1],[-.34,1]));P(C,QP([0,y+.13],[.18,1],[-.18,1]))}}
];
const U3=(x,y,a,b)=>QP([x,y-b],[x+a,y],[x,y+b],[x-a,y]);
// ---------- the paper: soft folds that run out from every tied corner, one light map per shape
const _pm={};
function folds(sh,v,N=320){const key=sh+'_'+v+'_'+N;if(_pm[key])return _pm[key];const G=GEO[sh],r=seeded(sh*131+v*37+11),H=new Float32Array(N*N),px=FRM/N;
 const A=G.an.map(([x,y])=>({x,y,o:[[2,1],[5,.62],[8,.42],[13,.3]].map(([f,w])=>[f+(r()*2|0),r()*TAU,w*(.6+r()*.8)]),L:.12+r()*.08,k:.5+r()*.5}));
 const C=Array.from({length:3},(_,i)=>{const a=(i%2?1:-1)*(.4+r()*.7)+(i>1?Math.PI/2:0);return[Math.cos(a),Math.sin(a),(r()-.5)*.5,.4+r()*.6]});
 const M=[[4,.55],[9,.34],[19,.17],[41,.07]].map(([c,a])=>{const w=c+3;return{c,a,w,v:Array.from({length:w*w},()=>r()*2-1)}});
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)*px-FRM/2,y=(j+.5)*px-OY;let h=0;
  for(const a of A){const dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy)+1e-4;if(d>.9)continue;const t=Math.atan2(dy,dx);let s=0;for(const[f,p,w]of a.o)s+=Math.sin(t*f+p)*w;h+=s*a.k*Math.min(d,.1)*Math.exp(-d/a.L)*.115}
  for(const[cx,cy,o,k]of C){const d=Math.abs(x*cx+y*cy-o);if(d<.08)h-=Math.exp(-d*90)*.0007*k}
  for(const m of M){const u=i/N*m.c,w=j/N*m.c,a=u|0,b=w|0;let f=u-a,g=w-b;f=f*f*(3-2*f);g=g*g*(3-2*g);const q=b*m.w+a;h+=((m.v[q]*(1-f)+m.v[q+1]*f)*(1-g)+(m.v[q+m.w]*(1-f)+m.v[q+m.w+1]*f)*g)*m.a*.0048}
  h-=.085*x*x+.02*y*y;H[j*N+i]=h}
 return _pm[key]={H,N};const mk=()=>{const c=cvs(N,N,()=>{}),g=c.getContext('2d');return{c,g,d:g.createImageData(N,N)}},D=mk(),W=mk(),e=(x,y)=>H[clamp(y,0,N-1)*N+clamp(x,0,N-1)];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const gx=(e(i+1,j)-e(i-1,j))/(2*px),gy=(e(i,j+1)-e(i,j-1))/(2*px),s=(gx*.6+gy*.8)/Math.hypot(gx,gy,1),q=(j*N+i)*4;
  D.d.data.set([44,8,66,Math.min(115,Math.max(0,s)*470)],q);W.d.data.set([255,251,240,Math.min(95,Math.max(0,-s)*330)],q)}
 D.g.putImageData(D.d,0,0);W.g.putImageData(W.d,0,0);return _pm[key]={D:D.c,W:W.c}}
const shade=(c,k)=>'#'+[1,3,5].map(i=>Math.round(clamp(parseInt((HEX[c]||c).slice(i,i+2),16)*k,0,255)).toString(16).padStart(2,'0')).join('');
function ink(g,c){if(c[0]==='#')return c;const q=g.createLinearGradient(-.5,-.45,.45,.5);(c==='gold'?['#8f5c05','#ffd95e','#c98a12','#fff2b8','#b87a0a','#ffd34f','#8f5c05']:['#7d8796','#f4f8ff','#a3aebf','#ffffff','#8d98a9','#e6edf8','#7d8796']).forEach((s,i)=>q.addColorStop(i/6,s));return q}
// scissors and glue: flat pieces of paper; where two pieces meet they overlap a little (g.seam)
function tools(g,k,G,S){const p=k.p||k.c,[A,B,C]=p,D=p[3]||(A===INK.k?INK.r:INK.k),wx=G.fam?.555:G.wx,t=G.fam?-.42:G.top,h=(G.fam?.02:G.wy)-t,at=(u,v)=>[(u-v)*wx,t+(u+v)*h],m=g.seam;
 const cut=(c,f,n)=>{g.save();g.fillStyle=g.strokeStyle=HEX[c]||c;f(g);g.restore();if(m&&n){m.save();m.globalCompositeOperation='destination-out';m.fillStyle=m.strokeStyle='rgba(0,0,0,.75)';f(m);m.restore()}};
 const P=(c,q,n=1)=>{cut(c,t=>t.fill(q),n);if(m&&n){m.save();m.lineWidth=.0085;m.strokeStyle='#fff';m.stroke(q);m.restore()}},R=(c,x,y,X,Y,n)=>P(c,QP([x,y],[X,y],[X,Y],[x,Y]),n);
 const line=(c,w,n,f)=>{const d=t=>{t.lineJoin='miter';t.lineCap='butt';t.lineWidth=w;t.beginPath();f(t);t.stroke()};cut(c,d,1);if(m){m.save();m.strokeStyle='#fff';d(m);m.globalCompositeOperation='destination-out';m.lineWidth=w-.012;m.beginPath();f(m);m.stroke();m.restore()}};
 G.at=at;const U=(c,a,b,x,y,n)=>P(c,QP(at(a,b),at(x,b),at(x,y),at(a,y)),n);U.d=U3;
 return{g,G,f:G.fam,A,B,C,D,P,R,U,V:(c,a,b)=>a?(R(c,a,-1,b,1),R(c,-b,-1,-a,1)):R(c,-b,-1,b,1),O:(c,x,y,r,q=r,n=1)=>P(c,discP(x,y,r,q),n),S:f=>{f(1);f(-1)},T:(i,f)=>{if(!G.fam)return;for(const q of m?[g,m]:[g]){q.save();q.clip(G.parts[i])}f();for(const q of m?[g,m]:[g])q.restore()},
  K:(c,w,q)=>line(c,w,1,t=>t.stroke(q)),
  Z:(c,y,w,a,n)=>line(c,w,n,t=>{for(let i=-5;i<=5;i++)t[i>-5?'lineTo':'moveTo'](i*.15,y+(i&1?a:0))}),
  W:(c,y,w)=>line(c,w,1,t=>{for(let x=-.7;x<=.7;x+=.02)t[x>-.7?'lineTo':'moveTo'](x,y+Math.sin(x*TAU/.44)*.045)})}}
let paperArt=(g,k,G,d)=>{d.R(d.A,-1,-1,1,1,0);ART[k.st](d)};
// one sheet of handled tissue: sharp little creases, fibres (tiles by mirroring)
let _cr;function crumple(){if(_cr)return _cr;const N=384,r=seeded(77),H=new Float32Array(N*N),F=new Float32Array(N*N),L=[];
 for(let i=0;i<120;i++){const a=r()*TAU,big=i<16;L.push([Math.cos(a),Math.sin(a),r()*N,r()*N,big?30+r()*60:7+r()*22,(big?.95:.5)*(.35+r()*.9)*(r()<.5?-1:1),big?70+r()*110:16+r()*46])}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){let h=0;for(const[c,s,x,y,w,a,l]of L){let dx=i-x,dy=j-y;dx-=N*Math.round(dx/N);dy-=N*Math.round(dy/N);const u=Math.abs(dx*c+dy*s);if(u>w)continue;const v=(dx*s-dy*c)/l;if(v>1||v<-1)continue;const q=1-v*v;h+=(1-u/w)*(1-u/w)*q*q*a*w*.05}H[j*N+i]=h}
 for(let k=0;k<2600;k++){let x=r()*N,y=r()*N,a=r()*TAU;const n=10+r()*26,v=(r()-.45)*.17;for(let i=0;i<n;i++){a+=(r()-.5)*.5;x+=Math.cos(a);y+=Math.sin(a);F[((y%N+N)%N|0)*N+((x%N+N)%N|0)]+=v}}
 for(let i=0;i<N*N;i++)F[i]+=(r()-.5)*.09;return _cr={N,H,F}}
const _kc={},G22=(()=>{const t=new Float32Array(256);for(let i=0;i<256;i++)t[i]=Math.pow(i/255,2.2);return t})(),OUT=(()=>{const t=new Uint8ClampedArray(4097);for(let i=0;i<4097;i++)t[i]=255*Math.pow(i/4096,1/2.2)+.5;return t})();
function kiteCanvas(k,S=256,N=320){const key=k.id+'_'+S;return _kc[key]||(_kc[key]=drawKite(k,S,N))}
// a kite as the eye sees it against the light: sun through thin paper, creases, seams, hem, thread and bamboo
function drawKite(k,S,N){const G=GEO[k.sh],U=S/FRM,p=k.p||k.c,r=seeded((k.id|0)*97+5),at=q=>{q.setTransform(U,0,0,U,S/2,U*OY);q.lineJoin='round'},lay=f=>cvs(S,S,q=>{at(q);f(q)}),pix=c=>c.getContext('2d').getImageData(0,0,S,S).data;
 let sm;const seam=lay(q=>{sm=q}),foil=p.some(c=>HEX[c]);
 const art=lay(q=>{q.seam=sm;const d=tools(q,k,G,S);paperArt(q,k,G,d);if(G.fam)d.P(d.D,G.parts[2]);if(k.sh===8)d.P(p[4]||d.D,half(.262,[[.232,.262],[.262,.3,.262,.33,.246,.36],[.17,.425,.08,.46,0,.47]]))});
 // the sheet's outline, cut by hand
 const shape=lay(q=>{G.parts.forEach(p=>q.fill(p))}),tl=lay(q=>{q.lineCap='round';tail(q,k,G,r,S)});
 // R hem (doubled paper), G bamboo behind, B bamboo in front
 const chips=[],frame=lay(q=>{q.fillStyle='#000';q.fillRect(-1,-1,2,2);q.globalCompositeOperation='lighter';const st=(c,w,f)=>{q.strokeStyle=c;q.lineWidth=w;q.lineCap='round';q.beginPath();f(q);q.stroke()};
  (G.rim||G.parts).forEach(p=>{st('rgb(110,0,0)',.036,t=>{});q.stroke(p);q.strokeStyle='rgb(145,0,0)';q.lineWidth=.007;q.stroke(p)});
  const bow=G.fam?t=>{t.moveTo(-G.wx+.012,G.wy);t.quadraticCurveTo(0,G.top-.19,G.wx-.012,G.wy)}:t=>{t.moveTo(-G.wx+.008,G.wy);t.bezierCurveTo(-G.wx*.62,G.top+(G.wy-G.top)*.30,-.12,G.top+(G.wy-G.top)*.30,0,G.top+(G.wy-G.top)*.30);t.bezierCurveTo(.12,G.top+(G.wy-G.top)*.30,G.wx*.62,G.top+(G.wy-G.top)*.30,G.wx-.008,G.wy)};
  for(const[w,c]of[[.030,'rgb(0,34,0)'],[.018,'rgb(0,60,0)'],[.0085,'rgb(0,150,0)']])st(c,w,bow);if(G.fam&&k.sh!==7)for(const[w,c]of[[.026,'rgb(0,34,0)'],[.0085,'rgb(0,150,0)']])st(c,w,t=>{t.moveTo(-G.wx*.76,G.ws);t.lineTo(G.wx*.76,G.ws)});
  for(const[w,c,o]of[[.034,'rgb(0,46,0)',.006],[.0125,'rgb(0,0,120)',0],[.0085,'rgb(0,0,70)',-.0012],[.0035,'rgb(0,0,65)',-.0026]])st(c,w,t=>{t.moveTo(o,G.top+.004);t.lineTo(o,G.bot-.004)})});
 const ch=(x,y,a,w,h,c)=>chips.push([x,y,a,w,h,c]),q4=Math.PI/4;if(G.fam){ch(0,G.top+.07,0,.022,.016,p[2]);if(k.sh!==7)ch(0,G.ws,0,.02,.015,p[1]);ch(0,G.bot-.05,0,.018,.014,p[2])}else{const y=G.top+(G.wy-G.top)*.30;ch(0,y,0,.022,.017,p[2]);ch(0,y+(G.bot-y)*.62,0,.017,.03,p[1]);ch(G.wx-.034,G.wy,0,.012,.018,p[2]);ch(.034-G.wx,G.wy,0,.012,.018,p[2])}
 const chip=lay(q=>chips.forEach(([x,y,a,w,h,c])=>{q.save();q.translate(x,y);q.rotate(a+(r()-.5)*.12);q.fillStyle=HEX[c]||c;q.fillRect(-w,-h,w*2,h*2);q.restore()}));
 const A=pix(art),M=pix(shape),E=pix(seam),B=pix(frame),C=pix(chip),T=pix(tl),out=cvs(S,S,()=>{}),g=out.getContext('2d'),I=g.createImageData(S,S),O=I.data,F=folds(k.sh,(k.id|0)%3,N||320),cr=crumple(),n=cr.N,ca=Math.cos(k.id*1.7),sa=Math.sin(k.id*1.7),ox=(k.id*53)%n,oy=(k.id*131)%n,cs=n*1.05/S;
 const H=(x,y)=>{const u=x/S*F.N-.5,v=y/S*F.N-.5,i=u<0?0:u>F.N-2?F.N-2:u|0,j=v<0?0:v>F.N-2?F.N-2:v|0,a=u-i,b=v-j,q=j*F.N+i;return(F.H[q]*(1-a)+F.H[q+1]*a)*(1-b)+(F.H[q+F.N]*(1-a)+F.H[q+F.N+1]*a)*b},cc=(x,y,t)=>{const X=x*cs,Y=y*cs,u=((X*ca-Y*sa+ox)%n+n)%n,v=((X*sa+Y*ca+oy)%n+n)%n,i=u|0,j=v|0,a=u-i,b=v-j,i1=(i+1)%n,j1=(j+1)%n;return(t[j*n+i]*(1-a)+t[j*n+i1]*a)*(1-b)+(t[j1*n+i]*(1-a)+t[j1*n+i1]*a)*b};
 const Hh=new Float32Array(S*S),kc=.0135;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const q=y*S+x;if(M[q*4+3]||T[q*4+3])Hh[q]=H(x,y)*.95+cc(x,y,cr.H)*kc}
 const e=S/FRM/2,Lx=-.36,Ly=-.52,Lz=.78;
 for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++){const q=y*S+x,i=q*4,m=M[i+3]/255,tt=T[i+3]/255;if(m+tt<.004)continue;
  let gx=(Hh[q+1]-Hh[q-1])*e,gy=(Hh[q+S]-Hh[q-S])*e;if(gx>1.2||gx<-1.2||gy>1.2||gy<-1.2)gx=gy=0;const nl=1/Math.sqrt(1+gx*gx+gy*gy),X=(x/S-.5)*FRM,Y=y/U-OY,fb=cc(x,y,cr.F);
  let R=G22[A[i]],Gg=G22[A[i+1]],Bb=G22[A[i+2]];{const l=(R+Gg+Bb)/3,w=.018+.11*l;R=R*(1-w)+w*.62;Gg=Gg*(1-w)+w*.60;Bb=Bb*(1-w)+w*.56}const lay2=C[i+3]/255;if(lay2>0){R=R*(1-lay2)+G22[C[i]]*lay2;Gg=Gg*(1-lay2)+G22[C[i+1]]*lay2;Bb=Bb*(1-lay2)+G22[C[i+2]]*lay2}
  // light through the sheet: bright near the sun, dimmer where paper is doubled
  const thru=Math.max(0,(Lz-gx*Lx*1.5-gy*Ly*1.5)*nl),d2=(X+.10)*(X+.10)+(Y+.16)*(Y+.16),glow=1.18-.95*d2,dbl=1-.46*(E[i+3]/255)-.40*(B[i]/255)-.42*lay2,tr=Math.max(0,thru*1.46*glow*dbl*(1+fb)),
   up=.5-.5*gy*nl,re=.17+.20*up+.10*nl*(1+gx*.8),sp=Math.pow(Math.max(0,(.80*nl+(-gx*.42-gy*.42)*nl*1.6)),16)*.020+(foil?Math.pow(Math.max(0,.6+gx*1.9-gy*1.4),8)*.16:0),
   bk=B[i+1]/255,fr=B[i+2]/255,dk=1-.66*bk;
  let a=(Math.pow(R,1.16)*tr+R*re)*dk+sp,b=(Math.pow(Gg,1.16)*tr+Gg*re)*dk+sp,c=(Math.pow(Bb,1.16)*tr+Bb*re)*dk+sp*.95;
  if(fr>0){const w=Math.min(1,fr*2.2),l=.35+fr*.9;a=a*(1-w)+.36*l*w;b=b*(1-w)+.22*l*w;c=c*(1-w)+.10*l*w}
  let al=m;if(tt>0){const o=tt*(1-m*.0),z=(.55+.75*thru)*(1+fb*1.5),a1=G22[T[i]]*z,b1=G22[T[i+1]]*z,c1=G22[T[i+2]]*z,w=m>0&&G.tail!=='patta'&&k.sh!==2?tt*(1-m):tt*(1-m);a=(a*m+a1*w)/(m+w||1);b=(b*m+b1*w)/(m+w||1);c=(c*m+c1*w)/(m+w||1);al=Math.min(1,m+w)}
  if(a>.72)a=.72+.28*(1-Math.exp((.72-a)*3.2));if(b>.72)b=.72+.28*(1-Math.exp((.72-b)*3.2));if(c>.72)c=.72+.28*(1-Math.exp((.72-c)*3.2));O[i]=OUT[a*4096|0];O[i+1]=OUT[b*4096|0];O[i+2]=OUT[c*4096|0];O[i+3]=al*255+.5}
 g.putImageData(I,0,0);return out}
function tail(g,k,G,r,S){const p=k.p||k.c,c=p[4]||p[3]||(p[0]===INK.k?INK.r:INK.k),y0=G.bot;
 const tuft=(x,y,n,len,sp,w=.0062)=>{for(let i=0;i<n;i++){const u=(i/(n-1)*2-1)*(1-.12*r()),l=len*(.84+.2*r())*(1-.16*u*u);g.strokeStyle=shade(c,.62+.62*r());g.lineWidth=w;g.beginPath();g.moveTo(x+u*.006,y);g.bezierCurveTo(x+u*sp*.55,y+l*.22,x+u*sp*1.05,y+l*.55,x+u*sp*(.92+.2*r()),y+l);g.stroke()}g.fillStyle=shade(c,.5);g.beginPath();g.ellipse(x,y+.004,.013,.011,0,0,TAU);g.fill()};
 if(G.tail==='phundna')tuft(0,y0-.004,46,.17,.05);if(G.tail==='jhalar')tuft(0,y0-.012,90,.15,.085);
 if(G.tail==='pari'){g.lineCap='butt';for(const s of[-1,1])for(const[o,l,q]of[[.06,.19,p[1]],[.11,.24,c]]){g.save();g.shadowColor='rgba(25,5,40,.35)';g.shadowBlur=S*.004;g.strokeStyle=ink(g,q);g.lineWidth=.026;g.beginPath();g.moveTo(s*o*.8,y0-.05);g.bezierCurveTo(s*(o+.05),y0+l*.2,s*(o-.05),y0+l*.6,s*(o+.035),y0+l-.03);g.stroke();g.restore()}tuft(0,y0-.01,30,.15,.036)}
 if(G.tail==='patta'){const Y=y0-.075,R=.215,a=.8,e=Math.PI/2,P=(t,q=1)=>[Math.cos(t)*R*q,Y+Math.sin(t)*R*q],f=new Path2D();f.moveTo(0,Y);f.lineTo(...P(e-a));f.arc(0,Y,R,e-a,e+a);f.closePath();
  const L=cvs(S,S,q=>{const U=S/FRM,n=9;q.setTransform(U,0,0,U,S/2,U*OY);q.fillStyle=ink(q,c);q.fill(f);q.globalCompositeOperation='source-atop';
   for(let i=0;i<n;i++){const u=e-a+2*a*i/n,v=e-a+2*a*(i+1)/n,h=q.createLinearGradient(...P(u),...P(v));h.addColorStop(0,'rgba(30,0,45,.42)');h.addColorStop(.45,'rgba(255,250,240,.28)');h.addColorStop(1,'rgba(30,0,45,.1)');q.fillStyle=h;q.fill(QP([0,Y],P(u,1.05),P(v,1.05)))}
   const h=q.createRadialGradient(0,Y,R*.2,0,Y,R);h.addColorStop(0,'rgba(20,0,30,.45)');h.addColorStop(.45,'rgba(20,0,30,.06)');h.addColorStop(.94,'rgba(255,255,255,.05)');h.addColorStop(1,'rgba(20,0,30,.35)');q.fillStyle=h;q.fill(f)});g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(L,0,0);g.restore()}}
// ---------- the catalogue: name | shape, pattern | paper colours (base, main, accent, nose or patta, tassel)
const CATALOG=`Neela Chand|50|bwyry;Laal Baadshah|6s|rykk;Jamni Aankh|02|vywk;Hari Patti|03|gwryr;Kesri Split|51|okyr;Gulabi Chand|60|pwvkv;Sabz Guddi|1g|hwek;Dabbi Guddi|14|rwkk;Gulabi Pari|27|qpwvp;Aasmani Pari|2o|swbyb;Kesri Tukkal|3b|owgke;Kaali Tukkal|3i|kyrry;Zard Kup|4e|yrkkr;Feroza Kup|4v|twvvy;Dabbi Gudda|54|vylk;Raat Sitara|57|nywys;Paan Patang|65|wrgkg;Akhal Tukkal|3z|tkoko
Surkh Lahori|08|rykk;Sabz Lahori|0a|gwyk;Neela Lahori|58|bywkr;Kesri Lahori|09|okyk;Jamni Lahori|5o|vqyn;Gulabi Lahori|51|pkyk;Zard Lahori|0c|yrkwk;Feroza Lahori|5u|tywkr;Safed Lahori|0o|wrbkr;Siyah Lahori|52|kyrkr;Chambeli|1d|wyogg;Motia|0l|wgyeg;Raat ki Rani|67|nwuku;Surajmukhi|5x|syzkg;Kanwal|2n|tqpwp;Nargis|1x|gwoyw
Gainda|0y|yorgg;Sosan|6p|uvykv;Lala|0n|kroyr;Yasmin|17|wpypp;Gul-e-Daudi|0d|mwylw;Kachnar|2c|pqwvu;Bulbul|6a|kwrrr;Maina|62|kywko;Tota|5p|hrgyr;Chakor|0b|cokrr;Shaheen|6z|xknkn;Baaz|5k|yokkr;Bagla|1g|wsbkb;Chirya|5a|owkkr;Fakhta|68|xwbkw;Lalmuniya|1l|rwykw;Papiha|6r|nowkr;Kunj|33|wnrkr;Mor Pankh|5q|bgytg;Zamurrad|0u|ghwyy;Moti|1d|xwqpp;Heera|06|swbwb;Akeek|49|royky;Pukhraj|5e|yowkr
Marjan|2t|owpkp;Feroza Takht|3m|tywvv;Lajward|67|byssy;Sang-e-Marmar|0r|wkxkk;Kehruba|4i|oykky;Subh-e-Basant|5c|lopvp;Dopehar|0e|ywokr;Chandni|60|nwiiw;Kehkashan|57|kwuvu;Bijli|3g|kywyy;Toofan|6t|nwsks;Badal|1t|swwbb;Dhanak|5c|roygb;Shabnam|0l|twqvw;Ghata|6b|nxwkx;Aandhi|3t|oyrkk;Surmai Shaam|5a|vonyk;Sitara-e-Subh|27|swypy;Kheer|1i|wyrgg;Halwa|58|owkrr
Barfi|3a|whpkg;Gulab Jamun|4r|mqwkw;Samosa|09|ygrkg;Pakora|54|oykkk;Nihari|5n|royky;Kachori|1u|yrwkr;Rasmalai|2d|ygwoo;Sheer Khurma|67|cgpkp;Sohan Halwa|3u|ygokr;Doodh Patti|4t|cowko;Chana Chaat|0a|rygwk;Shakarkandi|59|mopyk;Gajar Halwa|1a|owgkg;Imli|68|mykkr;Aloo Bukhara|2l|mpyyq;Sharbat|4c|pwoky;Shalimar Bagh|5y|gwpyr;Sheesh Mahal|6h|iwbkn;Hazuri Bagh|1m|hwgrr;Kashmiri Darwaza|3m|rywkk
Delhi Darwaza|5m|bywrr;Akbari Mandi|4b|ygrkr;Mall Road|0v|kywyy;Baradari|6m|twykk;Chauburji|26|swyrr;Minar|5o|ewyry;Shahi Qila|3a|rcmkk;Androon Shehr|14|okykk;Jahangir|5s|vyrkr;Noor Jahan|2s|pywvy;Dhol|0w|rywkk;Sitar|47|nyoky;Tabla|1r|kwrrw;Bansuri|6v|hyekk;Shehnai|3v|rywkk;Ghungroo|5j|yowkr;Qawwali|5h|eywry;Bhangra|0c|pyobk;Luddi|4a|tpyky;Mela|1c|sypwr
Gilli Danda|0w|ywrrr;Kanche|1l|nsyys;Latoo|4u|rywkk;Shatranj|54|wkkkr;Kabaddi|6a|rwbkb;Pithu Garam|3d|yrbkb;Kokla Chhapaki|2a|uvyyy;Barf Paani|6g|swbkb;Tanga|5f|yrkkr;Charpai|1h|yworr;Matka|4g|owkkr;Surahi|2m|swbyb;Lalten|0m|kyory;Phulkari|3y|pyogg;Ajrak|5h|rwnnw;Khussa|6y|mayky;Mehndi|4y|gyowk;Kashida|1g|wrbbr;Rilli|0y|bwryy;Chikan|1l|wqssq
Patakha|3n|kyrry;Phuljhari|67|kypyp;Hawai|5n|nyooy;Jugnu|47|klhyl;Basant Bahar|5c|yphsp;Peela Rumal|18|ywook;Hara Bhara|0p|hygkg;Toota Tara|57|vwyyq;Chhatri|6e|pwvkv;Pehelwan|3r|okyrk
Rangrez|0g|pytvv;Khwab|7d|uvyky;Naqqash|0y|twrvr;Jharoka|7m|owrkk;Zari Gota|8l|maykk;Kundan|7u|ryaky;Mehrab|8m|nywrr;Minakari|8j|bwyyr;Banarsi|7l|payvk;Jamawar|8h|vyqkk;Lehnga|8o|pywvv;Shisha Kaari|8h|kwiip;Kalamkari|7y|crnkn;Block Print|8h|wbrkr;Sindhi Topi|8w|rwkkw;Multani Tile|7h|wbsnb;Hala Kaashi|8y|bwssw;Peshawari|7b|mwyky;Chitrali|8c|wrkgk;Balochi Doch|8g|ryokk
Swati Shawl|8g|kpyyp;Khaddar|8i|cronr;Karandi|7i|wmrkm;Gulkari|7d|pywkw;Sozni|8l|xmrrm;Tilla|7z|kayyy;Ullu Baba|8k|oykkr;Cheeta Ankh|7z|okwky;Kala Jadu|8k|kwrrw;Bijli Ghar|8g|ykwkr;Titli Rani|7p|syvkp;Malka|7s|vyqkq;Nawabzada|7o|eywyk;Shehzori|72|okyky;Laal Qila|8m|rwykk;Rangoli|7x|pyovy;Teej|8q|gpywp;Neela Kanwal|7n|bqpkp;Sunehri Shaam|8e|aorkr;Meena Bazaar|7c|pygtk`;
const SWAP={5:9,12:24,13:27,14:23,17:4,18:3,20:0,21:11,22:9,23:37,25:36,26:37,28:36,33:27,34:24,35:36,15:0,16:11,19:4};
const hex3=p=>[0,1,2].map(i=>HEX[p[i]]||p[i]);
const KITES=CATALOG.split(/[;\n]/).map((s,i)=>{const[n,k,c]=s.split('|'),sh=+k[0],r=i<2?0:i%10<4?0:i%10<7?1:i%10<9?2:3,b=FEEL[sh],p=[...c].map(q=>INK[q]);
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
