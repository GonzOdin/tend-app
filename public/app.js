/* ---------- helpers ---------- */
const $=s=>document.querySelector(s), TAU=Math.PI*2;
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const R=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const mk=(w,h)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return[v,v.getContext('2d')]};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const tri=x=>1-Math.abs((((x%1)+1)%1)*2-1);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const today=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const ym=(n,l)=>{const d=new Date(n*864e5);return l?MONL[d.getUTCMonth()]+' '+d.getUTCFullYear():MON[d.getUTCMonth()]+' ’'+String(d.getUTCFullYear()).slice(2)};
const seasonOf=n=>['winter','winter','spring','spring','spring','summer','summer','summer','fall','fall','fall','winter'][new Date(n*864e5).getUTCMonth()];
const rot=n=>-TAU*n/365.25;
const memo=fn=>{const m=new Map();return(...a)=>{const k=a.join('|');if(!m.has(k)){if(m.size>60)m.clear();m.set(k,fn(...a))}return m.get(k)}};

/* ---------- content ---------- */
const T={
 tri:{l:'Triumphant',c:'#ffd35c',p:'The time {n} and I got through __',h:'the winter the heat went out'},
 unr:{l:'Unresolved',c:'#a99be8',p:'The thing I keep meaning to tell {n} is __',h:'I’m sorry I missed your show'},
 fun:{l:'Funny',c:'#ff9d45',p:'{n} and I still laugh about the time __',h:'we got locked on the roof'},
 sec:{l:'Secret',c:'#5b86ff',p:'Something only {n} knows about me is __',h:'where I go when I need quiet'},
 mil:{l:'Milestone',c:'#ffffff',p:'{n} was there when I __',h:'moved into my first place'},
 pet:{l:'Pet',c:'#ff9fbd',p:'The time {n} and I took care of __',h:'the cat who hated everyone'}};
/* ways to start a pet memory. A star keeps its place in this list as `v` (none means the first), so only ever add to the end */
const PETS=[
 [T.pet.p,T.pet.h,x=>`Was just thinking about ${x}.`],
 ['{n}’s pet always __','steals my seat',x=>`Still thinking about how your pet always ${x}.`],
 ['My pet thinks {n} is __','the best lap in town',x=>`My pet still thinks you’re ${x}.`],
 ['{n} and I will never get over __','the dog in the raincoat',x=>`Still not over ${x}.`],
 ['The animal that makes me think of {n} is __','that goose at the park',x=>`Thinking of ${x}, which means thinking of you.`],
 ['{n} and I both miss __','Biscuit, who ate the cake',x=>`Been missing ${x}. I bet you have too.`],
 ['__','Biscuit ate the whole birthday cake',x=>`This came back to me today: ${x}.`]],OWN=6;
const ask=s=>s.ty==='pet'?PETS[s.v]||PETS[0]:[T[s.ty].p,T[s.ty].h];
const say=(s,n)=>ask(s)[0].replace('{n}',n).replace('__',s.x);
const K={b:'#8a5a3c',d:'#4a2c22',o:'#ff9b3d',y:'#ffd35c',g:'#6fb07a',G:'#3f7d56',w:'#fff4dc',r:'#e0563c',p:'#f3a6c0',s:'#b9c6e8',u:'#5b86ff'};
const GIFTS=[
 ['wood','Firewood',3,0,0,'......../..bbbb../.bwbbbb./..dddd../.bbbbbb./bwbbbwbb/.dddddd./........'],
 ['flower','Wildflower',4,0,0,'..pp..../.pyyp.../..pp.p../..g.pyp./..g..p../..gg.g../...ggg../...g....'],
 ['candle','Candle',5,0,0,'...y..../...o..../...y..../..www.../..www.../..www.../.sssss../........'],
 ['mug','Camp mug',6,0,0,'......../......../.rrrrr../.rwwrrr./.rrrr.r./.rrrrrr./.rrrrr../........'],
 ['fern','Fern',10,0,0,'..g..g../g.gg.g.g/.g.gg.g./..gGGg../...GG.../..bbbb../..bddb../...bb...'],
 ['lantern','Lantern',12,0,0,'...ss.../..s..s../.ssssss./.syyyys./.syooys./.syyyys./.ssssss./........'],
 ['photo','Old photograph',15,0,0,'......../bbbbbbbb/bwwwwwwb/bwssoswb/bwGGGGwb/bwwwwwwb/bbbbbbbb/........'],
 ['chair','Camp chair',15,0,0,'.b....b./.brrrrb./.brrrrb./.brrrrb./..rrrrr./..b..b../.b....b./........'],
 ['chimes','Wind chimes',25,2,0,'..bbbb../..s..s../.s.s.s../.s.s.s../.s.s.s../.s...s../.....s../........'],
 ['sign','Carved sign',30,3,0,'......../bbbbbbb./bwwbwbbb/bbbbbbb./...b..../...b..../...b..../..ggg...'],
 ['moon','Moon lantern',40,4,0,'...ss.../..wwww../.ww...../.ww...../.ww...../..wwww../...ss.../...ss...'],
 ['journal','Shared journal',50,0,1,'.uuuuuu./.uyyyyu./.uuuuuu./.uuuuuu./.uuyyuu./.uuuuuu./.wwwwww./.uuuuuu.']];
const GC={wood:[1,0,0],flower:[0,1,0],candle:[0,1,0],mug:[1,1,0],fern:[1,1,0],lantern:[1,0,1],photo:[0,2,0],chair:[3,0,0],chimes:[2,1,1],sign:[3,0,1],moon:[1,2,2],journal:[0,3,3]};
const icon=(c,id,x,y)=>GIFTS.find(g=>g[0]===id)[5].split('/').forEach((r,j)=>[...r].forEach((p,i)=>K[p]&&R(c,x+i,y+j,1,1,K[p])));
/* three things you gather: pine from tending, stardust from memories, embers only from real contact */
const MATN=['pine','stardust','embers'],MATP=['......../..bbbbb./.bbbbbww/bbbbbwbw/bbbbbwww/dddddww./......../........','...yy.../...yy.../yyywwyyy/.yywwyy./..yyyy../.yyyyyy./.yy..yy./.y....y.','...r..../..rr..../..rorr../.rroor../.royor.r/.royyor./.rrooyr./..rrrr..'],MATU=[];
const matImg=i=>{if(!MATU[i]){const[v,c]=mk(8,8);MATP[i].split('/').forEach((r,y)=>[...r].forEach((p,x)=>K[p]&&R(c,x,y,1,1,K[p])));MATU[i]=v.toDataURL()}return`<img class="mi" alt="" src="${MATU[i]}">`};
const costH=k=>'<span class="cost">'+k.map((n,i)=>n?`<span${S.mat[i]<n?' class="no"':''}>${matImg(i)}${n}<i class="sr"> ${MATN[i]}</i></span>`:'').join('')+'</span>';
const can=k=>k.every((n,i)=>S.mat[i]>=n),pay=k=>k.forEach((n,i)=>S.mat[i]-=n),earn=k=>k.forEach((n,i)=>S.mat[i]+=n);
const gain=k=>'+'+k.map((n,i)=>n?n+' '+MATN[i]:'').filter(Boolean).join(', +');
const CAD=[[7,'Every week'],[14,'Every 2 weeks'],[30,'Every month'],[90,'Every season'],[365,'Once a year']];
const YP=[[12,.5],[24,.56],[20,.69],[3,.69],[31,.45],[-46,.69],[-52,.4],[34,.7]],yardAt=(g,i)=>({g,x:YP[i%8][0],y:YP[i%8][1]});
const STG=['Open field','First fire','Lean-to','Small cabin','Well-worn cabin'], NEED=[0,1,3,8,20];

/* a brand-new phone: no camps yet, and enough in your pockets to make one small thing */
const LOOK={hair:'#2b2024',skin:'#c98a62',shirt:'#4c6fc4'};
const seed=()=>({v:1,me:null,mat:[4,3,1],f:[],season:'',n:1,snd:false,mute:false});
const upgrade=s=>{s.me=s.me||null;for(const f of s.f){f.art=f.art||[];f.yard=f.yard||[];f.done=f.done||{};f.visits=f.visits||[];fixLevels(f);deliver(f)}return s};
const newCamp=(name,cad,look={hair:'#4a2c22',skin:'#d49a6c',shirt:'#5b86c9'})=>({id:'f'+S.n++,name,...look,last:null,talk:null,hold:0,cad,bday:null,stage:0,acts:0,mutual:0,stars:[],links:[],yard:[],art:[],done:{},sat:null,room:newRoom(),got:{}});

