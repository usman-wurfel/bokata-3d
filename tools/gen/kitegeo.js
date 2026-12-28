// New outlines, drawn from real Lahori kites. Kite units: about 1 wide, nose up, y grows down.
class Rec{constructor(){this.p=[];this.c=null}moveTo(x,y){this.c=[x,y];this.p.push([x,y])}lineTo(x,y){const[a,b]=this.c,n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/.02));for(let i=1;i<=n;i++)this.p.push([a+(x-a)*i/n,b+(y-b)*i/n]);this.c=[x,y]}
 bezierCurveTo(a,b,c,d,x,y){const[X,Y]=this.c;for(let i=1;i<=28;i++){const t=i/28,u=1-t;this.p.push([u*u*u*X+3*u*u*t*a+3*u*t*t*c+t*t*t*x,u*u*u*Y+3*u*u*t*b+3*u*t*t*d+t*t*t*y])}this.c=[x,y]}
 quadraticCurveTo(a,b,x,y){const[X,Y]=this.c;this.bezierCurveTo(X+(a-X)*2/3,Y+(b-Y)*2/3,x+(a-x)*2/3,y+(b-y)*2/3,x,y)}closePath(){}}
globalThis.Path2D=globalThis.Path2D||Rec;
const half=(t,S,p=new Path2D())=>{const R=[];let x=0,y=t;p.moveTo(0,t);for(const s of S){s.length<3?p.lineTo(...s):p.bezierCurveTo(...s);R.push([x,y,s]);[x,y]=s.slice(-2)}for(const[a,b,s]of R.reverse())s.length<3?p.lineTo(-a,b):p.bezierCurveTo(-s[2],s[3],-s[0],s[1],-a,b);p.closePath();return p};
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
module.exports={GEO};
if(require.main===module)require('fs').writeFileSync('maps/geo.json',JSON.stringify(GEO.map(g=>({...g,parts:g.parts.map(p=>p.p),patta:g.patta?g.patta.p:null}))));
