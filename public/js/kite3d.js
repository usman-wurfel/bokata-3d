// Kites on screen: ready-made pictures, and curved 3D sheets for the sky and the turning kite
const KV=window.KV||'0',kurl=(k,big)=>`k/${big?'b':''}${k.id}.webp?v=${KV}`,shopKite=k=>k.id!==MINE&&typeof k.id==='number';
// painted kites are drawn here; so is any picture that fails to load
const drawn=(k,big)=>kiteCanvas(k,big?720:384,220);
function kErr(i,id){i.onerror=null;i.src=drawn(KITES[id]).toDataURL()}
const kimg=k=>shopKite(k)?`<img class="kt" src="${kurl(k)}" alt="" loading="lazy" decoding="async" onerror="kErr(this,${k.id})">`:`<img class="kt" data-k="${k.id}" src="${drawn(k).toDataURL()}" alt="">`;
const TX={};
function kTex(k,big){const key=k.id+(big?'b':'');let t=TX[key];if(t)return t;t=TX[key]=new THREE.Texture();t.kid=k.id;t.premultiplyAlpha=true;t.anisotropy=8;const put=i=>{t.image=i;t.needsUpdate=true;if(t.then)t.then()};
 if(shopKite(k)){const i=new Image();i.onload=()=>put(i);i.onerror=()=>put(drawn(k,big));i.src=kurl(k,big)}else put(drawn(k,big));return t}
