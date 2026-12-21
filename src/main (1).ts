import {Renderer,Col} from './renderer';import {loadAtlas,ROT} from './atlas';import {sfx,music} from './audio';
const WP:any[]=[{n:'چاقو',i:'🗡',c:0,melee:true},{n:'تپانچه',i:'🔫',c:250,p:1,sp:420,l:1,d:1,cd:.5,s:0,r:150},{n:'شاتگان',i:'💥',c:600,p:5,sp:380,l:.4,d:.7,cd:.95,s:.5,r:110},{n:'تفنگ تک‌تیر',i:'🎯',c:1000,p:1,sp:640,l:1.3,d:2.4,cd:.7,s:0,r:230}];
const T=40,cv=document.getElementById('c') as HTMLCanvasElement,hud=document.getElementById('hud')!,ov=document.getElementById('ov')!;
const {canvas,S}=await loadAtlas(),R=new Renderer(cv,canvas);R.resize();addEventListener('resize',()=>R.resize());
navigator.serviceWorker?.register('sw.js').catch(()=>{});
/* ---------- save (autosave to localStorage) ---------- */
const sv:any={best:1,sel:1,coins:0,dmg:0,spd:0,hp:0,kd:0,kr:0,mg:0,qt:0,nv:0,wo:[1,0,0,0],we:0};
try{Object.assign(sv,JSON.parse(localStorage.getItem('sh-ts')||'{}'))}catch{}
const persist=()=>{try{localStorage.setItem('sh-ts',JSON.stringify(sv))}catch{}};
addEventListener('pagehide',persist);
/* ---------- world ---------- */
const rng=(s:number)=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let C=0,Hh=0,M=new Uint8Array(0),V=new Uint8Array(0),cells:number[][]=[],torches:any[]=[],E:any[]=[],Bu:any[]=[],FX:any[]=[];
const TH:any[]=[{n:'سیاه‌چال',foe:'foe',amb:[.2,.17,.3],fl:[1,.95,1,1],wl:[1,1,1,1],lamp:[1,.6,.25],fog:[.5,.4,.7]},{n:'شهر شبانه',foe:'foeCity',amb:[.15,.19,.3],fl:[.72,.82,1,1],wl:[.78,.88,1,1],lamp:[1,.85,.5],fog:[.45,.55,.8]},{n:'آزمایشگاه',foe:'foeLab',amb:[.19,.3,.32],fl:[.8,1,1,1],wl:[.85,1,1,1],lamp:[.5,1,1],fog:[.5,.9,.9]},{n:'قلعه‌ی یخی',foe:'foeLab',amb:[.18,.25,.38],fl:[.75,.9,1.1,1],wl:[.8,.95,1.15,1],lamp:[.6,.85,1],fog:[.7,.85,1]},{n:'دوزخ',foe:'foe',amb:[.32,.15,.12],fl:[1.2,.8,.75,1],wl:[1.2,.75,.7,1],lamp:[1,.45,.15],fog:[.9,.4,.2]}];
let P:any={},CP={x:0,y:0},lv=1,state='menu',tm=0,earn=0,shake=0,joy:any=null,th=TH[0],doors:any[]=[],Dm=new Int16Array(0),traps:any[]=[],gems:any[]=[],DY:any[]=[],FG:any[]=[],DU:any[]=[],intro=0,endT=0,dark=false,corpses:any[]=[];
const solid=(x:number,y:number)=>{const i=Math.floor(x/T),j=Math.floor(y/T);if(i<0||j<0||i>=C||j>=Hh)return true;const k=j*C+i;return M[k]>0||(Dm[k]>=0&&doors[Dm[k]].o<.7)};
const hitW=(x:number,y:number,r:number)=>solid(x-r,y-r)||solid(x+r,y-r)||solid(x-r,y+r)||solid(x+r,y+r);
const los=(a:number,b:number,c:number,d:number)=>{const n=Math.hypot(c-a,d-b)/8|0;for(let i=1;i<n;i++)if(solid(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true};
const nm=(x:number)=>((x%6.2832)+6.2832)%6.2832,turn=(a:number,t:number,m:number)=>a+Math.max(-m,Math.min(m,nm(t-a+3.1416)-3.1416));
function move(o:any,vx:number,vy:number,dt:number){o.bl=false;o.mvd=Math.abs(vx)+Math.abs(vy)>1;const nx=o.x+vx*dt;if(!hitW(nx,o.y,o.r))o.x=nx;else o.bl=true;const ny=o.y+vy*dt;if(!hitW(o.x,ny,o.r))o.y=ny;else o.bl=true}
function spark(x:number,y:number,n:number,c:Col){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=40+Math.random()*90;FX.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.5,c})}}
function wps(x:number,y:number){let c=[x,y];for(let k=0;k<8;k++){const q=cells[Math.random()*cells.length|0];if(q&&Math.hypot(q[0]*T+T/2-x,q[1]*T+T/2-y)<200){c=[q[0]*T+T/2,q[1]*T+T/2];break}}return [[x,y],c]}
function start(L:number,demo=false){
 lv=L;sv.sel=L;earn=0;Bu=[];FX=[];joy=null;const r=rng(L*7919+13);
 C=13+Math.min(10,L>>3);Hh=C+9;M=new Uint8Array(C*Hh);V=new Uint8Array(C*Hh).map(()=>r()*4|0);th=TH[((L-1)/10|0)%5];Dm=new Int16Array(C*Hh).fill(-1);doors=[];traps=[];gems=[];DY=[];corpses=[];
 for(let x=0;x<C;x++)for(let y=0;y<Hh;y++)if(!x||!y||x==C-1||y==Hh-1)M[y*C+x]=1;
 for(let i=0,n=C*Hh/14|0;i<n;i++){const x=1+r()*(C-2)|0,y=1+r()*(Hh-2)|0,l=1+r()*3|0,h=r()<.5;
  for(let k=0;k<l;k++){const xx=x+(h?k:0),yy=y+(h?0:k);if(xx<C-1&&yy<Hh-1&&!(yy>Hh-5&&Math.abs(xx-C/2)<3))M[yy*C+xx]=1}}
 if(L%3!=2)for(let y=5;y<Hh-5;y+=6){for(let x=1;x<C-1;x++)if(!M[y*C+x])M[y*C+x]=1;for(let k=0;k<3;k++)M[y*C+(1+r()*(C-2)|0)]=0}
 for(let i=0,n=C*Hh/40|0;i<n;i++){const x=1+r()*(C-2)|0,y=1+r()*(Hh-2)|0;if(!M[y*C+x]&&!(y>Hh-5&&Math.abs(x-C/2)<3))M[y*C+x]=2}
 if(L%5==4)for(let y=3;y<Hh-5;y+=3)for(let x=2;x<C-2;x+=3)M[y*C+x]=1;
 const sx=C/2|0,sy=Hh-2,seen=new Uint8Array(C*Hh),stk=[sy*C+sx];cells=[];seen[stk[0]]=1;
 while(stk.length){const i=stk.pop()!,x=i%C,y=i/C|0;if(Math.hypot(x-sx,y-sy)>6)cells.push([x,y]);
  for(const[d,e]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(y+e)*C+x+d;if(!M[j]&&!seen[j]){seen[j]=1;stk.push(j)}}}
 cells.sort(()=>r()-.5);
 for(const[x,y]of cells){if(doors.length>=3+(L>>3))break;const i=y*C+x;
  if(M[i-1]==1&&M[i+1]==1&&!M[i-C]&&!M[i+C]&&Dm[i-C]<0&&Dm[i+C]<0&&Dm[i-1]<0&&r()<.6){Dm[i]=doors.length;doors.push({x:x*T+T/2,y:y*T+T/2,o:0,v:true})}
  else if(M[i-C]==1&&M[i+C]==1&&!M[i-1]&&!M[i+1]&&Dm[i-1]<0&&Dm[i+1]<0&&r()<.6){Dm[i]=doors.length;doors.push({x:x*T+T/2,y:y*T+T/2,o:0,v:false})}}
 cells=cells.filter(c=>Dm[c[1]*C+c[0]]<0);
 for(let k=0;k<Math.min(8,2+(L/6|0));k++){const c=cells[cells.length-1-k];if(c)traps.push({x:c[0]*T+T/2,y:c[1]*T+T/2,p:r()*2,h:0})}
 FG=[];for(let i=0;i<10;i++)FG.push({x:r()*C*T,y:r()*Hh*T,s:160+r()*140,p:r()*6});DU=[];for(let i=0;i<40;i++)DU.push({x:r()*C*T,y:r()*Hh*T,p:r()*6});
 torches=[];for(let y=1;y<Hh-1;y++)for(let x=1;x<C-1;x++)if(M[y*C+x]==1&&!M[(y+1)*C+x]&&r()<.18)torches.push({x:x*T+T/2,y:y*T+T-6,p:r()*6});
 P={x:sx*T+T/2,y:sy*T+T/2,hp:1+sv.hp,mh:1+sv.hp,r:11,a:-1.57,cd:.2,mv:false,ra:-1.57,hf:0,st:0,hc:0,kc:0,sl:0,sa:0};CP={x:P.x+20,y:P.y+20};
 const boss=L%10==0,n=boss?Math.min(2+(L*.3|0),5)+1:Math.min(2+(L*.3|0),14);E=[];
 for(let i=0;i<n&&i<cells.length;i++){const b=boss&&!i,hp=b?25+L*3:1+(L/8|0);
  E.push({x:cells[i][0]*T+T/2,y:cells[i][1]*T+T/2,a:r()*6.28,hp,mh:hp,r:b?19:11,boss:b,ph:0,cd:1,al:0,w:r()*2,dir:r()<.5?1:-1,sp:(42+L*.5+r()*22)*(b?.7:1),lx:0,ly:0,tg:null,bl:false,rg:b?300:210,fv:b?1.1:.65,hf:0,pop:0,sus:0,sc:0,bt:b?((L/10|0)+3)%4:0,bs:b&&((L/10|0)+3)%4==3?380:230,wp:wps(cells[i][0]*T+T/2,cells[i][1]*T+T/2),wi:0,sentry:!b&&i%3==0})}
 intro=demo?0:1.8;endT=0;if(!demo)music(((L-1)/10|0)%3);const tt=document.getElementById('tt')!;tt.textContent=th.n+' — مرحله '+L;if(!demo){tt.className='show';document.body.classList.add('cine');setTimeout(()=>{tt.className='';document.body.classList.remove('cine')},1800)}
 state=demo?'menu':'play';if(!demo)ov.style.display='none';
}
function fin(win:boolean){if(state!='play')return;state=win?'win':'over';if(win){endT=1.5;for(const g of gems){earn+=g.v;sv.coins+=g.v}gems=[];for(let i=0;i<40;i++)spark(P.x,P.y,1,[Math.random(),1,Math.random(),1]);sfx(660,.6,'triangle',.1,1.5);sfx(880,.9,'sine',.08,1.2)}else sfx(90,.6,'sawtooth',.12);
 if(win){const b=10+lv*2;earn+=b;sv.coins+=b;sv.best=Math.max(sv.best,Math.min(150,lv+1))}persist();setTimeout(win?winUI:overUI,win?1500:600)}
