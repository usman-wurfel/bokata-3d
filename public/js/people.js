// The people: real bodies in shalwar kameez (made from MakeHuman, CC0), light meshes with bones
const FITS=[{n:'Rafay',a:'#f6f1e6',v:'#1f5a4c',k:{s:0,h:0,m:1}},{n:'Chacha Meeru',a:'#ffc62e',v:'#a8321f',p:120,k:{s:1,h:3,b:1,cap:'#f4f0e4'}},{n:'Babar',a:'#4fa3e3',v:'#4fa3e3',l:'#e9f2fa',nv:1,p:120,k:{s:0,h:0,band:'#e0322b'}},{n:'Hania',a:'#f0609e',v:'#fff',l:'#ffe066',nv:1,p:120,k:{s:2,h:1,w:'#ffd34d'}},{n:'Tariq Ustad',a:'#8d8478',v:'#3d2b22',p:250,k:{s:1,h:3,b:1,g:1,cap:'#e9e3d2'}},{n:'Jugnu',a:'#1f9a4a',v:'#1f9a4a',l:'#1a1a22',nv:1,p:120,k:{s:3,h:2,g:2}},{n:'Shehryar',a:'#fff1f4',v:'#d1175a',p:250,pagg:'#e83e8c',k:{s:0,h:0,m:1}},
 {n:'Mahnoor',a:'#7a4fd0',v:'#fff',l:'#efe6ff',nv:1,p:120,k:{s:2,h:2,w:'#c9a8ff'}},{n:'Sultan Khan',a:'#7c1d2f',v:'#e7b93c',p:450,pagg:'#ffcf3f',k:{s:1,h:0,b:1}},{n:'Kala Shah',a:'#23232b',v:'#c9a03c',p:250,k:{s:3,h:2,m:1,g:2}},{n:'Chhotu',a:'#ffb400',v:'#2c63b8',p:120,k:{s:0,h:0,z:.7}},{n:'Pinky',a:'#ff6fa8',v:'#fff',l:'#fff',nv:1,p:120,k:{s:2,h:1,w:'#ffe066',z:.66}},{n:'Nano Bi',a:'#a9c7bd',v:'#fff',l:'#f4f4ee',nv:1,p:250,k:{s:2,h:3,w:'#f7f5ee',g:1}},{n:'Dulha Raja',a:'#fbf3df',v:'#c9a03c',p:450,pagg:'#c8202f',k:{s:0,h:0,m:1,haar:1}},
 {n:'Gul Khan',a:'#6f8f5a',v:'#5a3b28',p:120,k:{s:2,h:1,b:1,cap:'#b89a6a'}},{n:'Sassi',a:'#c8202f',v:'#fff',l:'#1a1a22',nv:1,p:120,k:{s:1,h:0,w:'#1fa39a'}},{n:'Doctor Sahab',a:'#e8eef2',v:'#51606e',p:120,k:{s:2,h:3,g:1,m:1}},{n:'Billu Barber',a:'#f28c1e',v:'#1a1a22',p:120,k:{s:1,h:1,m:1,band:'#1a1a22'}},{n:'Baji Rukhsana',a:'#0f8f86',v:'#fff',l:'#dff2ee',nv:1,p:120,k:{s:0,h:0,w:'#0c5f5a',g:1}},{n:'Kaptaan',a:'#0b6b3a',v:'#f6f1e6',p:250,k:{s:2,h:1,b:1,band:'#fff'}}];
