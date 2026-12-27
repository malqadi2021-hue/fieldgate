import * as T from './three.module.min.js';
import {RoomEnvironment} from './room.js';
const $=s=>document.querySelector(s),root=document.documentElement,FG=window.FG,calm=FG.calm,phone=matchMedia('(pointer:coarse)').matches;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),io=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)},out=x=>1-(1-cl(x))**3,back=(x,c=1.4)=>{x=cl(x);return 1+(c+1)*(x-1)**3+c*(x-1)**2},mix=(a,b,u)=>a+(b-a)*u;
const load=(u,c=true)=>new Promise((ok,no)=>new T.TextureLoader().load(u,t=>{t.colorSpace=c?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;ok(t)},undefined,no));
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const quad=(fs,un,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:un,depthTest:false,depthWrite:false,...o}));m.frustumCulled=false;return m};

/* ---------- opening: the logo is a gate, and the farm is behind it ---------- */
async function stage(){
 const cv=$('#gl'),hero=$('#hero'),tall=innerWidth/innerHeight<=.8,n=tall?'hero_m':'hero';
 const [tx,zt]=await Promise.all([load(`assets/${n}.webp`),load(`assets/${n}_z.webp`,false)]);
 const R=new T.WebGLRenderer({canvas:cv,antialias:true,stencil:true,powerPreference:'high-performance'});R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.82;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.05,400);
 const pm=new T.PMREMGenerator(R);sc.environment=pm.fromScene(new RoomEnvironment(),.03).texture;
 // backdrop in the logo's green
 const BF=`vec3 B(vec2 u,vec2 c,float a){vec2 p=(u-c)*vec2(a,1.);float d=length(p*vec2(.8,1.));vec3 k=mix(vec3(.010,.100,.048),vec3(.0030,.026,.0155),smoothstep(0.,.72,d));return k+vec3(.030,.075,.004)*exp(-pow((u.y-c.y+.20)*7.,2.))*exp(-p.x*p.x*5.);}`,A={value:1},C={value:new T.Vector2(.5,.56)};
 const bg=quad(`varying vec2 u;uniform float a;uniform vec2 c;${BF}void main(){gl_FragColor=vec4(B(u,c,a),1.);
 #include <colorspace_fragment>
 }`,{a:A,c:C});bg.renderOrder=0;sc.add(bg);
 // the farm picture, moving with the pointer; leaves sway in the wind
 const U={m:{value:tx},z:{value:zt},cs:{value:new T.Vector2(1,1)},zoom:{value:1.4},fo:{value:new T.Vector2(.5,tall?.42:.45)},p:{value:new T.Vector2()},t:{value:0},on:{value:0},a:A,c:C};
 const pic=quad(`varying vec2 u;uniform sampler2D m,z;uniform vec2 cs,fo,p,c;uniform float zoom,t,on,a;${BF}
 void main(){vec2 s=cs/zoom,q=(u-.5)*s+mix(s*.5,1.-s*.5,fo);float d=texture2D(z,q).r;q+=p*(d-.22)*.017;d=texture2D(z,q).r;float g=texture2D(z,q).g;
 vec2 w=vec2(sin(t*1.25+q.x*9.+q.y*4.)+.45*sin(t*2.7+q.x*31.+q.y*17.),.7*cos(t*1.05+q.x*13.+q.y*6.)+.35*sin(t*3.1+q.x*27.));q+=w*g*(.0007+.0032*d);
 vec3 k=texture2D(m,q).rgb;gl_FragColor=vec4(mix(B(u,c,a),k,on),1.);
 #include <colorspace_fragment>
 }`,U);pic.renderOrder=2;Object.assign(pic.material,{stencilWrite:true,stencilRef:1,stencilFunc:T.EqualStencilFunc});sc.add(pic);
 // logo solids, traced from the artwork
 const K=8/491,P=(x,y)=>[(x-198)*K,(491-y)*K],shp=l=>{const s=new T.Shape();l.forEach(([c,...a])=>{const v=[];for(let i=0;i<a.length;i+=2)v.push(...P(a[i],a[i+1]));s[{m:'moveTo',l:'lineTo',q:'quadraticCurveTo'}[c]](...v)});return s};
 const poly=a=>a.map(([x,y],i)=>[i?'l':'m',x,y]);
 const FR=shp(poly([[20,152],[376,20],[376,320],[341,313],[341,86],[81,186],[81,491],[20,491]]));
 const FL=[[['m',98,277],['q',205,276,341,313],['q',215,303,98,323]],[['m',98,348],['q',195,322,302,326],['q',200,342,98,400]],[['m',98,437],['q',220,345,376,332],['l',376,349],['q',240,372,144,491],['l',98,491]],[['m',184,491],['q',260,388,376,366],['l',376,491]]].map(shp);
 const ex=(s,d,b=.045)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:28});
 const G=new T.Group(),wm=new T.MeshPhysicalMaterial({color:0xf4f7ef,roughness:.34,metalness:0,clearcoat:.7,clearcoatRoughness:.2,envMapIntensity:.5});
 const fr=new T.Mesh(ex(FR,1.),wm);fr.renderOrder=3;G.add(fr);
 const leg=new T.Mesh(new T.BoxGeometry(35*K+.09,1,1.09),wm);leg.renderOrder=3;leg.position.set((358.5-198)*K,0,.5);G.add(leg);
 const LC=[0x9fd80f,0x8cc412,0x6fa516,0x4f8a1c],st=FL.map((s,i)=>{const p=new T.Group(),m=new T.Mesh(ex(s,.34),new T.MeshPhysicalMaterial({color:LC[i],roughness:.36,clearcoat:.5,clearcoatRoughness:.3,envMapIntensity:.55,emissive:LC[i],emissiveIntensity:.05}));m.position.z=.3;m.renderOrder=3;p.add(m);G.add(p);return p});
 const hole=new T.Mesh(new T.ShapeGeometry(shp(poly([[81,186],[341,86],[341,491],[81,491]]))),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,stencilWrite:true,stencilRef:1,stencilZPass:T.ReplaceStencilOp}));hole.position.z=.5;hole.renderOrder=1;G.add(hole);
 G.position.z=-.5;sc.add(G);
 const key=new T.DirectionalLight(0xfff1d2,1.5);key.position.set(-6,9,11);const rim=new T.DirectionalLight(0xbfe9a0,.8);rim.position.set(9,5,-4);const run=new T.PointLight(0xffffff,0,30,1.4);sc.add(key,rim,run,new T.HemisphereLight(0xdff0e0,0x1d3a2a,.25));
 let W,H,dist=30,ty=3;
 const fit=()=>{W=hero.clientWidth;H=hero.clientHeight;const a=W/H;R.setPixelRatio(Math.min(devicePixelRatio||1,phone?1.75:2));R.setSize(W,H,false);cam.aspect=a;cam.updateProjectionMatrix();const im=tx.image,ia=im.width/im.height;U.cs.value.set(a>ia?1:a/ia,a>ia?ia/a:1);A.value=a;const h=2*Math.tan(cam.fov*Math.PI/360);dist=Math.max(8/.44/h,6.2/(a<.8?.56:.4)/(h*a));ty=4-dist*h*.075;
  const y=.5+(ty+.0)/(dist*h);$('#word').style.top=cl(y*100+3.2,40,86)+'%'};
 fit();addEventListener('resize',fit);
 const DUR=5.0,word=$('#word');let t0=0,mode='idle',vis=true,px=0,py=0,sx=0,sy=0,raf=0,last=0;
 const pose=t=>{
  const a=io(t/1.5);G.rotation.y=mix(-1.25,-.26,a)+mix(0,.26,io((t-2.35)/1.0));fr.scale.z=mix(.04,1,out(t/1.1));fr.position.y=mix(2.6,0,back(t/.95,1.1));fr.position.z=mix(-6,0,out(t/.9));
  st.forEach((p,i)=>{const u=back((t-.62-(3-i)*.13)/.62,1.25),d=cl((t-2.55-(3-i)*.09)/.72);p.rotation.x=-Math.PI/2*(1-u)-Math.PI/2*d*d*(3-2*d);p.scale.setScalar(Math.max(.001,cl((t-.62-(3-i)*.13)/.2)));if(d>0)p.scale.set(1,1-.35*d*d,Math.max(.01,1-d*1.02));p.visible=t>.62&&d<1});
  const g=io((t-2.45)/.55),lh=(491-320)*K*g+.2;leg.scale.y=lh;leg.position.y=(491-320)*K-lh/2+.2-.045;leg.visible=g>0;
  run.position.set(mix(-9,10,cl((t-1.2)/1.0)),5,4);run.intensity=120*Math.sin(Math.PI*cl((t-1.2)/1.0));
  U.on.value=io((t-2.35)/.75);U.zoom.value=mix(1.55,1.06,io((t-2.4)/2.6));
  const k=cl((t-2.75)/1.95),e=k*k*k*(k*(k*6-15)+10);const ex_=(211-198)*K,z=mix(dist,-1.4,e);cam.position.set(mix(0,ex_,io(k*1.3)),mix(ty,2.75,io(k*1.2)),z);cam.lookAt(mix(0,ex_,io(k*1.3)),mix(ty,2.75,io(k*1.2)),z-10);
  const inside=z<.62;pic.material.stencilFunc=inside?T.AlwaysStencilFunc:T.EqualStencilFunc;G.visible=!inside;
  word.classList.toggle('in',t>1.25&&t<2.55);
 };
 const done=()=>{mode='live';pic.material.stencilFunc=T.AlwaysStencilFunc;G.visible=false;bg.visible=false;U.on.value=1;U.zoom.value=1.06;word.classList.remove('in');FG.end()};
 const tick=now=>{raf=requestAnimationFrame(tick);if(!vis)return;const t=now/1000;U.t.value=t;
  if(mode==='play'){const u=t-t0;if(u>DUR-.55)root.classList.remove('intro');if(u>=DUR)done();else pose(u)}
  else if(mode==='live'){if(phone&&now-last<30)return;last=now;const ax=calm?0:Math.sin(t*.32)*.45,ay=calm?0:Math.cos(t*.27)*.25;sx+=(px+ax-sx)*.05;sy+=(py+ay-sy)*.05;U.p.value.set(sx,sy)}
  R.render(sc,cam)};
 const ob=new IntersectionObserver(e=>vis=e[0].isIntersecting);ob.observe(hero);
 hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;px=(e.clientX/W-.5)*-1.5;py=(e.clientY/H-.5)*1.2});
 const play=()=>{scrollTo(0,0);root.classList.add('intro','gl');bg.visible=G.visible=true;mode='play';pose(0);t0=performance.now()/1000};
 FG.skip=()=>{done()};FG.started=true;clearTimeout(FG.wd);$('#rp').addEventListener('click',play);
 if(root.classList.contains('intro'))play();else{done();root.classList.add('gl')}
 FG.still=t=>{mode='hold';root.classList.add('gl');if(t>=DUR){done();mode='hold';R.render(sc,cam);return}bg.visible=G.visible=true;pose(t);R.render(sc,cam)};
 if(calm){done();mode='hold';R.render(sc,cam);addEventListener('resize',()=>R.render(sc,cam))}else raf=requestAnimationFrame(tick);
}
stage().catch(e=>{console.warn('3D opening unavailable',e);FG.end();$('#rp').hidden=true});