function shoot(e:any,a:number){const n=e.boss?(e.ph>0?5:3):1;for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.3+(Math.random()-.5)*.1;Bu.push({x:e.x,y:e.y,vx:Math.cos(b)*(e.bs||230),vy:Math.sin(b)*(e.bs||230),f:false,l:2})}}
function kill(e:any){E.splice(E.indexOf(e),1);const c=e.boss?60+lv*2:3+(lv/6|0),n=e.boss?8:3;for(let i=0;i<n;i++)gems.push({x:e.x,y:e.y,v:Math.ceil(c/n),vx:(Math.random()-.5)*160,vy:(Math.random()-.5)*160,t:0});DY.push({x:e.x,y:e.y,a:e.ra??e.a,b:e.boss,t:.5});corpses.push({x:e.x,y:e.y,a:e.ra??e.a,b:e.boss,f:false});sfx(180,.25,'sawtooth',.08);shake=Math.max(shake,3);spark(e.x,e.y,14,[1,.2,.2,1]);if(!E.length)fin(true)}
function noise(x:number,y:number,r:number){for(const e of E)if(e.al<=0&&e.sus<=0&&Math.hypot(e.x-x,e.y-y)<r){e.sus=3.5;e.lx=x;e.ly=y;e.pop=.5}}
function walk(e:any,tx:number,ty:number,s:number,dt:number){const a=Math.atan2(ty-e.y,tx-e.x);e.a=turn(e.a,a,dt*6);move(e,Math.cos(a)*s,Math.sin(a)*s,dt);return Math.hypot(tx-e.x,ty-e.y)}
const mkMin=(x:number,y:number)=>({x,y,a:0,hp:1+(lv/8|0),mh:1+(lv/8|0),r:11,boss:false,ph:0,cd:1,al:2,w:0,dir:1,sp:60,lx:P.x,ly:P.y,tg:null,bl:false,rg:210,fv:.65,hf:0,pop:0,sus:0,sc:0,bt:0,bs:230,wp:[[x,y]],wi:0,sentry:false});
function bossAI(e:any,dt:number,see:boolean,an:number){
 const ph=e.hp<e.mh*.33?2:e.hp<e.mh*.66?1:0;
 if(ph!=e.ph){e.ph=ph;e.al=2;e.lx=P.x;e.ly=P.y;shake=8;sfx(70,.6,'sawtooth',.14);if(ph&&e.bt==2)for(let i=0;i<2;i++){let x=e.x+(i?30:-30);if(hitW(x,e.y,11))x=e.x;E.push(mkMin(x,e.y))}}
 if(e.bt==1&&e.al>0){e.bc=(e.bc??4)-dt;if(e.bc<=0&&see){e.chg=.8;e.bc=5;e.ca=an}}
 if(e.chg>0){e.chg-=dt;e.a=e.ca;if(e.chg<=0)e.dsh=.5}
 else if(e.dsh>0){e.dsh-=dt;move(e,Math.cos(e.ca)*400,Math.sin(e.ca)*400,dt);if(Math.hypot(e.x-P.x,e.y-P.y)<e.r+P.r&&P.hc<=0){P.hc=1;P.hp--;P.hf=.25;shake=7;if(P.hp<=0)fin(false)}}
 if(e.bt==2&&e.al>0){e.rb=(e.rb??3)-dt;if(e.rb<=0){e.rb=4;for(let i=0;i<12;i++){const a=i*.5236+tm;Bu.push({x:e.x,y:e.y,vx:Math.cos(a)*170,vy:Math.sin(a)*170,f:false,l:3})}}}
 if(e.bt==3&&e.al>0){e.tp=(e.tp??5)-dt;if(e.tp<=0){e.tp=6;const c=cells[Math.random()*cells.length|0];spark(e.x,e.y,12,[.7,.4,1,1]);e.x=c[0]*T+T/2;e.y=c[1]*T+T/2;spark(e.x,e.y,12,[.7,.4,1,1])}}
}
/* Hunter-Assassin-style guard AI: patrol / sentry sweep -> suspicion (noise, corpses) -> alert (shout, advance+shoot) -> search -> patrol */
function think(e:any,dt:number){
 const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy),an=Math.atan2(dy,dx),df=Math.abs(nm(an-e.a+3.1416)-3.1416);
 const see=d<e.rg*(dark?.55:1)&&(df<e.fv||d<36)&&los(e.x,e.y,P.x,P.y);
 if(e.al<=0&&e.sus<=0)for(const c of corpses)if(!c.f&&Math.hypot(c.x-e.x,c.y-e.y)<e.rg*.7&&Math.abs(nm(Math.atan2(c.y-e.y,c.x-e.x)-e.a+3.1416)-3.1416)<e.fv&&los(e.x,e.y,c.x,c.y)){c.f=true;e.sus=5;e.lx=c.x;e.ly=c.y;e.pop=.6;sfx(300,.15,'triangle',.05)}
 if(see){if(e.al<=0){e.pop=.6;sfx(420,.12,'square',.04);e.cd=Math.max(e.cd,.45);for(const o of E)if(o!=e&&o.al<=0&&Math.hypot(o.x-e.x,o.y-e.y)<200){o.al=2;o.sus=0;o.lx=P.x;o.ly=P.y}}e.al=2;e.sus=0;e.sc=0;e.lx=P.x;e.ly=P.y}
 if(e.boss)bossAI(e,dt,see,an);
 const was=e.al>0;e.al-=dt;e.cd-=dt;if(e.sus>0)e.sus-=dt;if(was&&e.al<=0)e.sc=2.6;
 if(e.chg>0||e.dsh>0)return;
 if(e.al>0){
  if(see){e.a=turn(e.a,an,dt*8);if(e.cd<=0){shoot(e,an);e.cd=e.boss?(e.ph>0?.55:.8):Math.max(.55,1.3-lv*.008)}if(d>(e.boss?190:130))walk(e,P.x,P.y,e.sp*.85,dt)}
  else walk(e,e.lx,e.ly,e.sp*1.3,dt);
 }else if(e.sc>0){e.sc-=dt;e.a+=Math.sin(tm*2.4+e.x)*dt*2.4}
 else if(e.sus>0){if(walk(e,e.lx,e.ly,e.sp*.8,dt)<10)e.a+=dt*1.7*e.dir}
 else if(e.sentry){if(e.a0===undefined)e.a0=e.a;e.a=e.a0+Math.sin(tm*.8+e.x)*1.1}
 else{const w=e.wp[e.wi];if(e.w>0){e.w-=dt;e.a+=dt*.9*e.dir}else if(walk(e,w[0],w[1],e.sp,dt)<8||e.bl){e.wi=(e.wi+1)%e.wp.length;e.w=.7+Math.random()*1.2;e.dir=-e.dir}}
}
function update(dt:number){
 tm+=dt;shake*=Math.pow(.01,dt);if(intro>0){intro-=dt;return}if(state=='win')endT-=dt;const dpr=R.w/innerWidth;let vx=0,vy=0;
 if(joy){const dx=joy.x-joy.x0,dy=joy.y-joy.y0,l=Math.hypot(dx,dy),j=55*dpr;if(l>8*dpr){const k=Math.min(l,j)/j;vx=dx/l*k;vy=dy/l*k}}
 P.mv=!!(vx||vy);if(P.mvp&&!P.mv)P.st=.25;P.mvp=P.mv;P.st=Math.max(0,P.st-dt);P.hf=Math.max(0,P.hf-dt);P.ra=turn(P.ra,P.a,dt*14);if(P.mv&&Math.random()<dt*22)spark(P.x,P.y+6,1,[.6,.6,.75,1]);
 if(P.mv){move(P,vx*(125+sv.spd*9),vy*(125+sv.spd*9),dt);P.a=Math.atan2(vy,vx);P.cd=Math.max(P.cd,.15)}
 else{P.cd-=dt;const w=WP[sv.we];if(!w.melee){let t:any=null,bd=w.r;for(const e of E){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd&&los(P.x,P.y,e.x,e.y)){bd=d;t=e}}
  if(t){P.a=Math.atan2(t.y-P.y,t.x-P.x);if(P.cd<=0){for(let i=0;i<w.p;i++){const a=P.a+(w.p>1?(i-(w.p-1)/2)*w.s/(w.p-1):0);Bu.push({x:P.x,y:P.y,vx:Math.cos(a)*w.sp,vy:Math.sin(a)*w.sp,f:true,l:w.l,d:w.d})}P.cd=Math.max(.14,w.cd);P.fl=.07;sfx(520,.06,'square',.05);shake=Math.max(shake,1.5);noise(P.x,P.y,200)}}}}
 /* knife: silent kill on unaware guards, heavy hit otherwise (always available) */
 P.kc-=dt;P.sl=Math.max(0,P.sl-dt);
 if(P.kc<=0)for(const e of E){if(Math.hypot(e.x-P.x,e.y-P.y)<P.r+e.r+9){const un=e.al<=0&&e.sus<=0&&!e.boss;e.hp-=un?99:2+sv.kd*.8;e.hf=.15;P.kc=Math.max(.15,.4-sv.kr*.04);P.sl=.2;P.sa=Math.atan2(e.y-P.y,e.x-P.x);spark(e.x,e.y,6,[1,.3,.3,1]);sfx(260,.1,'sawtooth',.07);shake=Math.max(shake,2.5);if(e.hp<=0)kill(e);else{e.al=2;e.lx=P.x;e.ly=P.y}break}}
 if(P.mv&&Math.hypot(vx,vy)>.55)noise(P.x,P.y,95*(1-sv.qt*.12));
 P.fl-=dt;CP.x+=(P.x-Math.cos(P.a)*28-CP.x)*Math.min(1,dt*4);CP.y+=(P.y-Math.sin(P.a)*28-CP.y)*Math.min(1,dt*4);
 for(const e of E.slice())think(e,dt);
 for(const e of E){e.ra=turn(e.ra??e.a,e.a,dt*12);e.hf=Math.max(0,e.hf-dt);e.pop=Math.max(0,e.pop-dt)}
 for(const d of doors){const near=Math.hypot(P.x-d.x,P.y-d.y)<38||E.some(e=>Math.hypot(e.x-d.x,e.y-d.y)<38),was=d.o;d.o+=((near?1:0)-d.o)*Math.min(1,dt*7);if(was<.05&&d.o>=.05)sfx(200,.2,'square',.04)}
 dark=!torches.some(t=>Math.hypot(t.x-P.x,t.y-P.y)<125);
 for(const t of traps){const ph=(tm*.6+t.p)%2;t.h=ph<.5?Math.min(1,ph*8):ph<.8?1-(ph-.5)/.3:0;t.warn=ph>1.6;
  if(t.h>.7&&Math.hypot(t.x-P.x,t.y-P.y)<14&&P.hc<=0&&state=='play'){P.hc=1;P.hp--;P.hf=.25;shake=5;sfx(110,.25,'square',.1);if(P.hp<=0)fin(false)}}P.hc-=dt;
 for(let i=gems.length-1;i>=0;i--){const g=gems[i];g.t+=dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.vx*=.9;g.vy*=.9;const d=Math.hypot(P.x-g.x,P.y-g.y);if(g.t>.35&&d<80+sv.mg*25)g.fly=true;
  if(g.fly){const a=Math.atan2(P.y-g.y,P.x-g.x),s=200+g.t*250;g.x+=Math.cos(a)*s*dt;g.y+=Math.sin(a)*s*dt}
  if(d<12&&g.t>.35){earn+=g.v;sv.coins+=g.v;spark(g.x,g.y,5,[.4,1,.6,1]);sfx(900+Math.random()*200,.12,'sine',.05);gems.splice(i,1)}}
 for(let i=DY.length-1;i>=0;i--)if((DY[i].t-=dt)<=0)DY.splice(i,1);
 for(let i=Bu.length-1;i>=0;i--){const b=Bu[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;let rm=b.l<=0||solid(b.x,b.y);
  if(!rm){if(b.f){for(const e of E)if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+3){e.hp-=(b.d||1)*(1+sv.dmg*.7);e.hf=.12;sfx(300,.08,'square',.04);rm=true;e.al=2;e.lx=P.x;e.ly=P.y;spark(e.x,e.y,4,[1,.2,.2,1]);if(e.hp<=0)kill(e);break}}
   else if(Math.hypot(P.x-b.x,P.y-b.y)<P.r+3){rm=true;P.hp--;P.hf=.25;move(P,b.vx*.05,b.vy*.05,1);sfx(110,.3,'square',.1);shake=6;navigator.vibrate?.(40);spark(P.x,P.y,6,[.3,1,1,1]);if(P.hp<=0)fin(false)}}
  if(rm)Bu.splice(i,1)}
 for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.x+=f.vx*dt;f.y+=f.vy*dt;if((f.l-=dt)<=0)FX.splice(i,1)}
 hud.textContent=`${dark?'🌑 ':''}مرحله ${lv}   ${'❤'.repeat(Math.max(0,P.hp))}   👁 ${E.length}   💰 ${sv.coins}${E.some(e=>e.boss)?'   👑 '+Math.ceil(E.find(e=>e.boss).hp/E.find(e=>e.boss).mh*100)+'%':''}`;
}
/* ---------- render (WebGL2) ---------- */
let alarm=0;
function render(){
 const ez=intro>0?1-Math.pow(intro/1.8,3):1;let sc=R.w/440*(intro>0?.7+.3*ez:1)*(state=='win'?1+.3*(1-Math.max(0,endT)/1.5):1);
 const vw=R.w/sc,vh=R.h/sc,tx=state=='menu'?C*T/2+Math.sin(tm*.15)*90:intro>0?C*T/2+(P.x-C*T/2)*ez:P.x,ty=state=='menu'?Hh*T/2+Math.cos(tm*.11)*120:intro>0?Hh*T/2+(P.y-Hh*T/2)*ez:P.y;
 const cx=C*T<vw?(C*T-vw)/2:Math.max(0,Math.min(C*T-vw,tx-vw/2)),cy=Hh*T<vh?(Hh*T-vh)/2:Math.max(0,Math.min(Hh*T-vh,ty-vh/2));
 R.begin(cx+(Math.random()-.5)*shake,cy+(Math.random()-.5)*shake,sc);
 alarm+=((E.some(e=>e.al>0)?1:0)-alarm)*.06;const pl=.5+.5*Math.sin(tm*6),lab=th===TH[2];
 R.amb=[th.amb[0]+.22*alarm*pl,th.amb[1]*(1-.3*alarm),th.amb[2]*(1-.3*alarm)];
 R.light(P.x,P.y,(dark?210:290)+sv.nv*18,1.1,[1,.95,.85]);if(P.fl>0)R.light(P.x,P.y,120,1.5,[1,.9,.5]);
 for(const t of torches)if(Math.abs(t.x-P.x)<280&&Math.abs(t.y-P.y)<360){const fk=lab&&Math.sin(tm*23+t.p*9)>.93?.25:1;R.light(t.x,t.y+10,140+8*Math.sin(tm*9+t.p),1.25*fk,th.lamp)}
 for(const e of E)if(Math.abs(e.x-P.x)<300&&Math.abs(e.y-P.y)<380){const a=e.ra??e.a;R.light(e.x,e.y,e.rg,e.al>0?1.3:.8,e.al>0?[1,.3,.3]:[1,.9,.7],[Math.cos(a),Math.sin(a)],Math.cos(e.fv))}
 const x0=Math.max(0,cx/T|0),x1=Math.min(C,(cx+vw)/T+1|0),y0=Math.max(0,cy/T|0),y1=Math.min(Hh,(cy+vh)/T+1|0);
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*C+x,X=x*T+T/2,Y=y*T+T/2;
  if(M[i]!=1){R.quad(X,Y,T,T,S['floor'+V[i]],th.fl);if(y>0&&M[i-C]==1)R.quad(X,y*T+9,T,18,S.grad,[0,0,0,.55],0);
   if(M[i]==2){R.quad(X+4,Y+6,T,T*.9,S.shadow,[1,1,1,1],0);R.quad(X,Y,T*.92,T*.92,S.crate)}}
  else if(y<Hh-1&&!M[i+C]){R.quad(X,y*T+(T-12)/2,T,T-12,S.wallTop,th.wl);R.quad(X,y*T+T-6,T,12,S.wallFront,[th.wl[0]*.8,th.wl[1]*.8,th.wl[2]*.8,1])}
  else R.quad(X,Y,T,T,S.wallTop,th.wl)}
 for(const d of doors){const w=T/2*(1-d.o*.92),a:Col=[th.wl[0]*.7,th.wl[1]*.85,1,1];
  if(d.v){R.quad(d.x-T/2+w/2,d.y,w,T-4,S.wallFront,a);R.quad(d.x+T/2-w/2,d.y,w,T-4,S.wallFront,a)}else{R.quad(d.x,d.y-T/2+w/2,T-4,w,S.wallFront,a);R.quad(d.x,d.y+T/2-w/2,T-4,w,S.wallFront,a)}}
 for(const t of traps)R.quad(t.x,t.y,28,28,S.spike,[1,1,1,.4+.6*t.h]);
 for(const t of torches)R.quad(t.x,t.y-6,5,12,S.white,[.5,.35,.2,1],0);
 const sh=(o:any)=>R.quad(o.x+4,o.y+7,o.r*3,o.r*2.2,S.shadow,[1,1,1,1],0);for(const e of E)sh(e);sh(P);
 R.add(true);
 for(const e of E){const a=e.al>0,fv=e.fv,hit=[e.x,e.y],col:Col=a?[1,.2,.2,.4]:[1,.8,.4,.22],edge:Col=[col[0],col[1],col[2],0];let pr:number[]|null=null;const ra=e.ra??e.a;
  for(let i=0;i<=16;i++){const an=ra-fv+fv*2*i/16;let d=0;while(d<e.rg&&!solid(e.x+Math.cos(an)*d,e.y+Math.sin(an)*d))d+=10;const q=[e.x+Math.cos(an)*d,e.y+Math.sin(an)*d];if(pr)R.tri(hit,pr,q,S.white,col,edge,edge,0);pr=q}}
 R.add(false);
 for(const d of DY){const p=1-d.t/.5,s=(d.b?3.4:3)*11*(1-p*.5);R.quad(d.x,d.y,s,s,S[d.b?'boss':th.foe],[1,.6,.6,1-p],0,d.a+p*2.5+ROT)}
 for(const c of corpses)R.quad(c.x,c.y,c.b?36:30,c.b?36:30,S[c.b?'boss':th.foe],[.35,.3,.3,.9],1,c.a+.6+ROT);
 for(const e of E){const s=e.r*(e.boss?3.4:3),b=e.mvd?Math.sin(tm*12+e.x)*.06:0;R.quad(e.x,e.y,s*(1+b),s*(1-b),S[e.boss?'boss':th.foe],e.hf>0?[2.4,2.4,2.4,1]:[1,1,1,1],e.hf>0?0:1,(e.ra??e.a)+ROT)}
 for(const g of gems)R.quad(g.x,g.y+Math.sin(tm*6+g.x)*1.5,12,14,S.gem,[.5,1,.9,1],0);
 R.quad(CP.x,CP.y+Math.sin(tm*3)*2,34,34,S.fairy,[1,1,1,1],0);
 if(P.hp>0){const sp=P.mv?Math.sin(tm*16):0,sq=P.st>0?.12*P.st/.25:0;R.quad(P.x,P.y,50*(1+.05*sp+sq),50*(1-.05*sp-sq),S.hero,P.hf>0?[2.4,2.4,2.4,1]:[1,1,1,1],P.hf>0?0:1,P.ra+ROT)}
 for(const e of E)if(e.al>0){const k=1+e.pop*1.5;R.quad(e.x,e.y-e.r-14,12*k,17*k,S.excl,[1,.35,.3,1],0)}
 for(const f of FG)R.quad(f.x+Math.sin(tm*.15+f.p)*70,f.y+Math.cos(tm*.11+f.p)*40,f.s*1.6,f.s,S.glow,[th.fog[0],th.fog[1],th.fog[2],lab?.1:.07],0);
 R.add(true);
 for(const t of torches)R.quad(t.x,t.y+24,120,70,S.glow,[th.lamp[0],th.lamp[1],th.lamp[2],.16],0);
 for(const u of DU)R.quad(u.x+Math.sin(tm*.4+u.p)*20,((u.y-tm*6)%(Hh*T)+Hh*T)%(Hh*T),5,5,S.glow,[1,1,1,.35*(.5+.5*Math.sin(tm+u.p))],0);
 for(const d of doors)R.quad(d.x,d.y,10,10,S.glow,d.o>.5?[.3,1,.4,.9]:[1,.3,.3,.9],0);
 for(const t of traps)if(t.warn)R.quad(t.x,t.y,34,34,S.glow,[1,.2,.2,.5+.4*Math.sin(tm*30)],0);
 for(const e of E)if(e.al>0)R.quad(e.x+Math.cos(e.a)*e.r*.7,e.y+Math.sin(e.a)*e.r*.7,16,16,S.glow,[1,.2,.2,.9],0);
 for(const g of gems)R.quad(g.x,g.y,22,22,S.glow,[.3,1,.8,.6],0);
 for(const b of Bu)R.quad(b.x,b.y,18,18,S.bullet,b.f?[.4,1,1,1]:[1,.6,.2,1],0);
 for(const f of FX)R.quad(f.x,f.y,10,10,S.glow,[f.c[0],f.c[1],f.c[2],Math.min(1,f.l*2)],0);
 if(P.sl>0){const k=1-P.sl/.2;R.quad(P.x+Math.cos(P.sa)*16,P.y+Math.sin(P.sa)*16,44,44*(.4+k),S.glow,[.8,.9,1,.9*(1-k)],0,P.sa)}
 for(const e of E)if(e.chg>0)R.quad(e.x+Math.cos(e.ca)*120,e.y+Math.sin(e.ca)*120,240,8,S.white,[1,.2,.2,.5],0,e.ca);
 R.quad(CP.x,CP.y,60,60,S.glow,[.6,.8,1,.35],0);if(P.fl>0)R.quad(P.x,P.y,90,90,S.glow,[1,.9,.5,.8],0);
 R.add(false);R.flush();
}
/* ---------- input & UI ---------- */
cv.onpointerdown=e=>{if(state!='play'||joy)return;const d=R.w/innerWidth;joy={id:e.pointerId,x0:e.clientX*d,y0:e.clientY*d,x:e.clientX*d,y:e.clientY*d};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(joy&&e.pointerId==joy.id){const d=R.w/innerWidth;joy.x=e.clientX*d;joy.y=e.clientY*d}};
cv.onpointerup=cv.onpointercancel=e=>{if(joy&&e.pointerId==joy.id)joy=null};
oncontextmenu=()=>false;
const show=(h:string)=>{ov.innerHTML=h;ov.style.display='flex'};
const W=window as any;W.go=()=>start(sv.sel);W.sel=(d:number)=>{sv.sel=Math.max(1,Math.min(sv.best,sv.sel+d));menu()};W.menu=menu;W.next=()=>start(lv+1);
function menu(){start(Math.max(1,Math.min(sv.best,sv.sel)),true);state='menu';hud.textContent='';
 show(`<div class="lg">شکارچی سایه</div><div class="sub">SHADOW HUNTER</div><div class="pill">💰 ${sv.coins}</div>
 <div class="sel"><button class="rb" onclick="sel(-1)">◀</button><div class="lvl"><small>مرحله</small><b>${sv.sel}</b>${sv.sel%10?'':'<i>👑 باس</i>'}</div><button class="rb" onclick="sel(1)">▶</button></div>
 <button class="play" onclick="go()">▶ شروع</button><button class="sec" onclick="shop('w')">🛒 فروشگاه</button>
 <small class="hint">با چاقو از پشتِ دشمنِ بی‌خبر بکش. آهسته حرکت کن تا صدایی نکنی؛ جنازه‌ها را هم نگهبان‌ها می‌بینند.</small>`)}
