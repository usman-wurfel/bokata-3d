// After any change to public/k or public/w: new version marks, so that browsers fetch the new pictures.   node tools/stamp.js [https://address]
const fs=require('fs'),path=require('path'),crypto=require('crypto'),P=path.join(__dirname,'../public');
const mark=d=>{const h=crypto.createHash('sha1');for(const f of fs.readdirSync(path.join(P,d)).sort())h.update(f).update(fs.readFileSync(path.join(P,d,f)));return h.digest('hex').slice(0,8)};
const f=path.join(P,'index.html');let s=fs.readFileSync(f,'utf8').replace(/window\.KV="[^"]*"/,`window.KV="${mark('k')}"`).replace(/window\.WV="[^"]*"/,`window.WV="${mark('w')}"`);
s=s.replace(/window\.WL="[^"]*"/,`window.WL="${fs.readdirSync(path.join(P,'w')).filter(f=>/^(sky|far|mid|tow|floor|own)_.*\.webp$/.test(f)&&!/_s\.webp$/.test(f)).map(f=>f.slice(0,-5)).sort().join(' ')}"`);
if(process.argv[2])s=s.replace(/(og:image" content=")[^"]*(\/og\.jpg)/,`$1${process.argv[2]}$2`);fs.writeFileSync(f,s);console.log(s.match(/window\.KV[^<]*/)[0]);