FITS.forEach(f=>f.p=f.p||0);
SAVE.me=SAVE.me||{a:'#2c63b8',v:'#ffc62e',l:'#f6f1e6',k:{s:0,h:0,m:1}};const SELF=FITS.length;
function setSelf(){FITS[SELF]={n:L('My flier','Mera Khilari'),p:0,...SAVE.me};if(!SAVE.fits.includes(SELF))SAVE.fits.push(SELF)}setSelf();
const PLAYER={s:0,h:0,m:1},SKIN=['#9a6a48','#7f5135','#ad7a56','#694026'],BN={};
// which body wears it: woman, child, turban, cap, waistcoat, plain
const bodyOf=f=>{const k=f.k||{};return k.z&&k.z<.95?'bacha':k.w?'baji':k.h===1&&!k.b&&!k.m?'larki':f.pagg||k.b&&k.cap?'baba':k.cap?'topi':f.nv?'saada':'munda'};
const PEOPLE={ready:0,geo:{}};
async function loadPeople(){const[j,b]=await Promise.all([fetch(WURL('people.json')).then(r=>r.json()),bin('people.bin')]);j.bones.forEach((n,i)=>BN[n]=i);PEOPLE.par=j.par;
 for(const m of j.m){let o=m.o;const V=m.v,p=new Int16Array(b,o,V*3);o+=V*6;o+=(4-o%4)%4;const n=new Int8Array(b,o,V*4);o+=V*4;const si=new Uint8Array(b,o,V*4);o+=V*4;const sw=new Uint8Array(b,o,V*4);o+=V*4;const mm=new Uint8Array(b,o,V*4);o+=V*4;const ix=new Uint16Array(b,o,m.t*3),P=new Float32Array(V*3);for(let i=0;i<V*3;i++)P[i]=p[i]/8000;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(n,4,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true));g.setAttribute('mm',new THREE.BufferAttribute(mm,4));g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),2.2);PEOPLE.geo[m.n+(m.lod?'_':'')]={g,j:m.j,hand:m.hand,top:m.top,vest:mm.some((v,i)=>i%4===0&&v===5)?1:0}}
 PEOPLE.ready=1}
// daylight as this roof has it: colours are linear light
const LIT={sun:{value:new THREE.Vector3(-.46,.55,-.69)},sc:{value:new THREE.Color(1.5,1.4,1.2)},sky:{value:new THREE.Color(.5,.6,.75)},gnd:{value:new THREE.Color(.30,.22,.17)},eye:{value:new THREE.Vector3()},dark:{value:.5}};
const SKV=`#include <common>
#include <skinning_pars_vertex>
attribute vec4 mm;varying vec3 vn,vw,vb;varying vec2 vm;varying float va;
float arm(float i){return step(5.5,i)*step(i,8.5)+step(9.5,i)*step(i,12.5);}
void main(){va=dot(vec4(arm(skinIndex.x),arm(skinIndex.y),arm(skinIndex.z),arm(skinIndex.w)),skinWeight);vec3 transformed=position,objectNormal=normal.xyz;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vw=w.xyz;vb=position;vn=mat3(modelMatrix)*objectNormal;vm=vec2(mm.x,mm.y/255.);gl_Position=projectionMatrix*viewMatrix*w;}`;
const SKF=`uniform vec3 pal[7],sun,sc,sky,gnd,eye;uniform float vs;varying vec3 vn,vw,vb;varying vec2 vm;varying float va;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){int k=int(vm.x+.5);float ed=1.;
 // the waistcoat is cut here, along clean lines: hem, armholes and the open front
 if(vs>.5&&(k==3||k==5)){float d=min(min(vb.y-.905,1.45-vb.y),min(.198+max(0.,1.33-vb.y)*1.7-abs(vb.x),.45-va));if(vb.z<.02)d=min(d,abs(vb.x)-.026-max(0.,vb.y-1.25)*.40);if(k==5&&d<0.)discard;if(d>=0.){k=5;ed=smoothstep(.002,.011,d);}}
 vec3 c=pal[0];for(int i=0;i<7;i++)if(i==k)c=pal[i];c*=.55+.45*ed;vec3 n=normalize(vn),v=normalize(eye-vw);if(!gl_FrontFacing)n=-n;float ao=vm.y,cl=k>2?1.:0.;
 float f=ns(vb*vec3(26.,7.,26.))*.6+ns(vb*vec3(70.,22.,70.))*.4;n=normalize(n+cl*.22*(vec3(ns(vb*vec3(18.,4.,18.)),.5,ns(vb*vec3(18.,4.,18.)+9.))-.5));c*=1.+cl*(f-.5)*.22;if(k==1)c*=.7+.8*ns(vb*vec3(90.,14.,90.));
 float l=max(dot(n,sun),0.),u=.5+.5*n.y,rim=pow(1.-max(dot(n,v),0.),3.)*max(dot(sun,-v)*.7+.3,0.)*max(0.,.35+dot(n,sun));
 vec3 q=c*(mix(gnd,sky,u)*ao*(.35+.65*ao)+sc*l*smoothstep(.25,.85,ao))+sc*rim*(k==1?.05:.16)*(.4+c)*ao;if(k==0)q+=c*vec3(.25,.08,.04)*sc*max(0.,.3-abs(dot(n,sun)-.1))*ao;
 q=q/(1.+q*.22);gl_FragColor=vec4(pow(max(q,0.),vec3(1./2.2)),1.);}`;
