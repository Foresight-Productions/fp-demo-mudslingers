// A rough wet pour, then two straight-edge passes. The canvas draws only while something moves.
addEventListener('DOMContentLoaded',()=>{const R=document.documentElement;if(!R.classList.contains('cine'))return;
if(!window.gsap||!window.ScrollTrigger){R.classList.remove('cine');return}
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
const $=s=>document.querySelector(s),st=$('.stage'),cv=$('#mud'),h1=$('.l1'),flat=$('.flat'),clean=$('.clean'),band=$('.band');
const S={b1:0,b2:0},rough=$('.rough');let W,H,tall,cut=[],gl=null,U={},T={},need=false,seen=true;
// each pass is a line with a direction: everything behind it is done
function size(){W=st.clientWidth;H=st.clientHeight;tall=W<=H;const mk=(deg,ex)=>{const a=deg*Math.PI/180,nx=Math.cos(a),ny=Math.sin(a),r=(Math.abs(nx)*W+Math.abs(ny)*H)/2;return{nx,ny,from:-r-ex,to:r+90}};cut=[mk(tall?62:14,120),mk(tall?242:194,90)]}
const at=(c,k)=>c.from+(c.to-c.from)*k;
function half(c,d,behind){ // screen rectangle cut by the line
 const P=[[0,0],[W,0],[W,H],[0,H]],s=p=>((p[0]-W/2)*c.nx+(p[1]-H/2)*c.ny-d)*(behind?1:-1),o=[];
 for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],u=s(a),v=s(b);if(u<=0)o.push(a);if((u<0)!==(v<0)){const t=u/(u-v);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}
 return o.length?'polygon('+o.map(p=>p[0].toFixed(1)+'px '+p[1].toFixed(1)+'px').join(',')+')':'polygon(0 0,0 0,0 0)'}
let was='';
function apply(){const a=at(cut[0],S.b1),b=at(cut[1],S.b2),k=S.b1.toFixed(4)+S.b2.toFixed(4)+W+H;
 if(k!==was){was=k;h1.style.clipPath=S.b1>0?half(cut[0],a,false):'none';h1.style.visibility=S.b1>=1?'hidden':'visible';
  flat.style.visibility=S.b1>0&&S.b2<1?'visible':'hidden';flat.style.clipPath=S.b2>0?half(cut[1],b,false):S.b1<1?half(cut[0],a,true):'none';
  clean.style.visibility=S.b2>0?'visible':'hidden';clean.style.clipPath=S.b2<1?half(cut[1],b,true):'none'}
 ask()}
const ask=()=>{if(gl&&!need&&seen){need=true;requestAnimationFrame(draw)}};
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;uniform vec2 R,M;uniform float K,b1,b2;uniform vec4 n1,n2;uniform sampler2D sp,gr,tx;
vec3 rough(vec2 p){return texture2D(sp,.5+(p-.5*R)/M).rgb;}
float n(vec2 p,float s){return texture2D(gr,p/s).g-.5;}
float ridge(vec2 p,vec4 d,float b,float thin){float s=dot(p-.5*R,d.xy)-b,al=dot(p,vec2(-d.y,d.x)),w=n(vec2(al,b*.24),420.),w2=n(vec2(al,s+b*.6),170.);float wd=(62.+w*64.)*thin;return smoothstep(wd*1.3,wd*.4,s)*smoothstep(-2.,14.,s)*(.95+.6*w+.75*w2);}
void main(){vec2 p=vec2(gl_FragCoord.x,K*R.y-gl_FragCoord.y)/K;float s1=dot(p-.5*R,n1.xy)-b1,s2=dot(p-.5*R,n2.xy)-b2;
 if(s2<-14.||(b2>n2.z&&s2<0.)){float k=b2>n2.z?smoothstep(-14.,0.,s2)*.35:0.;gl_FragColor=vec4(0.,0.,0.,k);return;}
 vec3 G=texture2D(gr,p/256.).rgb;vec2 gb=vec2(texture2D(gr,(p+vec2(.7,0.))/256.).r,texture2D(gr,(p+vec2(0.,.7))/256.).r)-G.r;
 bool slab=s1<=0.;float wet=1.,rz=0.;vec2 g=vec2(0.);vec3 base;float m=0.;
 float big=n(p,1100.)+.5*n(p.yx+77.,380.);
 if(slab){m=texture2D(tx,p/R).r;const float e=1.3;g=-vec2(texture2D(tx,(p+vec2(e,0.))/R).r-texture2D(tx,(p-vec2(e,0.))/R).r,texture2D(tx,(p+vec2(0.,e))/R).r-texture2D(tx,(p-vec2(0.,e))/R).r)*.62;
  float al=dot(p,vec2(-n1.y,n1.x)),sw=n(vec2(s1*.16,al+18.*sin(s1/190.)),260.);g+=vec2(0.,sw*.045);wet=mix(.12,1.,exp(s1/240.));
  base=mix(vec3(.715,.722,.722),vec3(.45,.456,.458),wet*.7)*(1.+(G.r-.518)*.55+big*.07+sw*.02)*(1.-.5*m);}
 else{base=rough(p);
  if(b1>n1.z){float r=ridge(p,n1,b1,1.);if(r>.02){const float e=3.;vec2 q=vec2(ridge(p+vec2(e,0.),n1,b1,1.)-ridge(p-vec2(e,0.),n1,b1,1.),ridge(p+vec2(0.,e),n1,b1,1.)-ridge(p-vec2(0.,e),n1,b1,1.))*4.2;float k=smoothstep(.02,.3,r);g=q*k;base=mix(base,rough(p-n1.xy*b1*.5+q*1.5)*1.04,k);}else base*=1.-.3*smoothstep(80.,20.,s1);}}
 if(b2>n2.z&&s2<90.){float r=ridge(p,n2,b2,.8);if(r>.02){const float e=3.;vec2 q=vec2(ridge(p+vec2(e,0.),n2,b2,.8)-ridge(p-vec2(e,0.),n2,b2,.8),ridge(p+vec2(0.,e),n2,b2,.8)-ridge(p-vec2(0.,e),n2,b2,.8))*3.4;float k=smoothstep(.02,.3,r);g=mix(g,q,k);base=mix(base,rough(p-n2.xy*b2*.5+q*1.5)*1.12,k);wet=mix(wet,1.,k);rz=k;}else base*=1.-.18*smoothstep(90.,30.,s2);}
 vec3 L=normalize(vec3(-.74,-.42,.5));
 if(!slab||rz>.5){vec3 N=normalize(vec3(-g*.42,1.));float d=dot(N,L);gl_FragColor=vec4(base*clamp(1.+(d-L.z)*.95,.42,1.42),1.);return;}
 vec3 N=normalize(vec3(-g-gb*.5,1.)),Hh=normalize(L+vec3(0.,0.,1.));float df=max(dot(N,L),0.),sh=max(dot(N,Hh),0.),gl0=wet*.35;
 vec3 c=base*(.6+.8*df);float env=smoothstep(-.1,.95,-N.y*1.1+.2);
 c+=vec3(.84,.92,1.)*env*.075*gl0+vec3(1.,.985,.95)*(pow(sh,60.)*.2*gl0*smoothstep(.42,.66,G.r)+pow(sh,14.)*.05*gl0);
 gl_FragColor=vec4(c,1.);}`;
function start(){try{gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});if(!gl)return;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)||'shader');return o};
 const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('link');gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 for(const n of['R','M','K','b1','b2','n1','n2','sp','gr','tx'])U[n]=gl.getUniformLocation(P,n)}catch(e){gl=null;return}
 const pic=u=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=u}),up=()=>{T.ar=rough.naturalWidth/rough.naturalHeight;T.sp=tex(0,rough,false)};
 Promise.all([rough.decode().catch(()=>{}),pic('assets/grain.webp'),document.fonts.ready]).then(([,b])=>{if(!gl||!rough.naturalWidth)return;up();T.gr=tex(1,b,true);T.tx=tex(2,words(),false);fit();draw();R.classList.add('gl');apply();rough.addEventListener('load',()=>{if(gl){up();fit()}})}).catch(()=>{gl=null;R.classList.remove('gl')})}
function tex(u,src,rep){const t=T['t'+u]||gl.createTexture();T['t'+u]=t;gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,rep?gl.REPEAT:gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return u}
function words(){ // the promise, set exactly where the page sets it, as a pressing for the slab
 const c=document.createElement('canvas'),k=Math.min(1.5,2048/Math.max(W,H));c.width=W*k;c.height=H*k;const x=c.getContext('2d'),r0=st.getBoundingClientRect();x.fillStyle='black';x.fillRect(0,0,c.width,c.height);x.scale(k,k);x.fillStyle='white';x.filter='blur(.7px)';
 for(const s of document.querySelectorAll('.flat .say span')){const q=getComputedStyle(s),r=document.createRange();r.selectNodeContents(s);const b=r.getBoundingClientRect();x.font=q.fontWeight+' '+q.fontSize+' '+q.fontFamily;x.letterSpacing=q.letterSpacing;const m=x.measureText(s.textContent),A=m.fontBoundingBoxAscent,D=m.fontBoundingBoxDescent;x.fillText(s.textContent,b.left-r0.left,b.top-r0.top+(b.height-(A+D))/2+A)}
 return c}
function fit(){if(!gl)return;const k=Math.min(devicePixelRatio||1,1.5);cv.width=Math.round(W*k);cv.height=Math.round(H*k);gl.viewport(0,0,cv.width,cv.height);
 const w=Math.max(W,H*T.ar);
 gl.uniform2f(U.R,W,H);gl.uniform1f(U.K,k);gl.uniform2f(U.M,w,w/T.ar);
 gl.uniform4f(U.n1,cut[0].nx,cut[0].ny,cut[0].from+1,0);gl.uniform4f(U.n2,cut[1].nx,cut[1].ny,cut[1].from+1,0);gl.uniform1i(U.sp,0);gl.uniform1i(U.gr,1);gl.uniform1i(U.tx,2);ask()}
function draw(){need=false;if(!gl||!T.tx&&T.tx!==0)return;gl.uniform1f(U.b1,at(cut[0],S.b1));gl.uniform1f(U.b2,at(cut[1],S.b2));gl.drawArrays(gl.TRIANGLES,0,3)}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;R.classList.remove('gl')});
size();
gsap.timeline({defaults:{ease:'none'},onUpdate:apply,scrollTrigger:{trigger:'#top',start:'top top',end:'bottom bottom',scrub:.3}})
 .to(band,{yPercent:101,duration:.12,ease:'power1.in'},.01)
 .to(S,{b1:1,duration:.4,ease:'sine.inOut'},.05)
 .to(S,{b2:1,duration:.36,ease:'sine.inOut'},.53).to({},{duration:.11},.89);
apply();start();
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)ask()}).observe(st);
let lw=innerWidth,lh=innerHeight;addEventListener('resize',()=>{if(innerWidth===lw&&(innerWidth<=768||innerHeight===lh))return;lw=innerWidth;lh=innerHeight;size();was='';if(gl&&R.classList.contains('gl')){tex(2,words(),false);fit()}apply();ScrollTrigger.refresh()});
band.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')&&scrollY>20)scrollTo({top:0,behavior:'instant'})});
document.fonts.ready.then(()=>ScrollTrigger.refresh())});
