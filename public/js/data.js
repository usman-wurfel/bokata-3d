// Game data: scenes, kites, strings, reels, outfits, campaign, mohallas
const L=(en,ur)=>(SAVE.lang==='en'?en:ur);
const DEF={lang:'ur',coins:300,xp:0,kite:0,own:[0,1],str:0,strs:[0],reel:0,reels:[0],fit:0,fits:[0],stars:{},career:0,coll:{},
 st:{cuts:0,home:0,lost:0,wins:0,games:0,best:0,streak:0},troph:{},scene:0,mode:'bots',diff:0,bots:4,end:'t2',
 day:0,dayAt:'',gift:0,ms:null,sound:1,music:1,gfx:1,size:1,spin:0,sway:1,steer:1,swipe:0,lefty:0,taught:0,name:'Aap'};
let SAVE=JSON.parse(JSON.stringify(DEF));
try{const s=JSON.parse(localStorage.getItem('bokata3d')||'null');if(s)SAVE={...SAVE,...s,st:{...DEF.st,...s.st}}}catch(e){}
function save(){try{localStorage.setItem('bokata3d',JSON.stringify(SAVE))}catch(e){}}

const SCENES=[
 {n:'Lahore Rooftops',top:'#1c66c8',mid:'#56a8ea',hor:'#d3eaf8',sun:[-.42,.62,-.75],sc:'#fff6dc',amb:.9,b:['#f0dcb8','#e8c79c','#f7ead0','#e3b58a'],f:'minar'},
 {n:'Androon Shaam',top:'#3a4fa0',mid:'#ef8f6a',hor:'#ffd98a',sun:[.35,.22,-1],sc:'#ffc27a',amb:.78,b:['#e8b08a','#dc9a78','#f0c6a0','#cf8a70'],f:'domes'},
 {n:'Subah Minar',top:'#3f8fd6',mid:'#9fd2ee',hor:'#ffeeda',sun:[.6,.42,-.7],sc:'#ffeccb',amb:.92,b:['#f6e3c6','#ecd0a8','#fbf1dd','#e6c19a'],f:'minar'},
 {n:'Karachi Sahil',top:'#1377c0',mid:'#5cc0e4',hor:'#e4f6f2',sun:[-.6,.62,-.55],sc:'#ffffff',amb:.95,b:['#fbf8ee','#dff0ec','#fbe6cf','#e8eff2'],f:'sea'},
 {n:'Margalla Hills',top:'#2473c4',mid:'#7cc3ea',hor:'#e6f3ea',sun:[-.4,.7,-.6],sc:'#fffaea',amb:.92,b:['#f8f1e4','#ebdfca','#fbf6ea','#dccdb2'],f:'hills'},
 {n:'Multan Dopahar',top:'#3687cc',mid:'#a8d6e2',hor:'#fbe6b8',sun:[.1,.85,-.5],sc:'#fff4d0',amb:.95,b:['#edc592','#f3d6a8','#e4b07c','#f6e2be'],f:'domes'},
 {n:'Sarson ke Khet',top:'#2a83d2',mid:'#86ccf0',hor:'#fff4cc',sun:[-.5,.62,-.6],sc:'#fff7d8',amb:.95,b:['#efc79c','#e6b488','#f6dcb8','#dba67c'],f:'fields'},
 {n:'Peshawar Bazaar',top:'#3468b0',mid:'#c3c0cc',hor:'#ffe3b0',sun:[.7,.4,-.6],sc:'#ffe2b0',amb:.85,b:['#e2b48a','#eccaa0','#d2a07a','#f3dcb6'],f:'hills'},
 {n:'Hunza Valley',top:'#1c60b8',mid:'#74b8ec',hor:'#f0f8fc',sun:[-.3,.72,-.65],sc:'#ffffff',amb:.92,b:['#e6d6c0','#d8c6ac','#f0e5d2','#cbb698'],f:'snow'},
 {n:'Barsaat',top:'#4f6a7e',mid:'#93a9b6',hor:'#d6dfe0',sun:[0,.8,-.5],sc:'#e6eef2',amb:.9,b:['#c9ab98','#d6bca8','#bb9c8c','#e0cdb8'],f:'domes',rain:1},
 {n:'Basant ki Raat',top:'#0b1236',mid:'#28387a',hor:'#a5668a',sun:[-.3,.55,-.8],sc:'#b9c8ff',amb:.62,b:['#8a7698','#9a84a2','#74648c','#a88f9e'],f:'minar',night:1},
 {n:'Eid ki Raat',top:'#091c36',mid:'#175069',hor:'#5fae9e',sun:[.35,.5,-.8],sc:'#cdf6ea',amb:.62,b:['#64888c','#749a9c','#567c84','#86aca6'],f:'domes',night:1}
];