/* ---------- state ---------- */
let S,cur=null,view='home',mode='look',draft=null,ghost=null,pick1=null,hits=[],back=0,burst=-9,logT=-9,timer=0,born={};
const KEY='tend-1';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const F=()=>S.f.find(f=>f.id===cur);
const days=f=>f.talk==null?999:Math.max(0,today()-f.talk);
/* 1 = one full rhythm since you really talked; logs stretch it a little */
const wear=f=>f.talk==null?9:(days(f)-(f.hold||0))/f.cad;
const drift=f=>f.stage>0&&wear(f)>2&&lvl(f)===0;
const lvl=f=>{if(!f.stage)return-1;const w=wear(f),n=today();let L=w<=.4?3:w<=1?2:w<=1.75?1:0;if(L<1&&f.last!=null&&n-f.last<=3)L=1;if(L<2&&f.lit!=null&&n-f.lit<=3)L=2;return L};
const season=n=>S.season||seasonOf(n??today());
const clock=()=>still?3:performance.now()/1000;

/* ---------- pixel art ---------- */
const PAL={
 winter:{sky:['#0a0f2e','#101843','#1a2760','#2b3c7c','#4a5b98','#8288b8'],m1:'#5b6aa3',cap:'#c6d1f0',m2:'#3d4a82',t1:'#26315f',t2:'#18203f',tl:'#93a5d8',g:['#7088c4','#5268a6','#384a82'],d:'#92a7de',snow:1},
 spring:{sky:['#0b1233','#122049','#1b3264','#2d4c7c','#507094','#8d9fb0'],m1:'#5a7596',cap:'#b8cbd9',m2:'#3a5674',t1:'#214450',t2:'#132c38',tl:'#3f7568',g:['#3f7058','#2f5849','#22433c'],d:'#63987a',fl:['#f3a6c0','#fff4dc','#ffd35c']},
 summer:{sky:['#090f2c','#0f1d45','#163260','#20506f','#3f747a','#86a08c'],m1:'#47707a',cap:'#7f9e9b',m2:'#2c5160',t1:'#1b4046',t2:'#102a31',tl:'#33685a',g:['#33614c','#264c40','#1b3935'],d:'#578a63',fl:['#ffd35c','#fff4dc','#ff9d45']},
 fall:{sky:['#0e0f2c','#1a1a42','#2c2856','#4c3b66','#7d5669','#bd7f68'],m1:'#6e5470',cap:'#a98a95',m2:'#4b3b58',t1:'#5d3638',t2:'#2b1f33',tl:'#a5563c',g:['#6a4f42','#523d3b','#3c2d33'],d:'#a56a3f',fl:['#d9573f','#ff9d45','#c98a3a']}};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const skyBg=memo((w,h,sn)=>{const[v,c]=mk(w,h),d=c.createImageData(w,h),b=PAL[sn].sky.map(rgb);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=(y/h)**1.5*(b.length-1.01),i=q|0,k=b[i+(q-i>BAY[(y&3)*4+(x&3)]?1:0)],o=(y*w+x)*4;d.data[o]=k[0];d.data[o+1]=k[1];d.data[o+2]=k[2];d.data[o+3]=255}
 c.putImageData(d,0,0);return v});
const pine=(c,x,y,h,col,lt,snow)=>{for(let i=0;i<h;i++){const q=i%6,w=Math.round(i*.17+q*.55);R(c,x-w,y-h+i,w*2+1,1,col);if(w>0){R(c,x-w,y-h+i,1,1,lt);if(snow&&q>3)R(c,x-w,y-h+i,Math.ceil(w*.9),1,lt)}}R(c,x-1,y,2,3,'#2b1d25')};
const land=memo((w,h,hz,sn,sd,low)=>{const[v,c]=mk(w,h),p=PAL[sn],r=rng(sd),a=r()*40+3,A=low?.1:.21,per=hz*.36+18;
 for(let x=0;x<w;x++){const y=hz*A*tri(x/per+a)+hz*.035*tri(x/11+a*2),top=Math.round(hz-hz*.05-y);R(c,x,top,1,hz-top,p.m1);const cp=y-hz*A*.55;if(cp>0)R(c,x,top,1,cp*.6+1+(x*7%3),p.cap)}
 for(let x=0;x<w;x++){const y=Math.round(hz*.03+hz*A*.45*tri(x/(per*.62)+a*3));R(c,x,hz-y,1,y,p.m2)}
 for(let x=-2;x<w+4;x+=4+r()*5)pine(c,Math.round(x),hz+2,Math.round(8+hz*.05+r()*hz*.07),p.t1,p.snow?'#5d6fa8':p.tl,0);
 const G=p.g.map(rgb);
 if(h>hz){const d=c.createImageData(w,h-hz);for(let y=0;y<h-hz;y++)for(let x=0;x<w;x++){const q=Math.min(.999,y/(h-hz))*2,i=q|0,k=G[i+(q-i>BAY[(y&3)*4+(x&3)]?1:0)],o=(y*w+x)*4;d.data.set([...k,255],o)}c.putImageData(d,0,hz)}
 for(let i=0;i<w*(h-hz)/70;i++){const x=r()*w,y=hz+3+r()*(h-hz-4);R(c,x,y,2+r()*3,1,p.d);if(p.fl&&r()<.35){R(c,x,y-2,1,2,p.d);R(c,x,y-3,1,1,p.fl[r()*3|0])}}
 if(!low){const H=Math.round(hz*.36);for(let x=w/2-64;x>-10;x-=15+r()*8)pine(c,Math.round(x),hz+5+(r()*8|0),Math.round(H*(.6+r()*.45)),p.t2,p.tl,p.snow);
  for(let x=w/2+66;x<w+10;x+=15+r()*8)pine(c,Math.round(x),hz+5+(r()*8|0),Math.round(H*(.6+r()*.45)),p.t2,p.tl,p.snow);
  if(w<140){pine(c,1,hz+9,H,p.t2,p.tl,p.snow);pine(c,w-3,hz+6,Math.round(H*.8),p.t2,p.tl,p.snow)}}
 else for(let x=0;x<w+6;x+=9+r()*7)pine(c,Math.round(x),hz+8,Math.round(14+r()*20),p.t2,p.tl,p.snow);
 return v});
const paper=memo((w,h)=>{const[v,c]=mk(w,h);R(c,0,0,w,h,'rgba(233,226,211,.15)');
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const d=Math.min(x,y,w-1-x,h-1-y),n=3.4+Math.sin(x*.31+y*.13)*1.4+Math.sin(y*.37-x*.21)*1.3+(BAY[(y&3)*4+(x&3)]-.5)*2.4;if(d<n)R(c,x,y,1,1,'#e9e2d3')}
 return v});
const DUST=(()=>{const r=rng(77),a=[];for(let i=0;i<460;i++)a.push([Math.sqrt(r())*1.75,r()*TAU,r()]);return a})();
const dust=(c,w,h,px,py,U,rt,al,t)=>{for(const[r,a,b]of DUST){const x=px+r*Math.sin(a+rt)*U,y=py-r*Math.cos(a+rt)*U;if(x<0||y<0||x>=w||y>=h)continue;c.globalAlpha=al*(.2+b*.6)*(b>.85?.75+.25*Math.sin(t*2+a*9):1);R(c,x,y,1,1,b>.9?'#fff':'#c9d5ff')}c.globalAlpha=1};
const drawStar=(c,s,x,y,t,al,big)=>{const o=T[s.ty].c,ph=s.a*7;x=Math.round(x);y=Math.round(y);
 let k={tri:1,mil:1,sec:.7,pet:.9,unr:.55+.25*Math.sin(t*1.5+ph),fun:(t*7+ph|0)%5?.95:.55}[s.ty]*al;
 const b=born[s.id]?Math.max(0,1-(t-born[s.id])/1.2):0,L=(big?{tri:4,mil:3,pet:2,fun:2,unr:2,sec:2}:{tri:2,mil:2,pet:1,fun:1,unr:1,sec:1})[s.ty]+(s.seen?1:0)+Math.round(b*9);
 if(big||s.ty==='pet'||s.ty==='tri'){c.globalAlpha=k*.2;R(c,x-L,y-L,L*2+1,L*2+1,o)}
 c.globalAlpha=k*.75;R(c,x-L,y,L*2+1,1,o);R(c,x,y-L,1,L*2+1,o);c.globalAlpha=Math.min(1,k*1.15);const q=big?1:0;R(c,x-q,y-q,1+q*2,1+q*2,big?o:'#fff');if(big)R(c,x,y,1,1,'#fff');c.globalAlpha=1};