// phones have little picture memory: let go of kites that are no longer on screen
const kDrop=q=>{if(TX[q]){TX[q].dispose();delete TX[q]}};
function kTidy(){const on=new Set([...G.fl,...G.loot].map(o=>''+o.k.id).concat(ROOFK.map(String),V3.m?[V3.m.kite.id+'',V3.m.kite.id+'b']:[]));for(const q in TX)if(!on.has(q))kDrop(q)}
function kForget(id){kDrop(id);kDrop(id+'b');for(const s of[384,720])delete _kc[id+'_'+s]}
// the bow pulls the wings back; the paper bellies a little between the sticks
const FORMS={},relief=(x,y,G)=>{const v=clamp((y-G.top)/(G.bot-G.top),0,1),a=Math.min(1,Math.abs(x)/G.wx);return-.62*x*x-.12*(y-G.wy)*(y-G.wy)-.030*Math.sin(Math.PI*a)*Math.sin(Math.PI*v)-(y>G.bot?.5*(y-G.bot)*(y-G.bot):0)};
function form(sh){if(FORMS[sh])return FORMS[sh];const G=GEO[sh],N=24,P=[],T=[],I=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=i/N,v=j/N,x=(u-.5)*FRM,y=v*FRM-OY;P.push(x,-y,relief(x,y,G));T.push(u,1-v);if(i<N&&j<N){const a=j*(N+1)+i,b=a+N+1;I.push(a,b,a+1,a+1,b,b+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();return FORMS[sh]=g}
// the picture already holds thin paper against the light; the sheet adds what changes in the air:
// it glows when the sun stands behind it, shines when it tips to the sun, and its edges ripple
const SUN={value:new THREE.Vector3(-.38,.55,-.74)},DAY={value:1},SUNB={value:new THREE.Vector3(-.42,.50,-.76)},EYB={value:new THREE.Vector3(0,0,3.05)};
const paper=(t,day,big)=>new THREE.ShaderMaterial({side:2,transparent:true,depthWrite:false,uniforms:{map:{value:t},op:{value:1},sun:big?SUNB:LIT.sun,eye:big?EYB:LIT.eye,day:day||{value:1},tt:W.T||{value:0},fl:{value:.5},ph:{value:0}},vertexShader:`uniform float tt,fl,ph;varying vec2 u;varying vec3 n,w;
void main(){u=uv;vec3 p=position;float a=smoothstep(.12,-.5,p.y)*(.35+.65*smoothstep(.05,.5,abs(p.x))),k=tt*(9.+fl*7.)+ph;float r=sin(p.y*26.+k)+.6*sin(p.x*31.*sign(p.x)-k*1.37);p.z+=a*r*(.0035+.009*fl);vec3 m=normal;m.y-=a*cos(p.y*26.+k)*26.*(.0035+.009*fl)*.8;m.x-=a*cos(p.x*31.*sign(p.x)-k*1.37)*(.1+.18*fl)*sign(p.x)*.5;
vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;n=mat3(modelMatrix)*m;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`uniform sampler2D map;uniform float op,day;uniform vec3 sun,eye;varying vec2 u;varying vec3 n,w;void main(){vec4 t=texture2D(map,u);if(t.a<.004)discard;vec3 c=t.rgb/t.a,m=normalize(n),v=normalize(eye-w);if(dot(m,v)<0.)m=-m;float l=dot(m,sun),th=max(0.,-l),re=max(0.,l),b=.80+.27*th+.20*re+.05*m.y;
c=mix(c*c*.35+c*.65,c,smoothstep(0.,.4,th+re))*b*day;c+=vec3(1.,.97,.88)*pow(max(0.,dot(normalize(sun+v),m)),30.)*.22*day*step(0.,l);gl_FragColor=vec4(min(c,1.),t.a*op);}`});
const STICK=new THREE.MeshBasicMaterial({color:'#a87a44'});
// tani: the two threads that tie the line to the spine
let _tn;function tani(){if(!_tn){const P=[],T=TOW;for(const[y,w]of[[.30,.0032],[-.20,.0032]])for(const[a,b]of[[1,0],[0,1]])P.push(-w*(a||1),y,.004,w,y,.004,T.x,T.y,T.z,-w,y,.004,T.x+w,T.y,T.z,T.x,T.y,T.z);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));_tn=[g,new THREE.MeshBasicMaterial({color:'#d9d2c2',side:2,transparent:true,opacity:.85})]}const m=new THREE.Mesh(..._tn);m.renderOrder=3;return m}
const TOW=new THREE.Vector3(0,.075,.36);
function sticks(k){const G=GEO[k.sh],at=(x,y)=>new THREE.Vector3(x,-y,relief(x,y,G)-.012),tube=(f,r)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:19},(_,i)=>at(...f(i/18)))),36,r,6),STICK),g=new THREE.Group(),h=G.fam?G.top-.19:G.top+(G.wy-G.top)*.12;
 g.add(tube(u=>[0,G.top+.01+(G.bot-G.top-.02)*u],.0075),tube(u=>[G.wx*(2*u-1)*.98,(u*u+(1-u)*(1-u))*G.wy+2*u*(1-u)*h],.006));if(G.fam&&k.sh!==7)g.add(tube(u=>[G.wx*.76*(2*u-1),G.ws],.0065));return g}
function dress(m,k,big){m.kite=k;m.geometry=form(k.sh);m.material.uniforms.map.value=kTex(k,big)}
function kiteMesh(k,big){const m=new THREE.Mesh(undefined,paper(null,big?0:DAY,big));m.material.uniforms.ph.value=rnd(9);dress(m,k,big);m.renderOrder=2;m.rotation.order='ZYX';if(big)m.add(sticks(k));m.add(tani());return m}
const fade=(m,o)=>{m.material.uniforms.op.value=o};
// hang the kite at P with its nose along N, its face to the hand that holds it and a little to you; it leans into the wind and into the turns.
// w = how wildly it tumbles, wag = extra turn of the nose
function placeKite(m,P,N,t,ph,w=0,wag=0,f){const u=m.userData,dt=clamp(t-(u.t??t-.016),.004,.1),q=1-Math.exp(-dt*6);_w.set(EYE.x-P.x,EYE.y-P.y,EYE.z-P.z).normalize();if(f){_s.subVectors(f.h,P).normalize();_w.lerp(_s,.5).normalize()}
 _u.copy(N).addScaledVector(_w,-N.dot(_w));if(_u.lengthSq()<1e-7)_u.set(0,1,0).addScaledVector(_w,-_w.y);_u.normalize();_r.crossVectors(_u,_w);_q.setFromRotationMatrix(_m.makeBasis(_r,_u,_w));
 if(!u.p){u.p=P.clone();u.v=new THREE.Vector3();u.n=_u.clone()}_e.set(0,0,0);const s=_r.dot(u.n);u.w=(u.w||0)+(clamp(s/dt,-6,6)-(u.w||0))*q;u.n.copy(_u);_s.subVectors(P,u.p).divideScalar(dt);if(_s.lengthSq()>900)_s.set(0,0,0);u.v.lerp(_s,q);u.p.copy(P);u.t=t;
 const side=u.v.dot(_r),fwd=u.v.dot(_u),v=u.v.length();m.material.uniforms.fl.value=clamp(.15+v*.075+w,0,1.6);
 _e.set(-.20+Math.sin(t*1.9+ph)*(.05+w*.75)-clamp(fwd*.020,-.16,.24),Math.sin(t*1.25+ph*2)*(.09+w*.8)+clamp(u.w*.11-side*.034,-.5,.5),wag+Math.sin(t*2.3+ph)*.018,'ZYX');m.quaternion.copy(_q).multiply(_p.setFromEuler(_e));m.position.copy(P);if(f){(f.tow=f.tow||new THREE.Vector3()).copy(TOW).multiply(m.scale).applyQuaternion(m.quaternion).add(P)}}
const _e=new THREE.Euler(),_q=new THREE.Quaternion(),_p=new THREE.Quaternion(),_m=new THREE.Matrix4(),_w=new THREE.Vector3(),_u=new THREE.Vector3(),_r=new THREE.Vector3(),_s=new THREE.Vector3();
// the turning kite on the home and Tayyari screens: sways by itself, drag to turn it all the way round
const V3={ry:0,rx:0,free:0,on:0};
function view3(box,k){if(!V3.r){const cv=document.createElement('canvas');cv.id='v3c';const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true}),s=new THREE.Scene(),c=new THREE.PerspectiveCamera(24,1,.1,20);c.position.z=3.05;Object.assign(V3,{r,s,c,cv});let p=null;
  cv.onpointerdown=e=>{p=[e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId)}catch(_){}};cv.onpointermove=e=>{if(!p)return;V3.free=3;V3.ry+=(e.clientX-p[0])*.013;V3.rx=clamp(V3.rx+(e.clientY-p[1])*.01,-1.1,1.1);p=[e.clientX,e.clientY]};cv.onpointerup=cv.onpointercancel=()=>{p=null};V3.held=()=>p}
 box.append(V3.cv);const z=clamp(Math.round((V3.cv.clientWidth||300)*Math.min(3,devicePixelRatio||1)),240,1000);if(V3.z!==z){V3.z=z;V3.r.setPixelRatio(1);V3.r.setSize(z,z,false)}
 if(V3.m){V3.s.remove(V3.m);V3.m.material.dispose();if(V3.m.kite.id!==k.id)kDrop(V3.m.kite.id+'b')}const m=V3.m=kiteMesh(k,1);m.scale.setScalar(1);m.position.y=.065;V3.s.add(m);const t=kTex(k,1);if(!t.image){m.material.uniforms.map.value=kTex(k);t.then=()=>{if(V3.m===m)m.material.uniforms.map.value=t}}
 if(!V3.on){V3.on=1;let l=performance.now();const f=n=>{if(!V3.on||!V3.cv.isConnected){V3.on=0;return}const dt=Math.min(.05,(n-l)/1000);l=n;if(!V3.held()&&(V3.free-=dt)<0){V3.ry=Math.atan2(Math.sin(V3.ry),Math.cos(V3.ry));const e=1-Math.exp(-dt*2);V3.ry+=(Math.sin(n/1500)*.34-V3.ry)*e;V3.rx+=(-.06+Math.sin(n/2100)*.07-V3.rx)*e}const g=V3.tg=(V3.tg||0)*Math.exp(-dt*3.4);V3.m.rotation.set(V3.rx-.22*g,V3.ry,Math.sin(n/1100)*.045+Math.sin(n/42)*.17*g);V3.m.position.y=.065-.05*g;V3.r.render(V3.s,V3.c);if(V3.fr)V3.fr(n);requestAnimationFrame(f)};requestAnimationFrame(f)}}
