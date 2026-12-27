'use strict';
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
const WA='https://wa.me/201123000388?text=',wa=t=>WA+encodeURIComponent(t);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const fmt=(n,d=0)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});

/* header and mobile bar */
const top=$('#top'),bar=$('#bar'),mb=$('#mb'),hero=$('#hero'),book=$('#book');
const onScroll=()=>{const y=scrollY,h=hero.offsetHeight;top.classList.toggle('solid',y>h*.72);const b=book.getBoundingClientRect();bar.classList.toggle('on',y>h*.6&&b.top>innerHeight*.7)};
addEventListener('scroll',onScroll,{passive:true});onScroll();
mb.onclick=()=>{const o=top.classList.toggle('open');mb.setAttribute('aria-expanded',o)};
$('#nav').addEventListener('click',()=>{top.classList.remove('open');mb.setAttribute('aria-expanded',false)});

/* one-of-many button groups */
function group(el,fn){const b=$$('button',el);b.forEach((x,i)=>x.addEventListener('click',()=>{b.forEach((y,j)=>{y.classList.toggle('on',i===j);y.setAttribute('aria-pressed',i===j)});fn(i,x)}));return i=>b[i].click()}

/* a day at the farm: scroll drives four pictures */
{const run=$('#day .run'),im=$$('#day .st img'),ar=$$('#day article'),pg=$$('#day .pg i');
const f=()=>{const r=run.getBoundingClientRect(),p=clamp(-r.top/(r.height-innerHeight),0,.9999)*4,k=Math.floor(p);im.forEach((x,i)=>x.classList.toggle('on',i<=k));ar.forEach((x,i)=>x.classList.toggle('on',i===k));pg.forEach((x,i)=>x.style.setProperty('--p',clamp(p-i,0,1)))};
addEventListener('scroll',f,{passive:true});f()}

/* the farm from above */
{const map=$('#map'),inn=$('.in',map),l=$$('.l',map),c=$('#cnt'),T=[['5','فدان'],['180','نخلة'],['36','نخلة في كل فدان، وخط تنقيط لكل صف'],['600','متر مربع'],['','آبار جوفية وطاقة شمسية']];
const V=[[.58,.42,1],[.58,.36,1.12],[.55,.42,1.12],[.73,.68,1.7],[.27,.8,1.55]];let seen=false;
const set=i=>{l.forEach((x,j)=>x.classList.toggle('on',j===i));const [x,y,s]=V[i],w=map.clientWidth,h=map.clientHeight,W=Math.max(w,h*2000/1125),H=W*1125/2000;
 inn.style.cssText=`inset:auto;left:0;top:0;width:${W}px;height:${H}px;transform:translate(${clamp(w/2-x*W*s,w-W*s,0)}px,${clamp(h/2-y*H*s,h-H*s,0)}px) scale(${s})`;
 const [n,t]=T[i];c.replaceChildren();if(n){const b=document.createElement('span');b.textContent=n+' ';c.append(b);if(+n>50&&!calm&&seen){const t0=performance.now();(function q(now){const u=clamp((now-t0)/1200,0,1);b.textContent=Math.round(+n*(1-(1-u)**3))+' ';if(u<1)requestAnimationFrame(q)})(t0)}}const sm=document.createElement('small');sm.textContent=t;c.append(sm)};
const go=group($('#pt'),i=>{seen=true;cur=i;set(i)});let cur=0;set(0);addEventListener('resize',()=>set(cur));
const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();if(!calm)setTimeout(()=>{if(cur===0)go(1)},900)}},{threshold:.5});io.observe(map)}

/* production model: same numbers as the feasibility study */
const KG=[0,25,70,140,250,250,250,250,250,250],PALMS=180,OFF=PALMS*10*4000/7;
function model(price,cash,farms){let bal=0;const rows=[];for(let y=0;y<10;y++){const dates=PALMS*KG[y]*price,off=y>=3?OFF:0,fee=y>=2?.2*(dates+off):0,pay=cash?(y?0:2750000):(y===0?1625000+4*270833.3333:y===1?2*270833.3333:0);bal+=dates+off-fee-pay;rows.push({dates:dates*farms,off:off*farms,fee:fee*farms,bal:bal*farms})}return rows}