const dots=(c,a,b,al)=>{const n=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));c.globalAlpha=al;for(let i=3;i<n-2;i+=2)R(c,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,1,1,'#bccaff');c.globalAlpha=1};
const memSky=(c,f,day,px,py,U,al,t,big,xs=1)=>{const P={};for(const s of f.stars)if(s.day<=day+1)P[s.id]=[px+s.r*Math.sin(s.a+rot(day))*U*xs,py-s.r*Math.cos(s.a+rot(day))*U];
 for(const[a,b]of f.links)P[a]&&P[b]&&dots(c,P[a],P[b],al*.65);
 for(const s of f.stars)P[s.id]&&drawStar(c,s,...P[s.id],t,al,big);return P};
const glow=(c,x,y,r,a,col)=>{c.fillStyle=col;for(const k of[1,.74,.5,.28]){c.globalAlpha=a;c.beginPath();c.ellipse(x,y,r*k,r*k*.62,0,0,TAU);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const fire=(c,x,y,L,t,sn,bst)=>{x=Math.round(x);y=Math.round(y);const q=(t*9|0),nz=i=>{const v=Math.sin(i*12.9+q*78.2)*43758.5;return v-Math.floor(v)};
 const stick=(a,b,p,e,col,end)=>{const n=Math.max(Math.abs(p-a),Math.abs(e-b));for(let i=0;i<=n;i++)R(c,x+a+(p-a)*i/n,y+b+(e-b)*i/n,2,1,col);if(end)R(c,x+a,y+b,2,1,end)};
 R(c,x-11,y+4,23,2,'#0000002e');
 for(const a of[-7,-3,1,5])R(c,x+a,y-1,3,2,'#4f567f');
 if(L===0){R(c,x-6,y,13,3,'#7b7c90');R(c,x-4,y-1,9,1,'#a5a6b8');stick(-4,1,-1,-3,'#2b2430');stick(4,1,1,-2,'#2b2430');for(let i=0;i<4;i++){const p=(t*.18+i/4)%1;R(c,x+Math.sin(p*6+i)*2,y-4-p*18,1,2,`rgba(190,198,220,${.4*(1-p)})`)}}
 else if(L===1){R(c,x-6,y,13,3,'#4a3438');stick(-6,1,5,-2,'#5b3a30','#d9a86c');stick(6,1,-5,-2,'#6b4636','#d9a86c');for(let i=0;i<8;i++){c.globalAlpha=.5+.5*Math.sin(t*2+i*1.7);R(c,x-6+i*1.7,y+1-(i%3),2,1,i%2?'#ff6a2b':'#ffb14a');c.globalAlpha=1}R(c,x,y-4-nz(2)*3,1,4,'#ff8a2f');R(c,x+2,y-3-nz(4)*2,1,2,'#ffb14a')}
 else{const l=L<0,H=l?-9:-7;stick(5,2,-2,H+1,l?'#8a5a3c':'#5b3526',l&&'#f0cf9c');stick(-6,2,1,H,l?'#a5703f':'#6b432f',l&&'#f0cf9c');stick(7,3,0,H,l?'#c08a55':'#754a33','#f0cf9c');stick(-3,3,1,H-1,l?'#d9a86c':'#8a5a3c','#f0cf9c')}
 if(L>=2){const H=(L===3?17:10)+bst*9,n=L===3?6:4;for(const[k,col]of[[1,'#d8432a'],[.72,'#ff8a2f'],[.45,'#ffd35c'],[.2,'#fff4dc']])for(let i=-n;i<=n;i++){const u=1-Math.abs(i)/(n*k+.6);if(u<=0)continue;const h=H*k*u**.7*(.72+nz(i+k*9)*.42);R(c,x+i,y-h,1,h+(k>.9?1:0),col)}}
 for(const[a,b]of[[-10,1],[-7,3],[-3,4],[1,4],[5,3],[8,1]]){R(c,x+a,y+b-1,4,3,'#666e9b');R(c,x+a,y+b-1,3,1,'#959dc9')}
 const sp=L===3?6:L===2?2:0;for(let i=0;i<sp+bst*22;i++){const p=(t*(.35+i%5*.07)+i*.37)%1;R(c,x+Math.sin(i*5+p*5)*(3+p*9),y-8-p*(26+i%4*8),1,1,p<.5?'#ffd35c':'#ff7a35')}};
const cabin=(c,x,y,st,sn,lit,t)=>{x=Math.round(x);y=Math.round(y);const snow=sn==='winter';
 if(st===2){R(c,x-15,y,32,2,'#0004');for(let i=0;i<30;i++){const h=Math.round(21-i*.6);R(c,x-14+i,y-h,1,h,i%4===3?'#54382c':'#7d5740');if(i<11)R(c,x-14+i,y-h+3,1,h-3,'#241820');R(c,x-14+i,y-h-(snow?1:0),1,snow?2+(i%5===0):1,snow?'#d5def7':'#a57651')}
  R(c,x-15,y-22,2,22,'#a57651');R(c,x-10,y-3,9,3,'#d9573f');R(c,x-10,y-3,2,3,'#fff4dc');return}
 const W=st===4?44:32,H=st===4?18:15,l=x-W/2,rh=st===4?17:13,win=lit?'#ffcf6a':'#2b3157';
 R(c,l-4,y,W+8,3,'#0004');
 const ch=x+W*.24,ct=y-H-rh-4;R(c,ch,ct,5,11,'#6d6880');R(c,ch,ct,1,11,'#9a96ad');if(snow)R(c,ch,ct-1,5,1,'#e6ecfb');
 for(let i=0;i<H;i++)R(c,l,y-H+i,W,1,i%4===3?'#40261f':i%4===0?'#96633f':'#754a33');
 R(c,l+W-4,y-H,4,H,'#0002');
 const dx=l+(st===4?18:5);R(c,dx-1,y-13,10,13,'#36201b');R(c,dx,y-12,8,12,'#b25b34');R(c,dx+1,y-11,6,1,'#cf7a48');R(c,dx+6,y-6,1,1,'#ffe08a');
 for(const wx of st===4?[l+5,l+31]:[l+19]){R(c,wx-1,y-13,10,9,'#36201b');R(c,wx,y-12,8,7,win);R(c,wx+4,y-12,1,7,'#36201b');R(c,wx,y-9,8,1,'#36201b');R(c,wx-1,y-4,10,1,snow?'#e6ecfb':'#96633f')}
 for(let i=0;i<rh;i++){const w=Math.round(W*.62+i/(rh-1)*(W*.38+7)),yy=y-H-rh+i+2;R(c,x-w/2,yy,w,1,i%4===3?'#5c2a2c':'#8a413a');if(snow){for(let k=0;k<w;k++)if(i<rh*.55+((k*5+3)%7)*.45)R(c,x-w/2+k,yy,1,1,k<w*.6?'#dfe7fb':'#b5c3e8')}else R(c,x-w/2,yy,2,1,'#b3604f')}
 if(st===4){R(c,l-3,y-1,W+6,2,'#8a5a3c');R(c,l-3,y+1,W+6,1,'#4a2c22');R(c,l-3,y-H+1,1,H-2,'#a57651');R(c,l+W+2,y-H+1,1,H-2,'#a57651');for(let i=0;i<12;i++)R(c,l-1+i*4,y-H+2+(i%2),1,1,(i+(t*2|0))%3?['#ffd35c','#ff7a5c','#8fd0a0'][i%3]:'#fff4dc')}
 const fl=PAL[sn].fl||['#e0563c','#e0563c','#fff4dc'];for(let i=0;i<(st===4?8:4);i++){const q=l+2+i*5.4;if(q>dx-3&&q<dx+9)continue;R(c,q,y-2,3,3,'#2f6b4e');R(c,q+1,y-3+(i%2),1,1,fl[i%3])}
 R(c,l-6,y-9,1,10,'#4a2c22');R(c,l-8,y-9,4,1,'#4a2c22');R(c,l-9,y-8,3,4,lit?'#ffd35c':'#4b5480');
 if(lit)for(let i=0;i<5;i++){const p=(t*.16+i/5)%1;R(c,ch+1+Math.sin(p*5+i)*3,ct-3-p*24,2+p*3,2+p*2,`rgba(205,214,238,${.42*(1-p)})`)}};
const person=(c,x,y,h,s,sh)=>{x=Math.round(x);y=Math.round(y);R(c,x+1,y,5,1,h);R(c,x,y+1,7,3,h);R(c,x,y+3,7,3,s);R(c,x,y+3,1,2,h);R(c,x+6,y+3,1,2,h);R(c,x+2,y+4,1,1,'#2b1510');R(c,x+4,y+4,1,1,'#2b1510');R(c,x+1,y+5,1,1,'#ee8f7d');R(c,x+5,y+5,1,1,'#ee8f7d');R(c,x,y+6,7,4,sh);R(c,x,y+7,1,2,s);R(c,x+6,y+7,1,2,s);R(c,x,y+10,3,2,'#33406e');R(c,x+4,y+10,3,2,'#33406e');R(c,x,y+12,3,1,'#2b1510');R(c,x+4,y+12,3,1,'#2b1510')};
const seat=(c,x,y)=>{R(c,x-3,y+14,16,1,'#0000002e');R(c,x-1,y+11,2,3,'#6b432f');R(c,x+9,y+11,2,3,'#6b432f');R(c,x-3,y+9,15,2,'#d9a86c');R(c,x-3,y+9,15,1,'#f3d5a4');R(c,x+7,y+8,4,5,'#c8473f');R(c,x+8,y+8,1,5,'#fff4dc');R(c,x+7,y+10,4,1,'#fff4dc')};
const air=(c,w,h,sn,t)=>{for(let i=0;i<w*h/900;i++){const a=i*97.3%1,b=(i*.618)%1,z=(i*.377)%1;
 if(sn==='winter')R(c,(b*w+Math.sin(t*.6+i)*5+t*2)%w,(z*h+t*(5+i%4*2))%h,1,1,i%3?'#dfe7fb99':'#fff');
 else if(sn==='summer'){if(i%3)continue;c.globalAlpha=Math.max(0,Math.sin(t*1.5+i*2));R(c,b*w+Math.sin(t*.5+i)*8,h*.62+z*h*.32+Math.cos(t*.7+i)*4,1,1,'#e8ff8a');c.globalAlpha=1}
 else if(i%2)R(c,(b*w+Math.sin(t+i)*8+t*3)%w,(z*h+t*(6+i%3*2))%h,2,1,PAL[sn].fl[i%3]+'cc')}};
const geo=(w,h)=>{const hz=Math.round(h*.62),g=h-hz,k=Math.min(w,170);return{hz,cx:w/2+k*.15,cy:hz+g*.26,fx:w/2-k*.17,fy:hz+g*.52}};
const scene=(c,w,h,f,t,o={})=>{const g=geo(w,h),sn=season(),L=lvl(f),day=today(),bst=o.main&&!still?Math.max(0,1-(t-burst)/1.4):0,al=L===3?.55:L===2?.8:1;
 c.drawImage(skyBg(w,g.hz,sn),0,0);dust(c,w,g.hz,w/2,g.hz*.98,g.hz*.95,rot(day),al*.9,t);
 o.wide?memSky(c,f,day,w*.27,g.hz*.98,g.hz*.98,Math.min(1,al+.2),t,0,2.1):memSky(c,f,day,w/2,g.hz*.98,g.hz*.95,Math.min(1,al+.2),t,0);
 c.drawImage(land(w,h,g.hz,sn,parseInt(f.id.slice(1))*31+5,0),0,0);
 if(f.stage>=2)cabin(c,g.cx,g.cy,f.stage,sn,L>0,t);
 else if(f.stage<2)for(let i=0;i<3;i++)R(c,g.cx-10+i*9,g.cy+(i%2)*3,3,2,PAL[sn].d);
 if(L>0){const r=[0,20,42,62][L]*(o.wide?.72:1)*(1+.05*Math.sin(t*7)+bst*.35);glow(c,g.fx,g.fy,r,[0,.08,.12,.15][L],'#ff9a45')}
 [...f.yard].sort((a,b)=>a.y-b.y).forEach(q=>{const x=Math.round(w/2+q.x)-4,y=Math.round(g.hz+(h-g.hz)*q.y)-8;R(c,x+1,y+7,7,2,'#0000002e');if(q.g==='lantern'||q.g==='moon'||q.g==='candle')glow(c,x+4,y+5,13,.1,'#ffc060');icon(c,q.g,x,y)});
 const sx=g.fx-23,sy=g.fy-10;if(f.stage>=1||o.main)seat(c,sx,sy);if(o.main){const m=(S.me||{}).look||LOOK;person(c,sx+1,sy-2,m.hair,m.skin,m.shirt)}
 if(f.here||f.sat===day){seat(c,g.fx+13,sy+1);person(c,g.fx+14,sy-1,f.hair,f.skin,f.shirt)}
 if(o.main&&f.stage>=1)easel(c,...easelAt(w,h),f);
 fire(c,g.fx,g.fy,L,t,sn,bst);
 if(o.main&&!still&&t-logT<.55){const p=(t-logT)/.55;R(c,g.fx-16+16*p,g.fy-8-Math.sin(p*Math.PI)*16+p*4,8,3,'#8a5a3c');R(c,g.fx-16+16*p,g.fy-8-Math.sin(p*Math.PI)*16+p*4,1,3,'#e0a878')}
 if(o.main)ideasDraw(c,w,h,f,t);
 air(c,w,h,sn,t);
 if(drift(f)){c.globalCompositeOperation='saturation';c.globalAlpha=.55;R(c,0,0,w,h,'#808080');c.globalAlpha=1;c.globalCompositeOperation='source-over'}
 if(!f.mutual)c.drawImage(paper(w,h),0,0);return g};
/* ---------- canvases ---------- */
const fit=v=>{const W=v.clientWidth,H=v.clientHeight,p=Math.max(1.6,Math.min(W/120,H/200)),w=Math.max(80,Math.round(W/p)),h=Math.max(100,Math.round(H/p));if(v.width!==w||v.height!==h){v.width=w;v.height=h}return p};
const put=(id,x,y,p,w,h)=>{const e=$(id);e.style.left=x*p+'px';e.style.top=y*p+'px';e.style.width=w+'px';e.style.height=h+'px'};
const skyGeo=v=>({px:v.width/2,py:v.height*.86,U:v.height*.78});
let lastT=0,lastH=0;
const frame=()=>{requestAnimationFrame(frame);const n=performance.now(),t=clock();
 if(view==='home'){homeFrame(n,t);return}
 if(n-lastT<(view==='cabin'&&(held||goal||n-gestT<250)?14:view==='sky'?30:view==='cabin'?42:75))return;lastT=n;const f=F();if(!f)return;
 if(view==='camp'){const v=$('#cvCamp'),p=fit(v),g=scene(v.getContext('2d'),v.width,v.height,f,t,{main:1});
  ideasSpots(v.width,v.height,f,p);put('#hSky',v.width/2,g.hz*.43,p,Math.min(v.width*.9*p,560),g.hz*.56*p);$('#hSky').style.alignItems='end';put('#hFire',g.fx,g.fy+2,p,76,70);$('#hFire').style.alignItems='end';$('#hEas').hidden=f.stage<1;const ez=easelAt(v.width,v.height);put('#hEas',ez[0],ez[1]-6,p,62,86);$('#hEas').style.alignItems='end';$('#hEas b').textContent=f.game&&f.game.ph==='guess'&&f.game.who==='them'?'Guess':'Draw';$('#hCab').hidden=f.stage<2;$('#hCab b').textContent=f.stage===2?'Lean-to':'Cabin';put('#hCab',g.cx,g.cy-17,p,46*p,42*p)}
 if(view==='cabin'){const v=$('#cvCab');fitRoom(v,f);paintRoom(v.getContext('2d'),v.width,v.height,f,t)}
 if(view==='sky'){const v=$('#cvSky');fit(v);const c=v.getContext('2d'),w=v.width,h=v.height,g=skyGeo(v),day=today()-back*30.44,sn=season(day);
  c.drawImage(skyBg(w,h,sn),0,0);dust(c,w,h,g.px,g.py,g.U,rot(day),1,t);const P=memSky(c,draft&&draft.move&&mode==='place'?{...f,stars:f.stars.filter(s=>s.id!==draft.move)}:f,day,g.px,g.py,g.U,1,t,1);hits=Object.entries(P);
  if(pick1&&P[pick1]){const[x,y]=P[pick1].map(Math.round),q=6+((t*3|0)%2);for(const[a,b]of[[-q,-q],[q,-q],[-q,q],[q,q]])R(c,x+a,y+b,1,1,'#fff')}
  if(mode==='place'&&ghost){const x=g.px+ghost[0]*g.U,y=g.py-ghost[1]*g.U;for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)R(c,x+i*.05*g.U,y+j*.05*g.U,1,1,'#ffffff40');drawStar(c,{id:'g',ty:draft.ty,a:0},x,y,t,.75+.25*Math.sin(t*5),1)}
  c.drawImage(land(w,h,Math.round(h*.87),sn,parseInt(f.id.slice(1))*31+5,1),0,0);if(!f.mutual)c.drawImage(paper(w,h),0,0)}};

/* ---------- views ---------- */
const MOOD=f=>({'-1':'Not lit yet',0:'Ash. A log gets it glowing.',1:'Glowing. Say hello?',2:'Burning steady',3:'Crackling'})[lvl(f)];
const go=v=>{clearTimeout(timer);queueMicrotask(listen);TO.classList.remove('on');view=v;document.body.dataset.view=v;for(const k of['home','camp','sky','cabin','draw'])$('#'+k).hidden=k!==v;sel=null;held=null;if(v==='home')drawHome();else sync();if(v==='sky')wheel();if(v==='cabin'){setMove(false);hist=[];CAM.f='';tidy(F());panel();if(!S.tip){S.tip=1;save();later(600,()=>toast(matchMedia('(pointer:coarse)').matches?'Pinch to zoom. Drag the floor to look around.':'Scroll to zoom. Drag the floor to look around.'))}}music()};
const drawHome=()=>{buildHome();$('#homeP').textContent=S.f.length?S.f.length===1?'One campsite':S.f.length+' campsites':'No fires yet';const n=nudge(),e=$('#tonight');e.hidden=!n;if(n){e.dataset.id=n.f.id;e.innerHTML=esc(n.t)+`<small>${esc(n.s)}</small>`}};
/* the one thing worth mentioning tonight, or nothing */
const nudge=()=>{const n=today(),y=new Date(n*864e5).getUTCFullYear(),md=new Date(n*864e5),o=[];for(const f of S.f){if(f.game&&f.game.who==='them'&&f.game.ph==='guess'&&!f.game.pass)o.push([20,{f,t:`${f.name} left a drawing by the fire`,s:'Can you guess it?'}]);if(f.hi&&HI[f.hi.k])o.push([17,{f,t:`${f.name} left you ${HI[f.hi.k][0]}`,s:'It’s by the fire.'}]);{const V=visitor(f);if(V)o.push([19,{f,t:`${ANIMAL[V.who][0]} is at ${possess(f.name)} camp`,s:'It brought you something.'}])}if(f.net&&f.game&&f.game.ph==='done')o.push([18,{f,t:f.game.ok?`${f.name} guessed your drawing`:`${f.name} looked at your drawing`,s:'They draw next.'}]);if(f.bday){let b=Math.round(Date.UTC(y,...f.bday)/864e5);if(b<n)b=Math.round(Date.UTC(y+1,...f.bday)/864e5);const d=b-n;if(d<8)o.push([10-d*.5,{f,t:d?`${f.name}’s birthday is in ${d} day${d>1?'s':''}`:`It’s ${f.name}’s birthday`,s:'Time to make them something'}])}
 const s=f.stars.find(s=>!s.quiet&&s.ty!=='sec'&&n-s.day>300&&new Date(s.day*864e5).getUTCMonth()===md.getUTCMonth());if(s&&lvl(f)<2)o.push([4+Math.min(2,wear(f)*.5),{f,t:`An old constellation is over ${f.name}’s camp`,s:say(s,f.name)}]);if(lvl(f)===1&&!s)o.push([3,{f,t:`${f.name}’s fire is glowing`,s:'A hello would get it burning'}])}return o.sort((a,b)=>b[0]-a[0])[0]?.[1]};
const sync=()=>{const f=F();if(!f)return;$('#who').textContent=f.name;$('#mood').textContent=MOOD(f);$('#cabT').textContent=f.name+'’s cabin';{const w=f.net&&!f.net.with,b=$('#campB');b.textContent=w?'Invite':'Settings';b.dataset.a=w?'invite':'settings'}const a=$('#ask');a.hidden=!f.ask;if(f.ask)a.innerHTML=`Did you and ${esc(f.name)} talk?<div class="two"><button data-a="notyet">Not yet</button><button class="go" data-a="talked">We did</button></div>`;skyUI()};
const skyUI=()=>{const f=F();$('#skyT').textContent=f.name+'’s sky';
 $('#skyP').textContent=mode==='place'?'Tap where this star belongs':mode==='line'?(pick1?'Now tap the star it joins':'Tap two stars to join them'):back<.5?(f.stars.length?'Tonight. Tap a star.':'No stars yet'):ym(Math.round(today()-Math.round(back)*30.44),1);
 $('#wheel').hidden=mode==='place';
 $('#skyBar').innerHTML=mode==='place'?'<button data-a="unplace">Not now</button><button class="go" data-a="keep">Keep it here</button>':mode==='line'?'<button class="go" data-a="line">Done drawing</button>':'<button class="go" data-a="mem">Add memory</button><button data-a="line">Draw lines</button>'};
const wheel=()=>{const f=F(),n=today(),old=Math.max(24,...f.stars.map(s=>Math.ceil((n-s.day)/30.44)))+1;const w=$('#wheel');w.innerHTML=Array.from({length:old+1},(_,i)=>`<div>${i?ym(Math.round(n-i*30.44)):'Now'}</div>`).join('');w.scrollTop=back*44};
$('#wheel').addEventListener('scroll',()=>{back=Math.max(0,$('#wheel').scrollTop/44);if(mode!=='place')skyUI()});
let tt;const TO=$('#toast'),toast=m=>{const e=TO,at=$('#dlg').open?$('#dlg'):document.body;if(e.parentNode!==at)at.append(e);/* an open sheet covers the page, so the message has to sit inside it */e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2800)};
const D=$('#dlg');const sheet=h=>{clearTimeout(timer);D.innerHTML=h;if(!D.open)D.showModal();D.scrollTop=0};
const shut=()=>D.open&&D.close();
D.addEventListener('click',e=>{if(e.target===D){const r=D.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right)shut()}});
const starI=ty=>`<span class="star" style="background:${T[ty].c}"></span>`;

