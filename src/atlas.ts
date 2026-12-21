// Procedural sprite atlas (placeholder art). Replace with a real spritesheet by loading an Image instead.
const N=['white','glow','floor0','floor1','floor2','floor3','wallTop','wallFront','hero','foe','boss','fairy','shadow','bullet','grad','crate','spike','gem','excl'];
export function makeAtlas(){
 const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d')!;
 const S:Record<string,number[]>={};N.forEach((n,i)=>S[n]=[((i%8)*128+2)/1024,(Math.floor(i/8)*128+2)/1024,124/1024,124/1024]);
 const cell=(n:string,f:()=>void)=>{const i=N.indexOf(n);g.save();g.translate((i%8)*128,Math.floor(i/8)*128);g.scale(2,2);g.beginPath();g.rect(0,0,64,64);g.clip();f();g.restore()};
 const rg=(r:number,stops:[number,string][])=>{const q=g.createRadialGradient(32,32,0,32,32,r);stops.forEach(([o,s])=>q.addColorStop(o,s));return q};
 cell('white',()=>{g.fillStyle='#fff';g.fillRect(0,0,64,64)});
 cell('glow',()=>{g.fillStyle=rg(32,[[0,'#fff'],[.4,'rgba(255,255,255,.4)'],[1,'rgba(255,255,255,0)']]);g.fillRect(0,0,64,64)});
 cell('shadow',()=>{g.fillStyle=rg(30,[[0,'rgba(0,0,0,.7)'],[1,'rgba(0,0,0,0)']]);g.fillRect(0,0,64,64)});
 cell('bullet',()=>{g.fillStyle=rg(14,[[0,'#fff'],[.5,'#9ff'],[1,'rgba(100,255,255,0)']]);g.fillRect(0,0,64,64)});
 for(let k=0;k<4;k++)cell('floor'+k,()=>{g.fillStyle=k&1?'#2a2040':'#241b38';g.fillRect(0,0,64,64);
  for(let i=0;i<40;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.2)';g.fillRect(Math.random()*64,Math.random()*64,2,2)}
  g.fillStyle='rgba(255,255,255,.08)';g.fillRect(2,2,60,2);g.fillRect(2,2,2,60);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,62,64,2);g.fillRect(62,0,2,64);
  if(k==3){g.strokeStyle='rgba(0,0,0,.5)';g.beginPath();g.moveTo(10,20);g.lineTo(26,30);g.lineTo(34,24);g.lineTo(50,44);g.stroke()}});
 const bricks=(h:number)=>{g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1.5;for(let y=0;y<h;y+=16){g.strokeRect(-2,y,68,16);for(let x=(y/16&1)*16+16;x<64;x+=32){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+16);g.stroke()}}};
 cell('wallTop',()=>{g.fillStyle='#4b3a6b';g.fillRect(0,0,64,64);for(let i=0;i<20;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.14)';g.fillRect(Math.random()*64,Math.random()*64,16,16)}bricks(64);g.fillStyle='rgba(255,255,255,.15)';g.fillRect(0,0,64,3)});
 cell('wallFront',()=>{g.fillStyle='#352850';g.fillRect(0,0,64,64);bricks(64);g.fillStyle='#7357a8';g.fillRect(0,0,64,3)});
 const outline=()=>{g.strokeStyle='#1a1024';g.lineWidth=2;g.lineJoin='round'};
 cell('hero',()=>{outline();g.translate(32,32);const E=(x:number,y:number,rx:number,ry:number,f:string)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.28);g.fill();g.stroke()};
  E(-14,-14,14,6,'#fff');E(-14,14,14,6,'#fff');                    // twin tails (tinted by vertex color)
  E(-4,0,17,21,'#8a78c8');E(0,13,8,6,'#a898e0');E(0,-13,8,6,'#a898e0'); // cloak + shoulders
  g.fillStyle='#2e2e3a';g.fillRect(14,-4,16,8);g.strokeRect(14,-4,16,8); // weapon
  E(-2,0,16,16,'#fff');E(6,0,12,13,'#ffe3cf');                       // hair + face
  for(const s of[-1,1]){E(13,s*6,3.5,4.5,'#fff');g.fillStyle='#3a2a66';g.beginPath();g.ellipse(14,s*6,2.5,3.5,0,0,6.28);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(15,s*5,1.2,0,6.28);g.fill()}});
 cell('fairy',()=>{g.translate(32,32);g.fillStyle='rgba(200,230,255,.6)';for(const s of[-1,1]){g.beginPath();g.ellipse(-8,s*18,16,7,s*.6,0,6.28);g.fill()}
  g.fillStyle='#fff';g.beginPath();g.arc(0,0,12,0,6.28);g.fill();g.fillStyle='#ffe3cf';g.beginPath();g.arc(4,0,8,0,6.28);g.fill();g.fillStyle='#4aa8ff';for(const s of[-1,1]){g.beginPath();g.arc(8,s*3.5,2.5,0,6.28);g.fill()}});
 const foe=(body:string,hood:string)=>{outline();g.translate(32,32);g.fillStyle='#2b2b36';g.fillRect(8,-3,22,6);g.strokeRect(8,-3,22,6);
  g.fillStyle=body;g.beginPath();g.ellipse(0,0,19,22,0,0,6.28);g.fill();g.stroke();g.fillStyle='#7a7a90';for(const s of[-1,1]){g.beginPath();g.ellipse(0,s*19,8,6,0,0,6.28);g.fill();g.stroke()}
  g.fillStyle=hood;g.beginPath();g.arc(2,0,13,0,6.28);g.fill();g.stroke();g.fillStyle='#fff';g.fillRect(9,-7,5,14)}; // visor (tinted)
 cell('foe',()=>foe('#5a4570','#17101f'));cell('boss',()=>{foe('#8a3be0','#1b0a30');g.fillStyle='#eee';for(const s of[-1,1]){g.beginPath();g.moveTo(-2,s*10);g.quadraticCurveTo(12,s*30,24,s*22);g.quadraticCurveTo(10,s*20,4,s*9);g.fill()}});
 cell('grad',()=>{const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
 cell('crate',()=>{g.fillStyle='#6b4a2e';g.fillRect(6,6,52,52);g.strokeStyle='#2a1a0e';g.lineWidth=3;g.strokeRect(6,6,52,52);g.strokeStyle='#a8743c';g.lineWidth=4;g.strokeRect(12,12,40,40);g.strokeStyle='#3a2412';g.beginPath();g.moveTo(12,12);g.lineTo(52,52);g.moveTo(52,12);g.lineTo(12,52);g.stroke();g.fillStyle='rgba(255,255,255,.12)';g.fillRect(6,6,52,6)});
 cell('spike',()=>{g.fillStyle='#2a2a36';g.fillRect(4,4,56,56);g.strokeStyle='#111';g.lineWidth=2;g.strokeRect(4,4,56,56);for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=14+i*18,y=14+j*18;g.fillStyle='#c8c8dc';g.beginPath();g.moveTo(x-6,y+6);g.lineTo(x,y-8);g.lineTo(x+6,y+6);g.closePath();g.fill();g.strokeStyle='#222';g.stroke()}});
 cell('gem',()=>{g.translate(32,32);g.fillStyle='#fff';g.strokeStyle='#124';g.lineWidth=2;g.beginPath();g.moveTo(0,-20);g.lineTo(16,-4);g.lineTo(0,22);g.lineTo(-16,-4);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(0,60,90,.25)';g.beginPath();g.moveTo(0,-20);g.lineTo(0,22);g.lineTo(-16,-4);g.closePath();g.fill()});
 cell('excl',()=>{g.fillStyle='#fff';g.strokeStyle='#300';g.lineWidth=3;g.fillRect(24,6,16,34);g.strokeRect(24,6,16,34);g.beginPath();g.arc(32,52,6,0,6.28);g.fill();g.stroke()});
 return {canvas:c,S};
}