const RAR=[['Aam','Common','#8fa3ad'],['Khaas','Rare','#1e8fd5'],['Nayab','Epic','#c2267e'],['Shahi','Legendary','#e79a00']];
const STR=[{n:'Saada Dor',cut:1,st:1,p:0,c:'#ff3f97'},{n:'Teen Taar',cut:1.1,st:1.05,p:250,c:'#ffd61f'},{n:'Panda Manjha',cut:1.15,st:1.15,p:600,c:'#59e06b'},{n:'Kala Manjha',cut:1.3,st:1.1,p:1100,c:'#1b1a22'},{n:'Sheesha Dor',cut:1.4,st:1.2,p:2000,c:'#ffffff'},{n:'Ustad Manjha',cut:1.5,st:1.35,p:3500,c:'#ff5a1f'}];
const REEL=[{n:'Purani Charkhi',k:1,d:1,m:90,p:0,c:'#b07a4a'},{n:'Lakri Pinna',k:1.1,d:1.05,m:96,p:300,c:'#d08c3c'},{n:'Peetal Charkhi',k:1.18,d:1.12,m:102,p:800,c:'#e7b93c'},{n:'Steel Charkhi',k:1.28,d:1.2,m:108,p:1600,c:'#b9c6cf'},{n:'Shahi Charkhi',k:1.4,d:1.3,m:115,p:3000,c:'#e0457b'}];
const RANKS=[['Naya',0],['Shagird',150],['Dor Baaz',450],['Gali ka Hero',1000],['Chhat ka Raja',2000],['Mohalla Champion',3600],['Hawa ka Dost',6000],['Ustad',9500],['Khalifa',14000],['Basant ka Badshah',20000]];
const rankOf=x=>{let i=0;while(i<RANKS.length-1&&x>=RANKS[i+1][1])i++;return i};
const BOTN=['Bilal','Hamza','Imran','Kashif','Salman','Usman','Danish','Faizan','Ahsan','Zeeshan','Waqas','Shani'];
const BOTC=['#8b5cf6','#17b890','#2f8ff0','#ff7f50','#d3c11d','#ff62b0','#38c8e8','#a4d13a','#ffa52e'];
const DIFF=[['Easy','Asaan'],['Normal','Normal'],['Hard','Mushkil']];
const ENDS={t2:['2 minutes','2 minute'],t3:['3 minutes','3 minute'],t5:['5 minutes','5 minute'],f5:['First to 5','Pehle 5 cut'],f10:['First to 10','Pehle 10 cut'],un:['No limit','Bina limit']};
// goal: c = cuts, h = kites home, w = finish first, s = streak
const CH=['Pehli Chhat','Androon Gali','Sahil ki Hawa','Pahari Muqabla','Raat ka Basant','Ustadon ka Aasman'];
const LV=[[0,'c',1,2,0],[0,'c',3,3,0],[6,'b',1,3,0],[1,'c',4,4,0],[1,'h',2,4,1],[2,'b',2,4,1],[3,'c',5,5,1],[3,'s',2,5,1],[5,'b',2,5,1],[4,'h',3,5,1],[7,'c',6,6,1],[8,'b',2,6,1],[10,'c',6,6,1],[9,'s',3,6,2],[10,'b',3,6,2],[11,'h',4,7,2],[5,'c',8,7,2],[11,'b',3,8,2]]
 .map((a,i)=>({i,sc:a[0],g:a[1],q:a[2],b:a[3],d:a[4],ch:i/3|0}));
const goalTxt=(g,q)=>({c:L(`Cut ${q} kites`,`${q} patangein kaato`),h:L(`Bring home ${q} kites`,`${q} patangein ghar lao`),b:L(`Cut the boss ${q} time${q>1?'s':''}`,`Boss ki patang ${q} dafa kaato`),w:L('Finish first','Pehle number par aao'),s:L(`${q} cuts in a row`,`Lagataar ${q} cut`)})[g];
const MOH=[['Gawal Gali',0,0,2],['Mochi Mohalla',1,0,2],['Sahil Colony',3,1,2],['Pahari Para',4,1,3],['Bazaar Chowk',7,2,3],['Shahi Mohalla',10,2,3]];
const MISS=[['cuts',5,'Cut 5 kites','5 patangein kaato',90],['home',2,'Bring home 2 kites','2 patangein ghar lao',90],['games',3,'Play 3 matches','3 match khelo',60],['wins',1,'Win a match','1 match jeeto',100],['cuts',10,'Cut 10 kites','10 patangein kaato',160],['home',4,'Bring home 4 kites','4 patangein ghar lao',150]];
const TROPH=[['cuts',1,'Pehla Bo Kata'],['cuts',25,'Qainchi'],['cuts',100,'Sau Cut'],['home',10,'Lootera'],['home',50,'Loot ka Badshah'],['wins',1,'Pehli Jeet'],['wins',20,'Chhat ka Sultan'],['streak',3,'Hat-trick'],['streak',5,'Toofan Mail'],['games',50,'Pakka Patangbaaz']];
const DAYP=[50,80,100,120,150,200,0];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