/* ---------- actions ---------- */
const grow=(f,n,msg)=>{const open0=openSet(f);f.acts+=n;let up=0;while(f.stage<4&&f.acts>=NEED[f.stage+1]){f.stage++;up=1}deliver(f);burst=clock();save();sync();const nw=openSet(f).filter(k=>!open0.includes(k));
 if(up){fx('chime');toast(['','First fire. It’s lit.','A lean-to goes up.','A cabin! There’s a box inside to unpack.','A bigger cabin, and a new box to unpack.'][f.stage])}else if(nw.length&&f.stage>2){fx('chime');toast('New to craft: '+IT[nw[0]].n)}else if(msg)toast(msg)};
const openSet=f=>Object.keys(IT).filter(k=>IT[k].q&&IT[k].q[0](f));
const later=(ms,fn)=>{clearTimeout(timer);timer=setTimeout(fn,ms)};
const recall=f=>{const n=today(),c=f.stars.filter(s=>!s.quiet&&s.ty!=='sec'&&n-s.day>20);return c.sort((a,b)=>sc(b)-sc(a))[0];function sc(s){return Math.cos(TAU*(n-s.day)/365.25)+Math.min(2,(n-(s.seen||s.day))/365)}};
const HELLO={tri:x=>`Thinking about when we got through ${x}. Glad it was you.`,fun:x=>`Still laughing about the time ${x}.`,mil:x=>`Remembered you were there when I ${x}. Thanks for that.`,pet:(x,v)=>(PETS[v]||PETS[0])[2](x),unr:()=>'You’ve been on my mind. How are you, really?'};
const reach=()=>{const f=F(),m=recall(f);sheet(`<h2 id="dT">Reach out to ${esc(f.name)}?</h2><p>Only if you feel like it.</p>${m?`<div class="quote"><small>${starI(m.ty)}From your sky, ${ym(m.day,1)}</small>${esc(say(m,f.name))}</div>`:''}<div class="rows"><button class="go" data-a="hello"><span>Say a quick hello${S.lab?'<small style="color:#5b2f14">Writes a message for you to copy</small>':''}</span></button>${S.lab?littleRow(f):''}<button data-a="plan"><span>Plan something</span></button><button data-a="play"><span>${f.game&&f.game.who==='them'&&f.game.ph==='guess'?'Guess their drawing':'Draw and guess'}</span></button><button data-a="gifts"><span>Leave a gift</span></button><button data-a="talked"><span>We already talked</span></button><button data-a="shut"><span>Maybe later</span></button></div>`)};
const compose=(title,msg,plan)=>{sheet(`<h2 id="dT">${title}</h2><p>Copy it into whatever you two already use.</p>${plan?`<div class="chips">${['Coffee','A walk','A call','Dinner','A show','Nothing much'].map((q,i)=>`<button data-a="idea" data-i="${i}" aria-pressed="${!i}">${q}</button>`).join('')}</div>`:''}<textarea id="msg" aria-label="Message"></textarea><div class="two"><button data-a="reach">Back</button><button class="go" data-a="copy">Copy message</button></div>`);$('#msg').value=msg};
const IDEA=['get coffee','go for a walk','catch up on the phone','get dinner','go see something','hang out and do nothing much'];
const memSheet=()=>{const f=F();draft=draft||{ty:'fun',x:'',quiet:false};const[p,hint]=ask(draft),pet=draft.ty==='pet',own=pet&&draft.v===OWN,[a,b]=p.replace('{n}',f.name).split('__'),ed=draft.edit;
 sheet(`<h2 id="dT">${ed?'Change this memory':'Add a memory'}</h2><p>${ed?'Fix the words, or what kind it is.':'It becomes a star, and you find 2 stardust.'}</p><div class="chips" role="radiogroup" aria-label="Kind of memory">${Object.entries(T).map(([k,q])=>`<button role="radio" data-a="ty" data-ty="${k}" aria-checked="${k===draft.ty}">${starI(k)}${q.l}</button>`).join('')}</div><label><span>${own?'A pet story, your way':esc(a)+'…'+esc(b)}</span><input id="fill" autocomplete="off" maxlength="120" placeholder="${esc(hint)}"></label>${pet?`<div class="two sw"><button data-a="petstart">Start it differently</button><button data-a="petown" aria-pressed="${own}">My own words</button></div>`:''}<label class="ck"><input type="checkbox" id="quiet"${draft.quiet?' checked':''}>Tender one. Bring it up less.</label><div class="two">${ed?'<button data-a="lose">Remove</button><button class="go" data-a="savemem">Save</button>':'<button data-a="shut">Not now</button><button class="go" data-a="place">Place its star</button>'}</div>`);$('#fill').value=draft.x};
