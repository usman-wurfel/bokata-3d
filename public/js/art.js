// Small helpers that every other file uses
const TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v;
function seeded(s){return()=>{s=(s*16807+11)%2147483647;return(s&0xfffffff)/0x10000000}}
function cvs(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