// one shadow on the floor for each pixel, however many folds cast it
const SHV=`#include <common>
#include <skinning_pars_vertex>
uniform vec3 sun;uniform float fy;varying float vh;void main(){vec3 transformed=position;
#include <skinbase_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);float h=max(0.,w.y-fy);vh=h;w.xyz-=sun*h/max(sun.y,.18);w.y=fy+.012;gl_Position=projectionMatrix*viewMatrix*w;}`;
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
let SHM=null;const _bq=new THREE.Quaternion(),_bv=new THREE.Vector3(),_be=new THREE.Euler();
function person(f,who,near){const o=new THREE.Group(),k=f.k||{},body=who&&who.crowd||bodyOf(f),far=who&&who.pos&&!who.hu&&!who.net&&!who.hm&&!near,S=PEOPLE.geo[body+(far?'_':'')]||PEOPLE.geo[body];o.by=0;o.parts=null;if(!S)return o;
 const col=[SKIN[k.s||0],k.b&&f.pagg?'#8b8680':'#0d0a09','#2a150c',f.a,f.l||f.a,f.v||'#222',f.pagg||k.w||k.cap||k.band||'#eee9dc'].map(lin);if(k.w)col[4]=lin(f.l||f.a);
 const m=new THREE.ShaderMaterial({vertexShader:SKV,fragmentShader:SKF,uniforms:{pal:{value:col},sun:LIT.sun,sc:LIT.sc,sky:LIT.sky,gnd:LIT.gnd,eye:LIT.eye,vs:{value:S.vest}},side:2}),B=S.j.map(()=>new THREE.Bone());PEOPLE.par.forEach((p,i)=>{const a=S.j[i],q=p<0?[0,0,0]:S.j[p];B[i].position.set(a[0]-q[0],a[1]-q[1],a[2]-q[2]);if(p>=0)B[p].add(B[i])});
 const s=new THREE.SkinnedMesh(S.g,m);s.add(B[0]);s.updateMatrixWorld(true);s.bind(new THREE.Skeleton(B));s.frustumCulled=false;o.add(s);o.B=B;o.sk=s;o.hand=new THREE.Vector3(0,1.6,0);o.tip=new THREE.Vector3(S.hand[0][0]-S.j[12][0],S.hand[0][1]-S.j[12][1],S.hand[0][2]-S.j[12][2]-.05);o.tipL=new THREE.Vector3(S.hand[1][0]-S.j[8][0],S.hand[1][1]-S.j[8][1],S.hand[1][2]-S.j[8][2]);o.top=S.top;const z=k.z&&k.z<1?(1.73*(k.z*.5+.42))/S.top:1;o.scale.setScalar(z);o.z0=z;
 if(who&&who.pos)o.position.set(...who.pos);
 // a shadow for everyone on our own roof
 if(who&&who.pos&&Math.hypot(who.pos[0],who.pos[2])<11&&who.pos[1]<.5){SHM=SHM||new THREE.ShaderMaterial({vertexShader:SHV,fragmentShader:'uniform float dark;varying float vh;void main(){gl_FragColor=vec4(.05,.035,.05,dark*(1.-smoothstep(0.,2.6,vh)*.45));}',uniforms:{sun:LIT.sun,fy:{value:0},dark:LIT.dark},transparent:true,depthWrite:false,side:2,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilZPass:THREE.ReplaceStencilOp});const d=new THREE.SkinnedMesh(S.g,SHM);d.bind(s.skeleton,s.bindMatrix);d.frustumCulled=false;d.renderOrder=-1;o.add(d);const c=new THREE.Mesh(geo('blob',()=>new THREE.PlaneGeometry(1.15,1.15).rotateX(-Math.PI/2)),blobMat());c.position.y=.02;c.renderOrder=-1;o.add(c)}
 return o}
