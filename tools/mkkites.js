// Draws every shop kite once, in full size, and saves small and large pictures: node mkkites.js <folder> <ids>
const fs=require('fs'),os=require('os'),vm=require('vm'),path=require('path'),{spawn}=require('child_process');
function shop(){const{createCanvas,Path2D}=require('@napi-rs/canvas'),SAVE={own:[],mine:null};
 const c={Path2D,Math,Float32Array,Uint8ClampedArray,Uint8Array,Int16Array,console,SAVE,L:(a,b)=>b,TAU:Math.PI*2,cvs:(w,h,f)=>{const c=createCanvas(w,h);f(c.getContext('2d'),w,h);return c},seeded:s=>()=>{s=(s*16807+11)%2147483647;return(s&0xfffffff)/0x10000000},clamp:(v,a,b)=>v<a?a:v>b?b:v};
 vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,'../public/js/kites.js'),'utf8')+';globalThis.X={KITES,MINE,drawKite}',c);return{...c.X,cvs:c.cvs}}
const names=(dir,id)=>[`${dir}/b${id}.webp`,`${dir}/${id}.webp`];
// a few kites for each helper, so that its memory is given back before the next few
function part(dir,ids){const{KITES,drawKite,cvs}=shop();for(const k of KITES){if(!ids.includes(k.id))continue;const b=drawKite(k,1024,640),q=(s,z)=>cvs(z,z,g=>{g.imageSmoothingQuality='high';g.drawImage(s,0,0,z,z)}),[B,S]=names(dir,k.id);fs.writeFileSync(B,b.toBuffer('image/webp',88));fs.writeFileSync(S,q(q(b,512),384).toBuffer('image/webp',90))}}
if(require.main===module&&process.argv[3])part(process.argv[2],process.argv[3].split(',').map(Number));
module.exports=async(dir,n=Math.max(1,Math.min(8,os.cpus().length)))=>{fs.mkdirSync(dir,{recursive:true});const{KITES,MINE}=shop(),todo=KITES.map(k=>k.id).filter(i=>i!==MINE&&!names(dir,i).every(f=>fs.existsSync(f))),jobs=[];while(todo.length)jobs.push(todo.splice(0,10));
 await Promise.all(Array.from({length:n},async()=>{while(jobs.length){const ids=jobs.shift();await new Promise((ok,no)=>spawn(process.execPath,[__filename,dir,ids.join()],{stdio:'inherit'}).on('exit',(c,s)=>c||s?no(Error('kite pictures failed: '+ids+' '+(s||c))):ok()))}}))};