/* crafting */
let ctab='big';const TABS=[['big','Furniture'],['small','Small things'],['wall','Walls, rugs'],['keep','Keepsakes']];
const purse=()=>`<div class="purse">${matHTML()}</div>`;
const craftSheet=()=>{const f=F(),made=[...f.room.it,...f.room.inv].map(o=>o.m);let body;
 if(ctab==='keep'){const L=f.stars.filter(s=>!made.includes(s.id)).sort((a,b)=>b.day-a.day);body=L.length?`<p style="color:var(--dim);margin-bottom:10px">Turn a memory into something you can set on a shelf. Tap it later and it tells you the memory.</p><div class="rows">${L.map(s=>`<button data-a="keepit" data-id="${s.id}"${can(KEEP)?'':' disabled'}><span style="flex:none;width:46px;display:grid;place-items:center">${thumbImg('k_'+s.ty,0,42)}</span><span><small>${IT['k_'+s.ty].n}</small>${esc(say(s,f.name))}</span>${costH(KEEP)}</button>`).join('')}</div>`:'<p>Every memory is a keepsake already. Add another and it shows up here.</p>'}
 else body='<div class="cards">'+Object.entries(IT).filter(([,d])=>d.g===ctab).map(([k,d])=>{const lock=d.q&&!d.q[0](f);return`<button class="card${lock?' lock':''}" data-a="make1" data-k="${k}"${lock||!can(d.cost)?' disabled':''}><span>${thumbImg(k,0,60)}</span><span>${lock?'Not yet':d.n}</span>${lock?`<small>${d.q[1]}</small>`:costH(d.cost)}</button>`}).join('')+'</div>';
 sheet(`<h2 id="dT">Craft for the cabin</h2><p>${S.lab?'Pine and embers come from time together. Stardust comes from drawings and memories.':'Pine comes from tending, stardust from memories. Embers only come from really talking.'}</p>${purse()}<div class="chips" style="grid-template-columns:repeat(2,minmax(0,1fr))">${TABS.map(([k,l])=>`<button data-a="ctab" data-k="${k}" aria-pressed="${k===ctab}">${l}</button>`).join('')}</div>${body}<div class="two"><button data-a="shut" style="grid-column:1/-1">Close</button></div>`)};
