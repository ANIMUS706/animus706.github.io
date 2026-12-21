// Minimal batched WebGL2 sprite renderer with a per-pixel 2D light pass. No game engine.
const VS=`#version 300 es
in vec2 p;in vec2 t;in vec4 c;in float l;
uniform vec2 cam;uniform float sc;uniform vec2 res;
out vec2 vt;out vec4 vc;out vec2 vw;out float vl;
void main(){vt=t;vc=c;vw=p;vl=l;vec2 s=(p-cam)*sc;gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,0,1);}`;
const FS=`#version 300 es
precision mediump float;
in vec2 vt;in vec4 vc;in vec2 vw;in float vl;
uniform sampler2D tex;uniform vec4 ld[32];uniform vec3 lc[32];uniform vec3 ls[32];uniform int nl;uniform vec3 amb;
out vec4 o;
void main(){vec4 k=texture(tex,vt)*vc;if(k.a<.01)discard;vec3 lit=vec3(1.);
 if(vl>.5){lit=amb;for(int i=0;i<32;i++){if(i>=nl)break;vec2 dv=vw-ld[i].xy;float f=max(0.,1.-length(dv)/ld[i].z);float s=1.;if(ls[i].z>-1.5)s=smoothstep(ls[i].z,ls[i].z+.3,dot(normalize(dv),ls[i].xy));lit+=lc[i]*f*f*ld[i].w*s;}}
 o=vec4(k.rgb*lit,k.a);}`;
export type Col=[number,number,number,number];
export class Renderer{
 gl:WebGL2RenderingContext;data=new Float32Array(9*6*3000);n=0;U:any={};
 w=1;h=1;sc=1;cx=0;cy=0;ld=new Float32Array(128);lc=new Float32Array(96);ls=new Float32Array(96);nl=0;amb=[.2,.18,.3];
 constructor(public cv:HTMLCanvasElement,atlas:HTMLCanvasElement){
  const gl=this.gl=cv.getContext('webgl2',{antialias:true,alpha:false})!;
  const sh=(t:number,s:string)=>{const x=gl.createShader(t)!;gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x)!);return x};
  const pr=gl.createProgram()!;gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,this.data.byteLength,gl.DYNAMIC_DRAW);
  [['p',2,0],['t',2,2],['c',4,4],['l',1,8]].forEach(([n,s,o]:any)=>{const i=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,36,o*4)});
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  for(const k of['cam','sc','res','nl','amb','ld[0]','lc[0]','ls[0]'])this.U[k]=gl.getUniformLocation(pr,k);
  gl.enable(gl.BLEND);this.add(false);
 }
 resize(){const d=Math.min(2,devicePixelRatio||1);this.w=this.cv.width=innerWidth*d;this.h=this.cv.height=innerHeight*d;this.gl.viewport(0,0,this.w,this.h)}
 begin(cx:number,cy:number,sc:number){this.cx=cx;this.cy=cy;this.sc=sc;this.nl=0;this.n=0;const g=this.gl;g.clearColor(.05,.04,.08,1);g.clear(g.COLOR_BUFFER_BIT)}
 light(x:number,y:number,r:number,i:number,c:number[],dir?:number[],cosHalf=-2){if(this.nl>=32)return;const k=this.nl++;this.ld.set([x,y,r,i],k*4);this.lc.set(c,k*3);this.ls.set(dir?[dir[0],dir[1],cosHalf]:[0,0,-2],k*3)}
 add(on:boolean){this.flush();this.gl.blendFunc(this.gl.SRC_ALPHA,on?this.gl.ONE:this.gl.ONE_MINUS_SRC_ALPHA)}
 v(x:number,y:number,u:number,t:number,c:Col,l:number){if(this.n>=3000*6)this.flush();this.data.set([x,y,u,t,c[0],c[1],c[2],c[3],l],this.n*9);this.n++}
 tri(a:number[],b:number[],c:number[],uv:number[],ca:Col,cb:Col,cc:Col,lit=0){const u=uv[0]+uv[2]/2,t=uv[1]+uv[3]/2;this.v(a[0],a[1],u,t,ca,lit);this.v(b[0],b[1],u,t,cb,lit);this.v(c[0],c[1],u,t,cc,lit)}
 /** centered, rotated textured quad */
 quad(x:number,y:number,w:number,h:number,uv:number[],col:Col=[1,1,1,1],lit=1,rot=0){
  const co=Math.cos(rot),si=Math.sin(rot),P=[[-w/2,-h/2,0,0],[w/2,-h/2,1,0],[w/2,h/2,1,1],[-w/2,h/2,0,1]].map(([dx,dy,a,b])=>[x+dx*co-dy*si,y+dx*si+dy*co,uv[0]+a*uv[2],uv[1]+b*uv[3]]);
  for(const i of[0,1,2,0,2,3])this.v(P[i][0],P[i][1],P[i][2],P[i][3],col,lit)}
 flush(){if(!this.n)return;const g=this.gl,U=this.U;
  g.uniform2f(U.cam,this.cx,this.cy);g.uniform1f(U.sc,this.sc);g.uniform2f(U.res,this.w,this.h);g.uniform1i(U.nl,this.nl);g.uniform3fv(U.amb,this.amb);g.uniform4fv(U['ld[0]'],this.ld);g.uniform3fv(U['lc[0]'],this.lc);g.uniform3fv(U['ls[0]'],this.ls);
  g.bufferSubData(g.ARRAY_BUFFER,0,this.data,0,this.n*9);g.drawArrays(g.TRIANGLES,0,this.n);this.n=0}
}