/* ---------- 360 tour ---------- */
const TOUR=[
 {k:'p1',n:'البوابة',y:0,p:4,h:[[0,-2.5,'ادخل المزرعة','>p2'],[1.2,17,'البوابة','gate'],[45.5,-.8,'فيلد جيت','fg'],[-33.8,4.6,'وادي ڤيردي','verde']]},
 {k:'p2',n:'وسط النخل',y:24,p:3,h:[[40.5,8.1,'سباطات البرحي','barhi'],[-34.9,-12.4,'التنقيط','drip'],[-40.5,14,'نخلتك','palm'],[180,-3.9,'روح الاستراحة','>p3'],[0,-2.5,'اطلع فوق','>p5']]},
 {k:'p3',n:'الاستراحة',y:-168,p:-1,h:[[180,2,'استراحتك','rest'],[0,-1,'ادخل وسط النخل','>p2'],[-102,-3,'روح للبير والطاقة','>p4']]},
 {k:'p4',n:'البير والطاقة',y:-14,p:-5,h:[[58.7,-4,'البير','well'],[-59.4,-4,'الطاقة الشمسية','solar'],[80.8,1,'روح الاستراحة','>p3'],[11,6,'اطلع فوق','>p5']]},
 {k:'p5',n:'من فوق',y:30,p:-13,h:[[24.5,-13.3,'5 فدان، 180 نخلة','farm'],[90,-27.9,'انزل الاستراحة','>p3'],[-93.900,-33.300,'انزل للبير والطاقة','>p4'],[180,-24.800,'ارجع للبوابة','>p1']]}];
