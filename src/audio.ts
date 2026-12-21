// Tiny WebAudio synth: sfx + procedural dark ambient music per theme (no audio files).
let ac:AudioContext|null=null,mt:any=0,muted=false;
const ctx=()=>{try{return ac||(ac=new (window.AudioContext||(window as any).webkitAudioContext)())}catch{return null}};
export function sfx(f:number,d:number,type:OscillatorType='sine',v=.06,k=.4){const a=ctx();if(!a||muted)return;if(a.state=='suspended')a.resume();
 const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f*k),t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d)}
const SC=[[110,131,98,123,147,165],[123,147,165,185,220,247],[98,196,147,233,175,262]];
export function music(th:number){clearInterval(mt);let i=0;mt=setInterval(()=>{const s=SC[th];sfx(s[i%s.length]/2,2.4,'triangle',.03,.98);if(i%3==0)sfx(s[(i*5)%s.length],.9,'sine',.02,.9);i++},1500)}
export const setMute=(m:boolean)=>{muted=m};
