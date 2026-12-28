// Puts the finished website together in public/: opens the pictures and stamps index.html.   node build.js [https://address]
// (pictures/ holds them zipped: kites, one zip for each roof, the far views, the people)
const fs=require('fs'),path=require('path'),zlib=require('zlib'),P=path.join(__dirname,'public'),Z=path.join(__dirname,'pictures');
function unzip(file,to){const b=fs.readFileSync(file);let e=b.length-22;while(e>=0&&b.readUInt32LE(e)!==0x06054b50)e--;if(e<0)throw Error('not a zip: '+file);let n=b.readUInt16LE(e+10),p=b.readUInt32LE(e+16),c=0;
 while(n--){const how=b.readUInt16LE(p+10),size=b.readUInt32LE(p+20),full=b.readUInt32LE(p+24),nl=b.readUInt16LE(p+28),xl=b.readUInt16LE(p+30),kl=b.readUInt16LE(p+32),at=b.readUInt32LE(p+42),name=b.toString('utf8',p+46,p+46+nl);p+=46+nl+xl+kl;if(name.endsWith('/'))continue;if(!/^(k|w)\/[\w.-]+$/.test(name))throw Error('unexpected file in '+file+': '+name);
  const s=at+30+b.readUInt16LE(at+26)+b.readUInt16LE(at+28),raw=b.subarray(s,s+size),out=how===8?zlib.inflateRawSync(raw):raw;if(out.length!==full)throw Error('damaged: '+name);fs.mkdirSync(path.dirname(path.join(to,name)),{recursive:true});fs.writeFileSync(path.join(to,name),out);c++}return c}
for(const f of fs.readdirSync(Z).filter(f=>f.endsWith('.zip')).sort())console.log(f,unzip(path.join(Z,f),P));
// older browsers cannot unpack .gz themselves
for(const f of fs.readdirSync(path.join(P,'w')).filter(f=>f.endsWith('.bin.gz')))fs.writeFileSync(path.join(P,'w',f.slice(0,-3)),zlib.gunzipSync(fs.readFileSync(path.join(P,'w',f))));
const need=['w/people.bin.gz','w/people.json','w/roof.bin.gz','w/sky_day.webp','w/floor_day_s.webp','k/0.webp','k/b0.webp','lib/three.min.js','f/anek.woff2'].filter(f=>!fs.existsSync(path.join(P,f)));if(need.length)throw Error('missing: '+need);
require('./tools/stamp.js');