const styleSheet=()=>{const r=F().room,b=(L,k)=>`<div class="sw">${L.map(([n],i)=>`<button data-a="sty" data-k="${k}" data-i="${i}" aria-pressed="${r[k]===i}">${n}</button>`).join('')}</div>`;sheet(`<h2 id="dT">Walls and floor</h2><p>Free to change whenever you like.</p>${b(WALLS,'w')}${b(FLOORS,'f')}<div class="rows" style="margin-bottom:8px"><button data-a="expand"${(F().ext||0)>=EXTMAX||!can(EXT)?' disabled':''}><span>Push the walls out<small>${(F().ext||0)>=EXTMAX?'As big as it gets':'More floor on every side. '+(EXTMAX-(F().ext||0))+' left'}</small></span>${(F().ext||0)>=EXTMAX?'':costH(EXT)}</button></div><label class="ck"><input type="checkbox" id="mute"${S.mute?'':' checked'}>Cabin sounds</label><div class="two"><button class="go" data-a="shut" style="grid-column:1/-1">Done</button></div>`)};
const whoSheet=()=>{const f=F(),b=f.bday||[-1,1];sheet(`<h2 id="dT">You and ${esc(f.name)}</h2><p>The fire follows your rhythm, so a once-a-year friend stays lit all year.</p><label><span>Name</span><input id="wn" autocomplete="off" maxlength="24"></label><label><span>How often you two usually talk</span><select id="wc">${CAD.map(([v,l])=>`<option value="${v}"${v===f.cad?' selected':''}>${l}</option>`).join('')}</select></label><label><span>Birthday</span><span style="display:grid;grid-template-columns:2fr 1fr;gap:8px"><select id="wm" aria-label="Month"><option value="-1">Not set</option>${MONL.map((m,i)=>`<option value="${i}"${i===b[0]?' selected':''}>${m}</option>`).join('')}</select><select id="wd" aria-label="Day">${Array.from({length:31},(_,i)=>`<option${i+1===b[1]?' selected':''}>${i+1}</option>`).join('')}</select></span></label>${whoNet(f)}<div class="two"><button data-a="gone">Take this camp down</button><button class="go" data-a="shut">Done</button></div>`);$('#wn').value=f.name};
D.addEventListener('input',e=>{const f=F(),i=e.target.id;if(i==='fill')draft.x=e.target.value;if(i==='quiet')draft.quiet=e.target.checked;
 if(i==='mute'){S.mute=!e.target.checked;save();music()}
 if(i==='wn'&&e.target.value.trim()){f.name=e.target.value.trim();save();sync()}if(i==='wc'){f.cad=+e.target.value;save();sync()}if(i==='wm'||i==='wd'){f.bday=+$('#wm').value<0?null:[+$('#wm').value,+$('#wd').value];save()}
 if(i==='sea'){S.season=e.target.value;save()}});
D.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='fill'){e.preventDefault();draft.edit?A.savemem():A.place()}if(e.key==='Enter'&&e.target.dataset.enter){e.preventDefault();A[e.target.dataset.enter]()}});