function winUI(){show(`<h1>✅ مرحله ${lv} تمام شد</h1><p>+${earn} 💰</p>${lv<150?'<button onclick="next()">مرحله بعد</button>':'<h2>🏆 همه‌ی مراحل تمام شد!</h2>'}<button onclick="menu()">منو</button>`)}
function overUI(){show(`<h1>☠ کشته شدی</h1><p>+${earn} 💰</p><button onclick="go()">دوباره</button><button onclick="menu()">منو</button>`)}
const AB:any[]=[['spd','سرعت حرکت','👟','سریع‌تر برو'],['hp','جان','❤','یک قلب بیشتر'],['kd','قدرت چاقو','🗡','ضربه‌ی سنگین‌تر به باس و سپردار'],['kr','سرعت چاقو','⚡','ضربه‌های پشت‌سرهم‌تر'],['dmg','قدرت تیر','💥','برای سلاح‌های گرم'],['mg','آهن‌ربای جواهر','🧲','جذب از دورتر'],['qt','بی‌صدا','🤫','سروصدای کمتر هنگام حرکت'],['nv','دید شب','🌙','نور بیشتر دور قهرمان']];
const abCost=(l:number)=>Math.round(60*Math.pow(1.6,l));
function shop(t='w'){state='menu';
 const tabs=[['w','⚔ سلاح‌ها'],['a','✨ ابلیتی‌ها']].map(([k,n])=>`<button class="tab${k==t?' on':''}" onclick="shop('${k}')">${n}</button>`).join('');
 const body=t=='w'?WP.map((w,i)=>`<div class="card${sv.we==i?' eq':''}"><div class="ic">${w.i}</div><b>${w.n}</b><small>${w.melee?'کشتن بی‌صدا، همیشه همراهت':'شلیک خودکار هنگام ایستادن'}</small>${sv.wo[i]?`<button class="buy" ${sv.we==i?'disabled':''} onclick="eq(${i})">${sv.we==i?'انتخاب‌شده':'انتخاب'}</button>`:`<button class="buy" ${sv.coins<w.c?'disabled':''} onclick="wb(${i})">${w.c} 💰</button>`}</div>`).join('')
 :AB.map(([k,n,i,d])=>{const l=sv[k]||0;return `<div class="card"><div class="ic">${i}</div><b>${n}</b><small>${d}</small><div class="lv">${'■'.repeat(l)}${'□'.repeat(8-l)}</div><button class="buy" ${l>=8||sv.coins<abCost(l)?'disabled':''} onclick="ub('${k}')">${l>=8?'حداکثر':abCost(l)+' 💰'}</button></div>`}).join('');
 show(`<h2>🛒 فروشگاه</h2><div class="pill">💰 ${sv.coins}</div><div class="tabs">${tabs}</div><div class="grid">${body}</div><button class="sec" onclick="menu()">بازگشت</button>`)}
W.shop=shop;W.eq=(i:number)=>{sv.we=i;persist();shop('w')};W.wb=(i:number)=>{if(sv.coins>=WP[i].c){sv.coins-=WP[i].c;sv.wo[i]=1;sv.we=i;persist()}shop('w')};W.ub=(k:string)=>{const l=sv[k]||0;if(l<8&&sv.coins>=abCost(l)){sv.coins-=abCost(l);sv[k]=l+1;persist()}shop('a')};
let last=0;function loop(t:number){const dt=Math.min(.05,(t-last)/1e3||0);last=t;if(state=='play'||state=='win')update(dt*(state=='win'?.35:1));else tm+=dt;if(E.length||state!='menu')render();requestAnimationFrame(loop)}
menu();requestAnimationFrame(loop);