function tour(){
 const box=$('#pano'),R=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});R.toneMapping=T.NoToneMapping;box.prepend(R.domElement);
 const sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),bl=new T.DataTexture(new Uint8Array([18,60,44,255]),1,1);bl.needsUpdate=true;
 const U={a:{value:bl},b:{value:bl},m:{value:0},y:{value:0},yb:{value:0},p:{value:0},f:{value:1},s:{value:1},w:{value:1}};
 sc.add(quad(`varying vec2 u;uniform sampler2D a,b;uniform float m,y,yb,p,f,s,w;const float PI=3.14159265;
 vec3 S(sampler2D t,float yw,float z){vec2 q=(u-.5)*2.*vec2(f*s,f)*z;vec3 d=normalize(vec3(q,1.));float c=cos(p),k=sin(p);d=vec3(d.x,d.y*c+d.z*k,-d.y*k+d.z*c);float l=atan(d.x,d.z)+yw;return texture2D(t,vec2(fract(.5+l/(2.*PI)),.5+asin(clamp(d.y,-1.,1.))/PI)).rgb;}
 void main(){vec3 k=S(a,y,1.);if(m>0.)k=mix(S(a,y,1.-.45*m),S(b,yb,1.25-.25*m),smoothstep(.25,.85,m));gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
 }`,U));
 let W,H,yaw=0,pit=0,fov=70,vy=0,vp=0,cur=-1,busy=false,vis=false,touched=calm,drag=null,dirty=true;const tex={},D=Math.PI/180,sp=$('#sc'),hint=$('#pano .hint');
 const get=k=>tex[k]??=load(`assets/${k}${phone?'-m':''}.webp`).then(t=>{t.wrapS=T.RepeatWrapping;return t});
 const fit=()=>{W=box.clientWidth;H=box.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,phone?1.6:1.75));R.setSize(W,H,false);dirty=true};fit();const ro=new ResizeObserver(fit);ro.observe(box);
 const chips=TOUR.map((s,i)=>{const b=document.createElement('button');b.type='button';b.textContent=s.n;b.onclick=()=>go(i);sp.append(b);return b});let hs=[];
 const spots=i=>{hs.forEach(h=>h.e.remove());hs=TOUR[i].h.map(([y,p,t,a])=>{const e=document.createElement('button');e.type='button';e.className='hs'+(a[0]==='>'?' go':'');const s=document.createElement('span');s.textContent=t;e.append(s);e.onclick=()=>a[0]==='>'?go(TOUR.findIndex(s=>s.k===a.slice(1)),y):FG.open(a);box.append(e);return{e,y:y*D,p:p*D}})};
 const go=async(i,face)=>{if(busy||i===cur)return;busy=true;chips.forEach((c,j)=>c.classList.toggle('on',i===j));const t=await get(TOUR[i].k),s=TOUR[i];hs.forEach(h=>h.e.style.visibility='hidden');
  if(cur<0||calm){U.a.value=t;yaw=s.y*D;pit=s.p*D}else{const t0=performance.now(),y0=yaw,p0=pit;let to=face===undefined?yaw:face*D;to=y0+Math.atan2(Math.sin(to-y0),Math.cos(to-y0));U.b.value=t;U.yb.value=s.y*D;await new Promise(ok=>{const f=n=>{const u=cl((n-t0)/1150);yaw=mix(y0,to,out(u*1.6));pit=mix(p0,s.p*D,io(u));U.m.value=io(u);dirty=true;u<1?requestAnimationFrame(f):ok()};requestAnimationFrame(f)});U.a.value=t;U.m.value=0;yaw=s.y*D}
  cur=i;spots(i);busy=false;dirty=true;box.querySelector('img')?.remove();const nx=s.h.find(h=>h[3][0]==='>');if(nx)get(nx[3].slice(1))};
 const stop=()=>{if(!touched){touched=true;hint.style.opacity=0}};
 const pts=new Map();let pinch=0;
 box.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;pts.set(e.pointerId,e);drag={x:e.clientX,y:e.clientY};vy=vp=0;box.setPointerCapture(e.pointerId);stop()});
 box.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,e);if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinch)fov=cl(fov*pinch/d,32,88);pinch=d;dirty=true;return}
  const k=fov*D/H,dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};vy=-dx*k;vp=dy*k;yaw+=vy;pit=cl(pit+vp,-1.2,1.2);dirty=true});
 const up=e=>{pts.delete(e.pointerId);pinch=0;if(!pts.size)drag=null};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 box.addEventListener('keydown',e=>{if(e.target!==box)return;const d={ArrowRight:[.12,0],ArrowLeft:[-.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(e.key==='Escape')full(false);if(!d)return;e.preventDefault();stop();yaw+=d[0];pit=cl(pit+d[1],-1.2,1.2);dirty=true});
 $('#zi').onclick=()=>{stop();fov=cl(fov-12,32,88);dirty=true};$('#zo').onclick=()=>{stop();fov=cl(fov+12,32,88);dirty=true};
 const full=o=>{box.classList.toggle('full',o);document.body.style.overflow=o?'hidden':'';$('#fs').setAttribute('aria-label',o?'اقفل ملء الشاشة':'ملء الشاشة');fit()};$('#fs').onclick=()=>full(!box.classList.contains('full'));addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('full')&&!$('#pop').open)full(false)});
 const draw=()=>{const f=(W<700?fov*1.08:fov)*D,tf=Math.tan(f/2);U.y.value=yaw;U.p.value=pit;U.f.value=tf;U.s.value=W/H;R.render(sc,cam);
  const c=Math.cos(pit),s=Math.sin(pit);for(const h of hs){const l=h.y-yaw,cp=Math.cos(h.p),x=cp*Math.sin(l),y0=Math.sin(h.p),z0=cp*Math.cos(l),y=y0*c-z0*s,z=y0*s+z0*c,X=W/2+x/z/(tf*W/H)*W/2,Y=H/2-y/z/tf*H/2,ok=!busy&&z>.12&&X>-60&&X<W+60&&Y>10&&Y<H-20;h.e.style.visibility=ok?'visible':'hidden';if(ok)h.e.style.transform=`translate(${X-19}px,${Y-22}px)`}};
 const tick=()=>{requestAnimationFrame(tick);if(!vis)return;if(!drag&&!busy){if(!touched){yaw+=.0011;dirty=true}else if(Math.abs(vy)+Math.abs(vp)>1e-4){yaw+=vy;pit=cl(pit+vp,-1.2,1.2);vy*=.93;vp*=.93;dirty=true}}if(dirty){dirty=false;draw()}};
 const ob=new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&cur<0)go(0)});ob.observe(box);tick();FG.tour={go,look:(y,p,f)=>{touched=true;yaw=y*D;pit=p*D;if(f)fov=f;draw()},ready:()=>!busy&&cur>=0}
}
{const ob=new IntersectionObserver(e=>{if(e[0].isIntersecting){ob.disconnect();try{tour()}catch(x){console.warn('360 unavailable',x);$('#pano .ui').hidden=true}}},{rootMargin:'900px'});ob.observe($('#pano'))}