/* palm growth */
{const gs=$('#gs'),yr=$('#yr'),K=[1,2,3,4,5,10],ov=$('.ov',gs),im=K.map((k,i)=>{const x=new Image();x.alt=i?'':'صف نخيل في أول سنة';x.loading='lazy';x.sizes='(max-width:800px) 480px, 100vw';x.srcset=`assets/g${k}-m.webp 1600w, assets/g${k}.webp 2400w`;x.src=`assets/g${k}.webp`;gs.insertBefore(x,ov);return x});
const lerp=(a,y)=>{const i=clamp(Math.floor(y)-1,0,9),j=Math.min(9,i+1);return a[i]+(a[j]-a[i])*(y-Math.floor(y))};
const set=y=>{yr.style.setProperty('--v',(y-1)/9*100+'%');let i=0;while(i<4&&y>=K[i+1])i++;const u=clamp((y-K[i])/(K[i+1]-K[i]),0,1),s=i===4?u:clamp((u-.25)/.5,0,1);im.forEach((x,j)=>{x.style.opacity=j===i?1:j===i+1?s*s*(3-2*s):j<i?1:0;x.style.zIndex=0});
 const kg=lerp(KG,y),yy=Math.floor(y+.0001);$('#gy').textContent=yy;$('#gk').textContent=fmt(kg);$('#gt').textContent=fmt(kg*PALMS/1000,kg&&kg<100?1:0);$('#gr').textContent=fmt(kg*PALMS*50/1000);yr.setAttribute('aria-valuetext',`السنة ${yy}، ${Math.round(kg)} كجم من النخلة`)};
let play=0;yr.addEventListener('input',()=>{play=0;set(+yr.value)});yr.addEventListener('change',()=>{const v=Math.round(+yr.value);yr.value=v;set(v)});set(1);
yr.addEventListener('keydown',e=>{const d={ArrowLeft:1,ArrowUp:1,ArrowRight:-1,ArrowDown:-1}[e.key];if(d){e.preventDefault();play=0;yr.value=clamp(Math.round(+yr.value)+d,1,10);set(+yr.value)}});
const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();if(calm)return;play=1;let t0;const f=t=>{t0??=t;if(!play)return;const u=clamp((t-t0-700)/6500,0,1),y=1+4*u;yr.value=y;set(y);if(u<1)requestAnimationFrame(f)};requestAnimationFrame(f)}},{threshold:.55});io.observe(gs)}

/* fruit stages */
{const T=['أصفر ومقرمش وطعمه حلو. دي أول مرحلة بيع للبرحي، وبيتقطف بالسباطة.','بيبتدي يطرى من طرف الحبة ولونه يغمق. طعمه أحلى وعمره أقصر.','بينشف على النخلة أو بعد القطف، ويتخزن فترة أطول.'],im=$$('#stg .im img'),p=$('#stx');p.textContent=T[0];group($('#stg .chips'),i=>{im.forEach((x,j)=>x.classList.toggle('on',i===j));p.textContent=T[i]})}

/* returns calculator */
{const pk=$('#pk'),ch=$('#ch'),yl=$('#yl'),tb=$('#tb');let cash=0,farms=1;
ch.innerHTML=Array(10).fill('<div><i></i><b></b></div>').join('');yl.innerHTML=Array.from({length:10},(_,i)=>`<span>${i+1}</span>`).join('');tb.innerHTML=Array(10).fill('<tr><td></td><td></td><td></td><td></td><td class="m"></td></tr>').join('');
const C=[...ch.children],R=[...tb.rows];
const draw=()=>{const p=+pk.value,m=model(p,cash,farms),last=m[9].bal,mx=Math.max(...m.map(r=>r.bal)),mn=Math.min(0,...m.map(r=>r.bal)),pad=30,H=ch.clientHeight-pad*2,k=H/(mx-mn),z=pad+mx*k;
 pk.style.setProperty('--v',(p-35)/45*100+'%');$('#pv').textContent=p+' ج';$('#r1').textContent=fmt(last/1e6,1);$('#r2').textContent=fmt(last/5/farms/1e6,2);$('#r3').textContent=m.findIndex(r=>r.bal>0)+1;
 m.forEach((r,i)=>{const n=r.bal<0,h=Math.max(3,Math.abs(r.bal)*k),t=n?z:z-h,e=C[i];e.className=n?'n':'';e.children[0].style.cssText=`top:${t}px;height:${h}px`;e.children[1].style.top=(n?t+h+2:t-25)+'px';e.children[1].textContent=fmt(r.bal/1e6,1);
  const c=R[i].cells;[i+1,fmt(r.dates/1e3),fmt(r.off/1e3),fmt(r.fee/1e3),fmt(r.bal/1e3)].forEach((v,j)=>c[j].textContent=v)});
 ch.setAttribute('aria-label',`الرصيد التراكمي بالمليون جنيه من السنة 1 لـ10: ${m.map(r=>fmt(r.bal/1e6,1)).join('، ')}`)};
pk.addEventListener('input',draw);group($('#py'),i=>{cash=i;draw()});group($('#fn'),i=>{farms=i+1;draw()});draw();const ro=new ResizeObserver(draw);ro.observe(ch)}