const turnB=(b,x,y=0,z=0)=>b.quaternion.setFromEuler(_be.set(x,y,z));
// fliers follow their kite with body, head and hands; pulling is hand over hand, letting out is a loose, running line
function pose(p,f,t,d=.016){if(!p.B)return;const B=p.B,i=f&&f.inp||{},ph=f&&f.ph||0,up=f&&f.out>0?.35:f?clamp(f.alt,-.1,1.5):.5,e=1-Math.exp(-d*6);p.uk=p.uk===undefined?up-.55:p.uk+(up-.55-p.uk)*e;const u=p.uk;if(f)p.rotation.y=wrapA(p.rotation.y+wrapA(-f.az-p.rotation.y)*(1-Math.exp(-d*5)));
 const pull=f&&f.out<=0&&(i.f||i.k)?1:0,let_=f&&f.out<=0&&i.d&&!pull?1:0;p.pu=(p.pu||0)+(pull-(p.pu||0))*(1-Math.exp(-d*9));p.le=(p.le||0)+(let_-(p.le||0))*(1-Math.exp(-d*7));p.go=(p.go||0)+d*(i.k?11:7.5)*p.pu;const c=Math.sin(p.go)*p.pu,s=Math.sin(t*1.3+ph)*.03,j=Math.sin(t*26+ph)*.02*p.le,tg=f?Math.exp(-f.jt*7):0,ln=f?clamp((f.vs||0)*.008,-.08,.08):0;
 turnB(B[0],0,0,ln*.6);turnB(B[1],-.03-u*.05+p.pu*.05,c*.05,ln+s*.4);turnB(B[2],-.03-u*.08+p.pu*.05,c*.08+s,ln*.5);turnB(B[3],-u*.16,0,0);turnB(B[4],-u*.30,s,0);
 turnB(B[10],-u*.42+c*.30-tg*.22-p.le*.18+s,0,0);turnB(B[11],c*.28+tg*.30+p.le*.12,0,0);turnB(B[6],-u*.20-c*.34-p.le*.10,0,0);turnB(B[7],-c*.26+j,0,0);
 p.updateMatrixWorld(true);B[12].localToWorld(p.hand.copy(p.tip))}
// everyone who only watches: they breathe, look about, and jump when a kite is cut
function idle(o,t){const c=Math.max(0,W.cheer),h=c>0?Math.abs(Math.sin(t*8+o.ph))*Math.min(1,c)*.16:0;o.position.y=o.by+h;o.rotation.y=o.ry+Math.sin(t*.35+o.ph)*.12;if(!o.B)return;turnB(o.B[1],Math.sin(t*1.1+o.ph)*.015,Math.sin(t*.5+o.ph)*.05,Math.sin(t*.7+o.ph*2)*.02);turnB(o.B[4],Math.sin(t*.6+o.ph)*.06,Math.sin(t*.43+o.ph*3)*.16,0);turnB(o.B[10],-(c>0?.5+.35*Math.sin(t*11+o.ph):.04*Math.sin(t+o.ph)),0,0);turnB(o.B[6],-(c>0?.5-.35*Math.sin(t*11+o.ph):.04*Math.cos(t+o.ph)),0,0)}
