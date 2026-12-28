// Shared helpers and the drawn textures: building walls, floor tiles, clouds
const TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v;
function seeded(s){return()=>{s=(s*16807+11)%2147483647;return(s&0xfffffff)/0x10000000}}
function cvs(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
// lime-washed walls: soft plaster, small shuttered windows, a painted band at each floor
function wallCanvas(seed,night){const r=seeded(seed*911+7);return cvs(512,512,(g)=>{g.fillStyle='#fbf6ec';g.fillRect(0,0,512,512);
 for(let i=0;i<70;i++){const x=r()*512,y=r()*512,s=30+r()*90,q=g.createRadialGradient(x,y,0,x,y,s),d=r()<.5;q.addColorStop(0,d?'rgba(150,110,70,.07)':'rgba(255,255,255,.22)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-s,y-s,s*2,s*2)}
 if(seed%3===0)for(let y=0;y<512;y+=9){g.fillStyle='rgba(140,90,55,.10)';g.fillRect(0,y,512,1.4);for(let x=(y/9%2)*13;x<512;x+=26)g.fillRect(x,y,1.4,9)}
 for(let f=0;f<4;f++){const Y=f*128;g.fillStyle='rgba(120,80,50,.20)';g.fillRect(0,Y+7,512,3);g.fillStyle='#fffdf7';g.fillRect(0,Y,512,7);
  for(let i=0;i<4;i++){if(r()<.16)continue;const x=i*128+42,y=Y+38,w=44,h=62,t=r(),col=['#2f8f8a','#9a5a33','#4a7fb8','#5f9a5c'][(seed+i*(f+1))%4],arch=(seed+f)%2;
   g.fillStyle='#fffdf7';g.beginPath();if(arch){g.moveTo(x-6,y+h+5);g.lineTo(x-6,y+16);g.quadraticCurveTo(x-6,y-8,x+w/2,y-14);g.quadraticCurveTo(x+w+6,y-8,x+w+6,y+16);g.lineTo(x+w+6,y+h+5)}else g.rect(x-6,y-6,w+12,h+11);g.fill();
   g.fillStyle='rgba(110,70,45,.22)';g.fillRect(x-8,y+h+5,w+16,4);
   const c=night&&t<.55?'#ffd27a':t<.22?'#5b6b78':col;g.save();g.beginPath();if(arch){g.moveTo(x,y+h);g.lineTo(x,y+16);g.quadraticCurveTo(x,y-1,x+w/2,y-6);g.quadraticCurveTo(x+w,y-1,x+w,y+16);g.lineTo(x+w,y+h)}else g.rect(x,y,w,h);g.clip();g.fillStyle=c;g.fillRect(x,y-8,w,h+8);
   if(c===col)for(let k=0;k<13;k++){g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x,y+k*5,w,1.6)}g.fillStyle='rgba(20,20,40,.26)';g.fillRect(x,y-8,w,7);g.fillRect(x+w/2-1,y-8,2,h+8);g.restore()}}
 const q=g.createLinearGradient(0,0,0,512);q.addColorStop(.2,'rgba(90,60,70,0)');q.addColorStop(1,'rgba(90,60,70,.26)');g.fillStyle=q;g.fillRect(0,0,512,512)})}
// our terrace: sun-bleached stone slabs
function floorCanvas(){const r=seeded(33);return cvs(512,512,(g)=>{g.fillStyle='#cbb189';g.fillRect(0,0,512,512);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*128+1.5,y=j*128+1.5,v=r();g.fillStyle=`hsl(${36+v*4},${44+v*8}%,${74+v*5}%)`;g.fillRect(x,y,125,125);
  for(let k=0;k<7;k++){const a=x+r()*125,b=y+r()*125,s=14+r()*40,q=g.createRadialGradient(a,b,0,a,b,s);q.addColorStop(0,r()<.5?'rgba(150,110,70,.10)':'rgba(255,250,235,.20)');q.addColorStop(1,'rgba(255,255,255,0)');g.save();g.beginPath();g.rect(x,y,125,125);g.clip();g.fillStyle=q;g.fillRect(a-s,b-s,s*2,s*2);g.restore()}
  g.fillStyle='rgba(255,252,240,.35)';g.fillRect(x,y,125,2)}})}
// a small clean fair-weather cloud: round heads, flat blue-grey base
function cloudCanvas(seed){const r=seeded(seed*77+5);return cvs(512,256,g=>{const L=[],n=8+(r()*3|0);for(let i=0;i<n;i++){const u=i/(n-1),h=Math.sin(Math.PI*(.12+u*.76));L.push([80+u*352,186-h*(30+r()*26),30+h*(34+r()*20)])}for(let i=0;i<5;i++)L.push([190+r()*140,120-r()*30,34+r()*20]);
 const blob=(x,y,s,c,e)=>{const q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,c);q.addColorStop(e,c);q.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));g.fillStyle=q;g.fillRect(x-s,y-s,s*2,s*2)};
 for(const[x,y,s]of L)blob(x,y,s,'rgba(214,229,245,1)',.72);g.globalCompositeOperation='source-atop';for(const[x,y,s]of L)blob(x-s*.14,y-s*.24,s*.95,'rgba(255,255,255,.95)',.45);
 const b=g.createLinearGradient(0,150,0,214);b.addColorStop(0,'rgba(176,203,232,0)');b.addColorStop(1,'rgba(176,203,232,.75)');g.fillStyle=b;g.fillRect(0,0,512,256);
 g.globalCompositeOperation='destination-out';const d=g.createLinearGradient(0,184,0,216);d.addColorStop(0,'rgba(0,0,0,0)');d.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=d;g.fillRect(0,184,512,72)})}
// the big mosque's front: arches in white inlay on red stone
function mosqueCanvas(night){return cvs(1024,790,g=>{g.fillStyle=night?'#a08aa0':'#d98c6c';g.fillRect(0,0,1024,790);const W='#fff6e6',D=night?'#ffd27a':'#8d4a38',A=(x,b,w,h,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-w,b);g.lineTo(x-w,b-h*.5);g.quadraticCurveTo(x-w,b-h*.86,x,b-h);g.quadraticCurveTo(x+w,b-h*.86,x+w,b-h*.5);g.lineTo(x+w,b);g.fill()};
 g.fillStyle=W;g.fillRect(0,0,1024,14);g.fillRect(0,46,1024,7);for(let x=0;x<1024;x+=32){g.beginPath();g.arc(x+16,30,9,0,7);g.fill()}
 g.fillRect(372,60,280,730);g.fillStyle=night?'#b096ac':'#cf7e5e';g.fillRect(384,72,256,718);A(512,790,104,560,W);A(512,790,92,536,D);
 for(const x of[60,164,268,756,860,964]){A(x,790,40,380,W);A(x,790,32,360,D);g.fillStyle=W;g.fillRect(x-40,340,80,4);A(x,320,26,120,W);A(x,320,20,108,D)}})}