/* price and payment plan */
{const pl=$('#pl'),draw=c=>{$('#pn').textContent=c?'550,000':'650,000';$('#ps').textContent=c?'يعني 2,750,000 ج لمزرعة 5 فدان، دفعة واحدة.':'يعني 3,250,000 ج لمزرعة 5 فدان، على 18 شهر.';
 const L=c?[['عند التعاقد',2750000,100]]:[['عند التعاقد',1625000,58],...[3,6,9,12,15,18].map(m=>[`بعد ${m} ${m<11?'شهور':'شهر'}`,270833,58/6])];
 pl.innerHTML=L.map(([t,n,w],i)=>`<li><span class="t">${t}</span><span class="b"><i style="--w:${c?62:w};animation-delay:${i*60}ms"></i>${fmt(n)} ج</span></li>`).join('')+`<li class="end"><span class="t">${c?'الاستلام':'بعد 24 شهر'}</span><span class="b">${c?'الميعاد المكتوب في عقدك':'استلام المزرعة'}</span></li>`};
group($('#pm'),draw);draw(0)}

/* questions: search and filter */
{const d=$$('#fl details'),q=$('#q'),fe=$('#fe');let cat='';const nz=s=>s.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ًٌٍَُِّْ]/g,'').toLowerCase(),tx=d.map(x=>nz(x.textContent));
const f=()=>{const w=nz(q.value).split(/\s+/).filter(Boolean).map(s=>s.length>3?s.replace(/^ال/,''):s);let n=0;d.forEach((x,i)=>{const ok=(cat===''||x.dataset.c===cat)&&w.every(s=>tx[i].includes(s));x.hidden=!ok;n+=ok});fe.hidden=n>0};
q.addEventListener('input',f);group($('#fc'),(i,b)=>{cat=b.dataset.c;f()})}

/* booking message */
{const n=$('#bn'),t=$('#bt'),w=$('#bd'),a=$('#bs'),f=()=>{a.href=wa(['السلام عليكم، عايز أحجز معاينة لمزرعة في وادي ڤيردي.',n.value.trim()&&`الاسم: ${n.value.trim()}`,t.value.trim()&&`التليفون: ${t.value.trim()}`,`أنسب وقت: ${w.value}`].filter(Boolean).join('\n'))};[n,t,w].forEach(e=>e.addEventListener('input',f));f();$('#bf').addEventListener('submit',e=>e.preventDefault())}

/* pop-ups opened from the tour */
const INFO={
 gate:['البوابة','شكل البوابة هو لوجو فيلد جيت نفسه: باب مفتوح على أرض مزروعة. من هنا بيبدأ الطريق لمزرعتك.','gate','50% 50%'],
 verde:['وادي ڤيردي','مشروع مزارع نخيل برحي في منطقة المغرة، جنوب العلمين. كل مزرعة 5 فدان ليها حدودها واستراحتها.','aer','55% 50%'],
 fg:['فيلد جيت للاستثمار الزراعي','الشركة المطورة للمشروع. بتجهّز المزرعة وتزرعها وتديرها، وإنت صاحبها.','gate','88% 50%'],
 barhi:['سباطات البرحي','في الدراسة النخلة بتوصل لـ250 كجم في السنة من السنة الخامسة. ده رقم افتراضي، والإنتاج الفعلي بيختلف حسب المناخ والرعاية.','m_dates','20% 50%'],
 drip:['نقطة بنقطة','خط تنقيط لكل صف، والمية بتنزل عند الجذر. كده المية ما بتضيعش في الرمل.','m_drip','55% 50%'],
 palm:['نخلتك','36 نخلة في الفدان، و180 في المزرعة. المسافة بينهم بتسيب لكل نخلة شمسها، وللفريق مكان يشتغل فيه.','g10','40% 50%'],
 rest:['استراحتك','600 م² خاصة بمزرعتك على واجهة المشروع، وخارج مساحة الـ5 فدان. المبنى في الصورة تصوّر، ونموذجه وتكلفته اسأل عنهم في المعاينة.','dusk','50% 50%'],
 well:['البير','مية المزرعة من آبار جوفية. الشركة بتشرف على توزيع المقنن المائي المقرر للمشروع. اطلب بيانات البير في المعاينة.','m_drip','60% 50%'],
 solar:['الطاقة الشمسية','الألواح دي هي اللي بتشغّل رفع المية من البير.','aer','12% 90%'],
 farm:['5 فدان، 180 نخلة','ده شكل المزرعة الواحدة من فوق، والطريق ماشي على حدودها.','aer','60% 40%']};
const pop=$('#pop');
window.FG={calm,INFO,open(k){const [t,p,i,o]=INFO[k];$('#pth').textContent=t;$('#pte').textContent=p;const im=$('#pim');im.src=`assets/${i}-m.webp`;im.style.objectPosition=o;$('#pwa').href=wa(`السلام عليكم، عايز أعرف أكتر عن «${t}» في وادي ڤيردي.`);pop.showModal()}};
$('#px').onclick=()=>pop.close();pop.addEventListener('click',e=>{if(e.target===pop)pop.close()});

/* if the 3D part never arrives, show the page anyway */
FG.end=()=>{root.classList.remove('intro')};$('#skip').addEventListener('click',()=>FG.skip?FG.skip():FG.end());
if(root.classList.contains('intro')){scrollTo(0,0);FG.wd=setTimeout(()=>{if(!FG.started)FG.end()},9000)}
}