let A;const wire=()=>{A={...PLAY,...IDEAS,tocamp(b){goCamp(+b.dataset.i)},
 home(){go('home')},open(b){cur=b.dataset.id;panI=Math.max(0,S.f.findIndex(f=>f.id===cur));back=0;mode='look';go('camp')},camp(){mode='look';pick1=null;go('camp')},
 sky(){mode='look';back=0;go('sky')},cabin(){F().stage<3?toast('A door comes with the small cabin.'):go('cabin')},
 shut,reach,mem(){draft=null;memSheet()},
 tend(){const f=F(),L=lvl(f),d=today(),row=(k,n,s,g)=>`<button data-a="do" data-k="${k}"${f.done[k]===d?' disabled':''}><span>${n}<small>${f.done[k]===d?'Done for today':s}</small></span>${S.lab&&L>=0?'':`<i>+${g} ${matImg(0)}</i>`}</button>`,real=(a,n,s,e)=>`<button class="go" data-a="${a}"><span>${n}<small style="color:#5b2f14">${s}</small></span><i style="color:#5b2f14">+${e} ${matImg(2)}</i></button>`;
  sheet(`<h2 id="dT">${L<0?'Light the first fire':'Tend the fire'}</h2><p>${L<0?'Someone new to keep warm.':'Logs keep it glowing. Only real time together makes it crackle.'}</p><div class="rows">${L<0?row('wood','Toss in the first logs','Get it going',1):''}${L>=0?real('talked','We talked',F().net?'Warms the fire on both your phones':'A call, a text, a hello',2)+real('sat','We spent time together','In person, or as good as',3):''}${L>=0&&L<2?row('kindle','Rekindle',L?'Keep the glow for a few days':'Ash back to a glow',2):''}${L>=2?row('wood','Add wood','Makes it last a little longer',1)+row('stoke','Stoke it','A small bit of attention',1):''}</div>`)},
 do(b){const f=F(),k=b.dataset.k,was=lvl(f);f.done[k]=today();shut();if(view!=='camp')go('camp');if(k!=='stoke')logT=clock();fx('wood');
  later(480,()=>{f.last=today();if(was<0){f.lit=today();f.talk=f.talk??null}else if(was>=2&&!S.lab)f.hold=Math.min(f.cad*.3,(f.hold||0)+Math.max(1,f.cad*.1));const pays=!S.lab||was<0;if(pays)earn([k==='kindle'?2:1,0,0]);grow(f,pays?1:0,{wood:'The fire takes it.',stoke:'Sparks go up.',kindle:'It’s glowing again.'}[k]);later(1900,reach)})},
 talked(){A.real(2,0,2,'Good to hear.')},sat(){A.real(3,1,3,F().name+' pulls up a seat.')},
 real(e,p,n,msg){if(S.lab)p+=e-1;const f=F(),first=f.done.real!==today();if(!f.stage){f.stage=1;f.acts=1}f.talk=f.last=f.sat=today();f.hold=0;f.ask=null;f.done.real=today();if(f.net)warm(f);shut();if(view!=='camp')go('camp');fx('chime');later(250,()=>{if(first)earn([p,0,e]);grow(f,first?n:0,first?msg+' '+gain([p,0,e])+'.':msg)})},
 notyet(){F().ask=null;save();sync();toast('No rush.')},who(){whoSheet()},tonight(b){A.open(b)},
 gone(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to be sure';return}if(F().net)leave(F());S.f=S.f.filter(f=>f.id!==cur);save();shut();cur=null;go('home')},
 hello(){const f=F(),m=recall(f);compose('Say hello','Hey '+f.name+'! '+(m?HELLO[m.ty](m.x,m.v):'You crossed my mind today. How are you?'))},
 plan(){compose('Plan something',`Hey ${F().name}, want to ${IDEA[0]} sometime this week?`,1)},
 idea(b){D.querySelectorAll('[data-a=idea]').forEach(q=>q.setAttribute('aria-pressed',q===b));$('#msg').value=`Hey ${F().name}, want to ${IDEA[b.dataset.i]} sometime this week?`},
 copy(){const m=$('#msg');navigator.clipboard.writeText(m.value).then(()=>{F().ask=today();save();shut();if(view!=='camp')go('camp');sync();toast('Copied. Paste it to '+F().name+'.')}).catch(()=>{m.focus();m.select();toast('Selected. Copy it from the box.')})},
 gifts(){const f=F();sheet(`<h2 id="dT">Make a gift</h2><p>It sits by the fire on your phone. Drag it anywhere in camp.</p>${purse()}<div class="rows">${GIFTS.map(g=>{const lock=f.stage<g[3]?'Unlocks with the '+STG[g[3]].toLowerCase():'';return`<button data-a="give" data-g="${g[0]}"${lock||!can(GC[g[0]])?' disabled':''}><canvas width="8" height="8" data-g="${g[0]}"></canvas><span>${g[1]}${lock?`<small>${lock}</small>`:''}</span>${costH(GC[g[0]])}</button>`}).join('')}</div><div class="two"><button data-a="reach" style="grid-column:1/-1">Back</button></div>`);D.querySelectorAll('canvas').forEach(v=>icon(v.getContext('2d'),v.dataset.g,0,0))},
 give(b){const g=GIFTS.find(q=>q[0]===b.dataset.g),f=F();pay(GC[g[0]]);f.yard.push(yardAt(g[0],f.yard.length));if(f.yard.length>14)f.yard.shift();save();shut();if(view!=='camp')go('camp');fx('craft');toast(g[1]+' left at camp. Drag it where you like.')},
 zin(){zoomBtn(1.35)},zout(){zoomBtn(1/1.35)},zfit(){zoomBtn(0)},
 expand(){const f=F();if((f.ext||0)>=EXTMAX||!can(EXT))return;pay(EXT);f.ext=(f.ext||0)+1;hist=[];save();shut();panel();fx('craft');toast('The walls move out. More room to fill.')},
 craft(){craftSheet()},ctab(b){ctab=b.dataset.k;craftSheet()},style(){styleSheet()},sty(b){change(r=>{r[b.dataset.k]=+b.dataset.i});fx('soft');styleSheet()},
 make1(b){const k=b.dataset.k;pay(IT[k].cost);hist=[];F().room.inv.unshift({d:k,c:0});save();shut();panel();$('#tray').scrollLeft=0;fx('craft');toast(IT[k].n+' made. Drag it into the room.')},
 keepit(b){const f=F(),s=f.stars.find(q=>q.id===b.dataset.id);pay(KEEP);hist=[];f.room.inv.unshift({d:'k_'+s.ty,c:0,m:s.id});save();shut();go('cabin');fx('craft');toast(IT['k_'+s.ty].n+' made. Drag it into the room.')},
 undo(){const h=hist.pop();if(!h)return;F().room=JSON.parse(h);sel=null;save();panel();music();fx('paper',1)},
 movet(){setMove(!moveOn,1);fx('click')},moveit(){setMove(true,1);fx('click')},
 turnit(){turnSel()},paint(){const it=RM().it.find(o=>o.i===sel);if(it){change(()=>{it.c=((it.c||0)+1)%IT[it.d].c.length;bounce[it.i]=clock()});fx('click')}},away(){const it=RM().it.find(o=>o.i===sel);if(it){sel=null;change(r=>takeAway(r,it));fx('paper');music()}},desel(){sel=null;panel()},
 ty(b){if(draft.ty!==b.dataset.ty){draft.ty=b.dataset.ty;draft.v=draft.ty==='pet'?1:undefined}memSheet()},
 petstart(){draft.v=((draft.v||0)+1)%OWN;memSheet()},petown(){draft.v=OWN;memSheet();$('#fill').focus()},
 place(){if(!draft.x.trim()){$('#fill').focus();toast('Fill in the blank first.');return}draft.x=draft.x.trim().replace(/\.$/,'');shut();back=0;mode='place';pick1=null;ghost=[0,.5];go('sky')},
 edit(b){const s=F().stars.find(q=>q.id===b.dataset.id);draft={ty:s.ty,v:s.v,x:s.x,quiet:!!s.quiet,edit:s.id};memSheet()},
 savemem(){const s=F().stars.find(q=>q.id===draft.edit);if(!draft.x.trim())return;Object.assign(s,{ty:draft.ty,v:draft.v,x:draft.x.trim().replace(/\.$/,''),quiet:draft.quiet});draft=null;save();card(s)},
 lose(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to be sure';return}const f=F(),id=draft.edit;f.stars=f.stars.filter(s=>s.id!==id);f.links=f.links.filter(l=>!l.includes(id));for(const k of['it','inv'])f.room[k]=f.room[k].filter(o=>o.m!==id);if(f.game&&f.game.m===id&&f.game.ph!=='done')f.game={who:f.game.who,ph:'pick'};draft=null;save();shut();toast('Gone.')},
 movestar(b){const s=F().stars.find(q=>q.id===b.dataset.id),a=s.a+rot(today()-Math.round(back)*30.44);draft={ty:s.ty,move:s.id};ghost=[s.r*Math.sin(a),s.r*Math.cos(a)];mode='place';pick1=null;shut();skyUI()},
 unplace(){mode='look';ghost=null;draft=null;skyUI()},
 keep(){const f=F(),d=Math.round(today()-Math.round(back)*30.44),[x,y]=ghost,pos={r:Math.hypot(x,y),a:Math.atan2(x,y)-rot(d)};
  if(draft.move){Object.assign(f.stars.find(q=>q.id===draft.move),pos);born[draft.move]=clock();mode='look';ghost=null;draft=null;save();skyUI();fx('chime');return}
  const first=f.done.star!==today(),s={id:'s'+S.n++,ty:draft.ty,v:draft.v,x:draft.x,quiet:draft.quiet,day:today(),...pos};f.stars.push(s);born[s.id]=clock();f.done.star=today();mode='look';ghost=null;draft=null;save();skyUI();fx('chime');
  later(1700,()=>{go('camp');later(400,()=>{f.last=today();if(!f.stage)f.lit=today();if(first)earn([0,2,0]);else earn([0,1,0]);grow(f,1,'A new star. '+gain([0,first?2:1,0])+'.');later(2300,reach)})})},
 line(){mode=mode==='line'?'look':'line';pick1=null;skyUI()},
 album(){const f=F(),l=[...f.stars].sort((a,b)=>b.day-a.day);sheet(`<h2 id="dT">Album</h2><p>${l.length?'Pick one to find it in the sky.':'Empty for now. Add a memory and it lands here.'}</p><div class="rows">${l.map(s=>`<button data-a="find" data-id="${s.id}"><span><small>${starI(s.ty)}${T[s.ty].l}, ${ym(s.day,1)}</small>${esc(say(s,f.name))}</span></button>`).join('')}</div>`)},
 find(b){const s=F().stars.find(q=>q.id===b.dataset.id);back=Math.round((today()-s.day)/30.44);mode='look';shut();go('sky');born[s.id]=clock();later(900,()=>card(s))},
 revisit(b){const f=F(),s=f.stars.find(q=>q.id===b.dataset.id),first=f.done.rev!==today();s.seen=today();f.done.rev=today();born[s.id]=clock();shut();f.last=today();if(first)earn([0,1,0]);fx('chime');grow(f,first?1:0,'It burns a little brighter.'+(first?' +1 stardust.':''));later(2000,reach)},
 quiet(b){const s=F().stars.find(q=>q.id===b.dataset.id);s.quiet=!s.quiet;save();card(s)},
 ...NET}};
const card=s=>{const f=F();sheet(`<h2 id="dT">${starI(s.ty)}${T[s.ty].l}</h2><p>${ym(s.day,1)}</p><div class="quote" style="font-size:18px">${esc(say(s,f.name))}</div><div class="rows"><button class="go" data-a="revisit" data-id="${s.id}"><span>Sit with this one</span></button>${f.stage>2&&![...f.room.it,...f.room.inv].some(o=>o.m===s.id)?`<button data-a="keepit" data-id="${s.id}"${can(KEEP)?'':' disabled'}><span>Make a keepsake<small>${IT['k_'+s.ty].n} for the cabin</small></span>${costH(KEEP)}</button>`:''}<button data-a="reach"><span>Reach out</span></button><button data-a="edit" data-id="${s.id}"><span>Change the words</span></button><button data-a="movestar" data-id="${s.id}"><span>Move its star</span></button><button data-a="quiet" data-id="${s.id}"><span>${s.quiet?'Bringing this up less':'Bring this up less'}<small>${s.quiet?'Tap to undo':'It stays in the sky either way'}</small></span></button></div>`)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b)});

/* ---------- sky touch ---------- */
{const v=$('#cvSky');let d=null;
 const at=e=>{const r=v.getBoundingClientRect();return[(e.clientX-r.left)/r.width*v.width,(e.clientY-r.top)/r.height*v.height]};
 const aim=e=>{const[x,y]=at(e),g=skyGeo(v),sn=n=>Math.round(n/.05)*.05,m=v.width/2/g.U-.05;ghost=[Math.max(-m,Math.min(m,sn((x-g.px)/g.U))),Math.max(.15,Math.min(.92,sn((g.py-y)/g.U)))]};
 v.addEventListener('pointerdown',e=>{d={x:e.clientX,s:$('#wheel').scrollTop,m:0};try{v.setPointerCapture(e.pointerId)}catch{}if(mode==='place')aim(e)});
 v.addEventListener('pointermove',e=>{if(!d)return;if(mode==='place'){aim(e);return}const q=e.clientX-d.x;if(Math.abs(q)>8)d.m=1;if(d.m)$('#wheel').scrollTop=d.s+q*.5});
 v.addEventListener('pointercancel',()=>d=null);
 v.addEventListener('pointerup',e=>{const w=d;d=null;if(!w||w.m||mode==='place')return;const[x,y]=at(e),lim=26/v.clientWidth*v.width;let b=null,bd=lim;for(const[id,[a,c]]of hits){const q=Math.hypot(a-x,c-y);if(q<bd){bd=q;b=id}}
  if(!b){pick1=null;skyUI();return}const f=F();
  if(mode==='line'){if(!pick1)pick1=b;else if(pick1===b)pick1=null;else{const i=f.links.findIndex(l=>l.includes(pick1)&&l.includes(b));i<0?f.links.push([pick1,b]):f.links.splice(i,1);pick1=i<0?b:null;save()}skyUI()}
  else card(f.stars.find(s=>s.id===b))})}

/* ---------- moving gifts around camp ---------- */
{const v=$('#cvCamp');let d=null;const at=e=>{const r=v.getBoundingClientRect();return[(e.clientX-r.left)/r.width*v.width,(e.clientY-r.top)/r.height*v.height]};v.style.touchAction='none';
 v.addEventListener('pointerdown',e=>{const f=F(),g=geo(v.width,v.height),[x,y]=at(e);let b=null,bd=9;for(const q of f.yard){const D2=Math.hypot(v.width/2+q.x-x,g.hz+(v.height-g.hz)*q.y-4-y);if(D2<bd){bd=D2;b=q}}if(!b)return;d={q:b,dx:v.width/2+b.x-x,dy:g.hz+(v.height-g.hz)*b.y-y};try{v.setPointerCapture(e.pointerId)}catch{}fx('wood',1)});
 v.addEventListener('pointermove',e=>{if(!d)return;const g=geo(v.width,v.height),[x,y]=at(e);d.q.x=Math.round(clamp(x+d.dx-v.width/2,-v.width/2+6,v.width/2-6));d.q.y=clamp((y+d.dy-g.hz)/(v.height-g.hz),.1,.72)});
 const end=()=>{if(d){d=null;save();fx('wood')}};v.addEventListener('pointerup',end);v.addEventListener('pointercancel',end)}
roomHands();playHands();homeHands();
/* iPhone Safari starts a selection from a double tap or long press even beside unselectable things, so stop it at the source */
{const typing=e=>e.target.closest&&e.target.closest('input,textarea,select');
 for(const k of['selectstart','dblclick'])document.addEventListener(k,e=>{if(!typing(e))e.preventDefault()});
 for(const id of['cvCamp','cvSky','cvCab','cvDraw'])$('#'+id).addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})}

/* ---------- fire sound ---------- */
let ac,gn,pop;const hush=()=>{S.snd=false;clearInterval(pop);if(gn)gn.gain.value=0};
const sound=()=>{try{if(!ac){ac=new AudioContext();const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=b;s.loop=true;const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=320;gn=ac.createGain();s.connect(l).connect(gn).connect(ac.destination);s.start()}
 ac.resume();clearInterval(pop);pop=setInterval(()=>{const L=view==='home'?1:Math.max(0,lvl(F()));gn.gain.value=document.hidden?0:L*.035;if(document.hidden||Math.random()>L*.28)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type='square';o.frequency.value=300+Math.random()*1500;g.gain.setValueAtTime(.03*Math.random(),n);g.gain.exponentialRampToValueAtTime(.0001,n+.03);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+.04)},90)}catch{S.snd=false}};

