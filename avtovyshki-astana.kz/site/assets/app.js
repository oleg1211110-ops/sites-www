window.__AVX={"fleet": [{"h": 16, "floors": "примерно до 5–6-го этажа", "price": "от 10 000 ₸"}, {"h": 25, "floors": "примерно до 8–9-го этажа", "price": "от 12 000 ₸"}, {"h": 28, "floors": "примерно до 9–10-го этажа", "price": "от 12 000 ₸"}, {"h": 35, "floors": "примерно до 11–12-го этажа", "price": "от 13 000 ₸"}, {"h": 40, "floors": "примерно до 13–14-го этажа", "price": "от 15 000 ₸"}, {"h": 45, "floors": "примерно до 14–15-го этажа", "price": "от 15 000 ₸"}, {"h": 52, "floors": "примерно до 17–18-го этажа", "price": "от 16 000 ₸"}, {"h": 55, "floors": "примерно до 18–19-го этажа", "price": "от 17 000 ₸"}]};
/* avtovyshki-astana.kz — лёгкие интерактивы ниши: подбор вышки, помощник, формы → WhatsApp (движок site_new + site_niche). */
(function(){
'use strict';
var WA=(window.__SITE_WA||"77028580636"), TEL=(window.__SITE_TEL||"+77028580636");
var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,r){return (r||document).querySelector(s);}
function $all(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function wa(text){return 'https://wa.me/'+WA+(text?'?text='+encodeURIComponent(text):'');}
function fireLead(){}
/* 28.12, отклик: tiho — дела, которые не нужны сразу: после загрузки, когда браузер свободен */
function tiho(f){function g(){window.requestIdleCallback?requestIdleCallback(f,{timeout:3000}):setTimeout(f,300);}document.readyState==='complete'?g():window.addEventListener('load',g);}
/* «Поделиться» — системный шэринг (все приложения телефона); запасной вариант — копирование ссылки или WhatsApp */
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('.ao-share'):null; if(!b)return;
  e.preventDefault();
  /* только ссылка (21.12.2026): заголовок и описание мессенджер берёт из og-карточки страницы; раньше title+text+url склеивались — заголовок шёл два раза */
  var u=b.getAttribute('data-sh-u')||location.href, full=u;
  if(navigator.share){ navigator.share({url:u}).catch(function(){}); return; }
  if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(full).then(function(){ var o=b.textContent; b.textContent='Ссылка скопирована ✓'; setTimeout(function(){b.textContent=o;},2500); },function(){ window.open('https://wa.me/?text='+encodeURIComponent(full),'_blank','noopener'); }); }
  else { window.open('https://wa.me/?text='+encodeURIComponent(full),'_blank','noopener'); }
});

/* кнопка «Наверх» — появляется при прокрутке, плавно поднимает страницу */
(function(){var b=document.querySelector('.to-top'); if(!b) return;
  var on=function(){ b.classList.toggle('show',(window.scrollY||document.documentElement.scrollTop)>500); };
  window.addEventListener('scroll',on,{passive:true}); tiho(on);
  b.addEventListener('click',function(){ window.scrollTo({top:0,behavior:'smooth'}); });
})();


/* Мобильное меню: закрываем при клике по пункту. Иначе якорь («Вопросы» → #faq, «Отзывы» → #otzyvy)
   открывается ПОД полноэкранным оверлеем меню — выглядит, будто ссылка «тупит». Якорь на этой же
   странице доводим скроллом сами (с учётом scroll-margin под шапкой). */
(function(){
  var cb=document.getElementById('nav-t'); var menu=$('nav.menu');
  if(!cb||!menu) return;
  menu.addEventListener('click',function(e){
    var a=e.target&&e.target.closest?e.target.closest('a[href]'):null; if(!a) return;
    cb.checked=false;
    var h=a.getAttribute('href')||'', i=h.indexOf('#');
    if(i>-1){
      var id=h.slice(i+1), t=id&&document.getElementById(id);
      if(t){ e.preventDefault(); if(history.replaceState){try{history.replaceState(null,'','#'+id);}catch(_){}} t.scrollIntoView(); }
    }
  });
})();

/* 25.12: блок справа бывает выше окна (статьи эталона, 640–790 точек) — тогда едет так, чтобы был виден его низ */
(function(){
  function f(){if(innerWidth>820)$all('.two-col>aside>.lipko').forEach(function(l){var t=innerHeight-l.offsetHeight-76;l.style.top=t<78?t+'px':'';});}
  addEventListener('scroll',f,{once:true,passive:true});addEventListener('resize',f,{passive:true});
})();

/* Появление по скроллу: .shown при входе во вьюпорт. При любом сбое анимации/JS текст остаётся видимым
   (базовый .reveal{opacity:1}; прячем только html.js .reveal при разрешённом движении). Элементы уже в/над
   вьюпортом и внутри горизонтального скролла (.hscroll) показываем сразу, чтобы текст не пропадал. */
(function(){
  var els=$all('.reveal'); if(!els.length) return;
  function show(el){el.classList.add('shown');}
  if(rm || !('IntersectionObserver' in window)){ els.forEach(show); return; }
  // threshold 0: показываем, как только появился край. Высокие блоки (выше вьюпорта) порог по доле
  // не набирают никогда — их показываем сразу, иначе текст остался бы невидимым.
  // Отклик 28.12: размеры берём из самого наблюдателя, а не getBoundingClientRect. Чтение размеров блока, который спит ниже экрана
  // (content-visibility, стиль sp-cv), заставляло браузер раскладывать всю страницу сразу — 0,4–1,4 с одной задачей на слабом телефоне.
  // У спящего блока размеры в наблюдателе нулевые — ждём, пока он проснётся; первый ответ наблюдателя приходит в ближайшем кадре.
  // Высоту экрана тоже читаем здесь: window.innerHeight до первого кадра раскладывает страницу.
  var vh=0, vo=new IntersectionObserver(function(es){
    vh=vh||window.innerHeight||document.documentElement.clientHeight||0;
    es.filter(function(e){ var r=e.boundingClientRect;
      return e.isIntersecting || ((r.width||r.height) && (r.top<vh || r.height>vh*0.7 || inHScroll(e.target))); })
      .forEach(function(e){ show(e.target); vo.unobserve(e.target); });
  },{threshold:0,rootMargin:'0px 0px -8% 0px'});
  // внутри горизонтальной карусели (overflow-x: auto/scroll — .hscroll, .rev-carousel, .news-carousel)
  // элемент, сдвинутый вбок, по вертикальному наблюдателю не появится никогда — показываем сразу.
  function inHScroll(el){
    var n=el.parentElement;
    while(n && n!==document.body){
      var ox=getComputedStyle(n).overflowX;
      if(ox==='auto'||ox==='scroll') return true;
      n=n.parentElement;
    }
    return false;
  }
  els.forEach(function(el){vo.observe(el);});
  // Страховка от невидимого текста: через 2.5с показываем всё оставшееся.
  setTimeout(function(){ for(var i=0;i<els.length;i++) show(els[i]); }, 2500);
})();


/* Умные формы: валидация + отправка в WhatsApp (бэкенд форм — у Сергея, пока prefill) */
$all('form.form').forEach(function(f){
  f.addEventListener('submit',function(e){
    e.preventDefault(); var ok=true;
    $all('[required]',f).forEach(function(i){
      var bad=!i.value.trim() || (i.type==='tel' && i.value.replace(/\D/g,'').length<10);
      i.classList.toggle('bad',bad); var er=i.parentNode.querySelector('.err'); if(er)er.style.display=bad?'block':'none'; if(bad)ok=false;
    });
    if(!ok)return;
    var name=(f.querySelector('[name=name]')||{}).value||'', phone=(f.querySelector('[name=phone]')||{}).value||'', msg=(f.querySelector('[name=msg]')||{}).value||'';
    var txt='Заявка с сайта:\nИмя: '+name+'\nТелефон: '+phone+(msg?('\nВопрос: '+msg):'');
    window.open(wa(txt),'_blank','noopener');
    toast(window.__SITE_WA?'Открываю WhatsApp — отправьте сообщение мастеру':'Открываю WhatsApp — отправьте сообщение Олегу');
    f.reset();
  });
});
function toast(m){var t=$('#toast'); if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t);} t.textContent=m;t.classList.add('on');setTimeout(function(){t.classList.remove('on');},3200);}

/* внешние ссылки (другой домен) — открывать в новой вкладке, чтобы не терять сайт (совет Сергея, 24.11); rel дополняем, а не затираем: nofollow из разметки (подвал «OneService», карта, карточка приложения) остаётся (11.12) */
function extTab(a){try{var u=new URL(a.href,location.href);if((u.protocol==='http:'||u.protocol==='https:')&&u.host!==location.host){a.target='_blank';var r=(a.getAttribute('rel')||'').split(/\s+/).filter(Boolean);['noopener','noreferrer'].forEach(function(x){if(r.indexOf(x)<0)r.push(x);});a.rel=r.join(' ');}}catch(e){}}
tiho(function(){document.querySelectorAll('a[href]').forEach(extTab);});
/* 17.12: и ссылки, которые скрипт нарисовал уже после загрузки (помощник, подбор, калькулятор): перед переходом — тот же target и rel. В разметке они проставлены при сборке (tools/ext_links.py) */
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(a)extTab(a);},true);


if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}
})();

/* «До какого этажа достаёт люлька»: машина поднимает люльку, на доме подсвечен этаж.
   Перенесено со старого сайта (T123 avx) и обобщено на весь автопарк (window.__AVX.fleet): масштаб и этажность дома — от самой высокой вышки. */
(function(){
var NS='http://www.w3.org/2000/svg',G=300,PV={x:164,y:250},REST={x:66,y:238};
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var F=(window.__AVX&&window.__AVX.fleet)||[{h:18,floors:'примерно до 6-го этажа'},{h:22,floors:'примерно до 7–8-го этажа'},{h:28,floors:'примерно до 9–10-го этажа'}];
var LBL={18:'примерно до 6-го этажа',22:'примерно до 7–8-го этажа'},PR={};F.forEach(function(x){LBL[x.h]=x.floors;if(x.price)PR[x.h]=x.price;});
var MAXH=Math.max(30,Math.max.apply(null,F.map(function(x){return x.h;}))),K=262/(MAXH+3),FH=3*K,NF=Math.ceil(MAXH/3)+1,BASE=FH/2;
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function tipFor(h){return{x:232,y:G-h*K-22}}
function init(box){
 if(box.dataset.ready)return;box.dataset.ready=1;
 var H0=+box.dataset.h||F[0].h,showBtns=box.dataset.buttons!=='0',wa=box.dataset.wa||'';
 var s=el('svg',{viewBox:'0 0 360 320',role:'img','aria-label':'Автовышка поднимает люльку на выбранную высоту'});
 box.appendChild(s);
 el('rect',{x:0,y:G,width:360,height:10,'class':'cz-g'},s);
 var HH=BASE+NF*FH;
 el('rect',{x:258,y:G-HH,width:90,height:HH,'class':'cz-h'},s);el('rect',{x:258,y:G-BASE,width:90,height:BASE,'class':'cz-h2'},s);
 var wins=[],fs=Math.max(6,Math.min(9,FH*.62));
 for(var f=1;f<=NF;f++){var y=G-BASE-FH*f;
  var r=[el('rect',{x:270,y:y+FH*.26,width:24,height:FH*.48,rx:1.5,'class':'cz-w'},s),el('rect',{x:312,y:y+FH*.26,width:24,height:FH*.48,rx:1.5,'class':'cz-w'},s)];wins.push(r);
  if(NF<=12||f%2===1||f===NF){var t=el('text',{x:354,y:y+FH*.5+fs*.35,'font-size':fs,'text-anchor':'middle','class':'cz-lb2'},s);t.textContent=f;}
  if(f<NF)el('line',{x1:258,y1:y,x2:348,y2:y,'class':'cz-ln'},s)}
 var mk=el('line',{x1:8,x2:256,'class':'cz-mk',visibility:'hidden'},s);
 var mt=el('text',{x:10,'class':'cz-mkt'},s);
 el('rect',{x:30,y:272,width:160,height:10,rx:2,'class':'cz-t'},s);
 el('path',{d:'M30 282 V252 Q30 240 42 240 H62 Q72 240 74 252 L76 282 Z','class':'cz-cab'},s);
 el('path',{d:'M38 256 V248 Q38 245 41 245 H60 Q65 245 67 250 L68 256 Z','class':'cz-glass'},s);
 el('rect',{x:76,y:262,width:114,height:12,rx:2,'class':'cz-plat'},s);
 [[88,'l'],[184,'r']].forEach(function(o){el('rect',{x:o[0]-2,y:274,width:4,height:24,'class':'cz-leg'},s);el('rect',{x:o[0]-8,y:297,width:16,height:3,'class':'cz-t'},s)});
 [52,140,166].forEach(function(x){el('circle',{cx:x,cy:289,r:9,'class':'cz-wh'},s)});
 el('rect',{x:150,y:244,width:28,height:18,rx:4,'class':'cz-tur'},s);
 var b1=el('line',{'class':'cz-b1'},s);
 var b2=el('line',{'class':'cz-b2'},s);
 var b3=el('line',{'class':'cz-b3'},s);
 el('circle',{cx:PV.x,cy:PV.y,r:5,'class':'cz-pv'},s);
 var bk=el('g',{'class':'cz-bkl'},s);
 el('rect',{x:-2,y:4,width:24,height:18,rx:2,'class':'cz-bkr'},bk);
 el('circle',{cx:12,cy:-2,r:4,'class':'cz-man'},bk);
 el('rect',{x:9,y:2,width:6,height:8,'class':'cz-vest'},bk);
 var rd=document.createElement('div');rd.className='avx-read';
 var bt=document.createElement('div');bt.className='avx-hbtns';
 if(showBtns){F.forEach(function(x){var h=x.h,b=document.createElement('button');b.type='button';b.textContent=h+' м';b.onclick=function(){go(h)};b.dataset.h=h;bt.appendChild(b)});box.appendChild(bt)}
 box.appendChild(rd);
 var cur={a:Math.atan2(REST.y-PV.y,REST.x-PV.x),l:Math.hypot(REST.x-PV.x,REST.y-PV.y)},raf;
 function draw(st){
  var dx=Math.cos(st.a),dy=Math.sin(st.a),L=st.l;
  function seg(e,a,b){e.setAttribute('x1',PV.x+dx*L*a);e.setAttribute('y1',PV.y+dy*L*a);e.setAttribute('x2',PV.x+dx*L*b);e.setAttribute('y2',PV.y+dy*L*b)}
  seg(b1,0,.45);seg(b2,.35,.8);seg(b3,.7,1);
  bk.setAttribute('transform','translate('+(PV.x+dx*L-4)+','+(PV.y+dy*L)+')')}
 function go(h,floor){box.__st=[h,floor];if(box.__vx)box.__vx(h,floor);
  var t=tipFor(h),ta=Math.atan2(t.y-PV.y,t.x-PV.x),tl=Math.hypot(t.x-PV.x,t.y-PV.y);
  var fa=cur.a,fl=cur.l;if(fa-ta>Math.PI)fa-=2*Math.PI;
  var t0=null,D=rm?1:1400;cancelAnimationFrame(raf);
  function step(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/D),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
   cur={a:fa+(ta-fa)*e,l:fl+(tl-fl)*e};draw(cur);if(p<1)raf=requestAnimationFrame(step)}
  raf=requestAnimationFrame(step);
  var yf=G-h*K;mk.setAttribute('y1',yf);mk.setAttribute('y2',yf);mt.setAttribute('y',yf-5);mt.textContent=h+' м';
  mk.setAttribute('visibility','visible');var hf=floor||Math.max(1,Math.floor((h+2)/3));wins.forEach(function(r,i){var c=(i+1)===hf?'cz-w on':((i+1)<hf?'cz-w':'cz-w lo');r[0].setAttribute('class',c);r[1].setAttribute('class',c)});
  rd.innerHTML='<b>'+h+' м</b> — '+(LBL[h]||'')+(PR[h]?' · <b>'+PR[h]+'/час</b>':'')+(wa&&!floor?' · <a href="https://wa.me/'+wa+'?text='+encodeURIComponent('Здравствуйте! Нужна автовышка '+h+' м')+'" target="_blank" rel="noopener">заказать '+h+' м</a>':'');
  [].forEach.call(bt.children,function(b){b.className=(+b.dataset.h===h)?'on':''})}
 box._go=go;
 draw(cur);
 var started=false;function start(){if(!started){started=true;setTimeout(function(){if(!box.dataset.wait)go(H0)},300)}}
 if('IntersectionObserver'in window){var io=new IntersectionObserver(function(en){if(en[0].isIntersecting){start();io.disconnect()}},{threshold:.3});io.observe(box)}else start();
}
function all(){[].forEach.call(document.querySelectorAll('.avx-lift'),init)}
if(document.readyState!=='loading')all();else document.addEventListener('DOMContentLoaded',all);
})();

/* Подбор вышки: работа + этаж + подъезд → высота из автопарка, этаж на схеме, готовая заявка в WhatsApp. */
(function(){
 var boxes=document.querySelectorAll('.vpick'); if(!boxes.length) return;
 [].forEach.call(boxes,function(box){
  var D={};try{D=JSON.parse(box.getAttribute('data-pick'));}catch(e){return;}
  var st={task:null,floor:null,add:0,acc:''}, out=box.querySelector('.vpick-out'), res=box.querySelector('.vpick-res'),
      note=box.querySelector('.vpick-note:not([style])')||box.querySelectorAll('.vpick-note')[1], waA=box.querySelector('.vpick-wa'), lift=box.querySelector('.avx-lift');
  if(lift) lift.dataset.wait='1';
  function on(sel,b){[].forEach.call(box.querySelectorAll(sel),function(x){x.classList.toggle('on',x===b);});}
  function calc(){
   if(!st.floor) return;
   var need=st.floor*3-D.margin+st.add, pick=null;
   for(var i=0;i<D.fleet.length;i++){ if(D.fleet[i].h>=need){pick=D.fleet[i];break;} }
   out.hidden=false;
   var fl=(st.floor>=D.max?(D.max+'+'):st.floor)+' этаж';
   var txt='Здравствуйте! Нужна автовышка'+(pick?(' '+pick.h+' м'):'')+' '+D.city+'.\nРабота: '+(st.task||'—')+'\nВысота: '+fl+' (≈'+Math.round(st.floor*3)+' м)\nПодъезд к стене: '+st.acc+'\nАдрес и время: ';
   if(pick){
     res.innerHTML='Вам подойдёт <b>автовышка '+pick.h+' м</b> — '+pick.floors+'.'+(pick.price?(' Цена — <b>'+pick.price+'/час</b>.'):'');
     note.textContent=D.price||'';
     if(lift&&lift._go){lift.style.display='';lift._go(pick.h,Math.min(st.floor,10));}
   } else {
     res.innerHTML='<b>'+D.over+'</b>';
     note.textContent='';
     if(lift) lift.style.display='none';
   }
   waA.href='https://wa.me/'+D.wa+'?text='+encodeURIComponent(txt);
  }
  [].forEach.call(box.querySelectorAll('[data-task]'),function(b){b.addEventListener('click',function(){
    st.task=b.getAttribute('data-task'); on('[data-task]',b);
    if(!st.floor){var f=+b.getAttribute('data-floor'); var fb=box.querySelector('.floors [data-floor="'+f+'"]'); if(fb){st.floor=f;on('.floors [data-floor]',fb);}}
    calc();});});
  [].forEach.call(box.querySelectorAll('.floors [data-floor]'),function(b){b.addEventListener('click',function(){st.floor=+b.getAttribute('data-floor');on('.floors [data-floor]',b);calc();});});
  [].forEach.call(box.querySelectorAll('[data-add]'),function(b){
    if(b.classList.contains('on')){st.add=+b.getAttribute('data-add');st.acc=b.textContent;}
    b.addEventListener('click',function(){st.add=+b.getAttribute('data-add');st.acc=b.textContent;on('[data-add]',b);calc();});});
 });
})();

/* Калькулятор-кубик (tools/niche_widgets.py): поля из data-calc, расчёт по виду (kind), картинка, WhatsApp. */
(function(){
var KINDS={
 fleet_height:function(c,v){var F=c.formula,t=c.tasks[v.task]||c.tasks[0],d=c.dist[v.dist]||c.dist[0];
  var T=v.floors*F.floor_h+F.base+(t.add||0),B=Math.max(0,T-F.reach);
  var need=d.d?Math.sqrt(B*B+d.d*d.d)*F.margin:B,main=null,alt=null;
  for(var i=0;i<c.fleet.length;i++){if(c.fleet[i].h>=need-1e-9){main=c.fleet[i];alt=c.fleet[i+1]||null;break;}}
  return {T:T,B:B,need:need,main:main,alt:alt,task:t,dist:d};}
};
function fm(v){return (Math.round(v*10)/10).toString().replace('.',',');}
var G=282,W0=196,HW=84,PV=[56,248];
function K(c){var mx=0;c.tasks.forEach(function(t){mx=Math.max(mx,t.add||0);});return 246/(c.floors.max*c.formula.floor_h+c.formula.base+mx);}
function house(c,r,n){var k=K(c),F=c.formula,wx=W0+r.dist.d*k*2,hm=n*F.floor_h+F.base,top=G-hm*k,fh=F.floor_h*k,s='';
 s+='<rect class="cz-h" x="'+wx.toFixed(1)+'" y="'+top.toFixed(1)+'" width="'+HW+'" height="'+(hm*k).toFixed(1)+'"/>';
 for(var f=0;f<n;f++){var y=G-F.base*k-fh*(f+1),on=f===n-1?' on':'';[14,50].forEach(function(xo){s+='<rect class="cz-w'+on+'" x="'+(wx+xo).toFixed(1)+'" y="'+(y+fh*.28).toFixed(1)+'" width="20" height="'+Math.max(2,fh*.44).toFixed(1)+'" rx="1.5"/>';});}
 if(r.task.add)s+='<rect class="cz-roof" x="'+(wx-4).toFixed(1)+'" y="'+(top-r.task.add*k).toFixed(1)+'" width="'+(HW+8)+'" height="'+(r.task.add*k).toFixed(1)+'"/>';
 var ty=G-r.T*k;s+='<line class="cz-mk" x1="150" x2="'+wx.toFixed(1)+'" y1="'+ty.toFixed(1)+'" y2="'+ty.toFixed(1)+'"/>';
 s+='<text class="cz-lb" x="'+(wx+HW/2).toFixed(1)+'" y="'+(Math.min(ty,top)-6).toFixed(1)+'" text-anchor="middle">'+n+' эт. · ≈'+fm(r.T)+' м</text>';
 return {html:s,tx:wx-4,ty:G-r.B*k};}
function out(c,r,n){if(!r.main)return '<p class="calc-over">'+c.over+'</p><a class="btn primary calc-wa" href="tel:'+(c.tel||('+'+c.phone))+'">📞 Позвонить</a>';
 var m=r.main,a=r.alt,txt=c.wa.replace('{floors}',n).replace('{task}',r.task.name.toLowerCase()).replace('{dist}',r.dist.name.toLowerCase()).replace('{h}',m.h);
 return '<p class="calc-need">Точка работ ≈ <b>'+fm(r.T)+' м</b> · нужна вышка ≈ <b>'+fm(r.need)+' м</b></p>'+
  '<p class="calc-main">Подойдёт <a href="'+(m.url||'#')+'"><b>автовышка '+m.h+' м</b></a> — <b class="calc-price">'+m.price+'/час</b></p>'+
  (a?'<p class="calc-alt">Запас: <a href="'+(a.url||'#')+'">'+a.h+' м</a> — '+a.price+'/час, '+c.alt_note+'.</p>':'')+
  '<a class="btn wa calc-wa" href="https://wa.me/'+c.phone+'?text='+encodeURIComponent(txt)+'" target="_blank" rel="noopener">Заказать '+m.h+' м в WhatsApp</a>';}
[].forEach.call(document.querySelectorAll('.calc[data-calc]'),function(box){
 var c;try{c=JSON.parse(box.getAttribute('data-calc'));}catch(e){return;}
 var calc=KINDS[c.kind];if(!calc)return;
 var rng=box.querySelector('.calc-floors'),fv=box.querySelector('.calc-fv'),o=box.querySelector('.calc-out'),svg=box.querySelector('svg.cz'),
     hs=svg.querySelector('.cz-house'),boom=svg.querySelector('.cz-boom'),bk=svg.querySelector('.cz-bk'),lbl=bk.querySelector('text');
 var v={floors:+rng.value,task:0,dist:0};
 function upd(){var r=calc(c,v),h=house(c,r,v.floors);box.__st=[r,v.floors,c];if(box.__vx)box.__vx(r,v.floors,c); /* объёмная вышка — vyshka_x.py */fv.textContent=v.floors;hs.innerHTML=h.html;
  var L=Math.hypot(h.tx-PV[0],h.ty-PV[1]),a=Math.atan2(h.ty-PV[1],h.tx-PV[0])*180/Math.PI;
  boom.style.transform='rotate('+a.toFixed(2)+'deg) scaleX('+(L/100).toFixed(4)+')';bk.style.transform='translate('+h.tx.toFixed(1)+'px,'+h.ty.toFixed(1)+'px)';
  lbl.textContent=r.main?(r.main.h+' м'):'нет';svg.setAttribute('aria-label','Схема: дом '+v.floors+' эт., автовышка '+(r.main?r.main.h+' м':'нет'));
  o.innerHTML=out(c,r,v.floors);}
 rng.addEventListener('input',function(){v.floors=+rng.value;upd();});
 function chips(sel,key){[].forEach.call(box.querySelectorAll(sel+' .chip'),function(b){b.addEventListener('click',function(){v[key]=+b.getAttribute('data-i');
  [].forEach.call(box.querySelectorAll(sel+' .chip'),function(x){x.classList.toggle('on',x===b);});upd();});});}
 chips('.calc-task','task');chips('.calc-dist','dist');box.__st=[calc(c,v),v.floors,c];if(box.__vx)box.__vx.apply(0,box.__st);
});
})();

/* Карта задач (niche_widgets.scene_hub): кнопка → стрела едет к объекту, подпись и ссылка меняются. Без JS кнопки — ссылки. */
(function(){[].forEach.call(document.querySelectorAll('.scn-hub'),function(f){
 var svg=f.querySelector('svg'),boom=svg.querySelector('.cz-boom'),bk=svg.querySelector('.cz-bk'),t=f.querySelector('.scn-t'),m=f.querySelector('.scn-more'),
     cs=f.querySelectorAll('.scn-chips .chip'),mk=svg.querySelectorAll('.scn-mk');
 [].forEach.call(cs,function(a){a.addEventListener('click',function(e){e.preventDefault();var k=a.getAttribute('data-k');
  boom.style.transform=a.getAttribute('data-b');bk.style.transform=a.getAttribute('data-kk');svg.setAttribute('data-on',k);
  t.textContent=a.getAttribute('data-cap');m.href=a.getAttribute('href');m.textContent='Подробнее: '+a.textContent+' →';
  [].forEach.call(cs,function(x){x.classList.toggle('on',x===a);});[].forEach.call(mk,function(g){g.classList.toggle('on',g.getAttribute('data-k')===k);});});});
});})();

/* ── набор помощника: база /assets/pomoshnik.json (tools/pomoshnik.py), разговор от симптома ── */
(function(){
  var openers=document.querySelectorAll('.pbot-open'), panel=document.getElementById('pbotPanel'),
      log=document.getElementById('pbotLog'), inp=document.getElementById('pbotInput'),
      sendBtn=document.getElementById('pbotSend'), mic=document.getElementById('pbotMic'),
      closeBtn=document.getElementById('pbotClose');
  if(!openers.length||!panel) return;
  /* не понял вопрос → текст без имени, телефона и адреса уходит на разбор (tools/nepon_js.py) */
  var NEPB={};
  function nepon(t){
    if(navigator.webdriver||!/^(avtovyshki-astana\.kz|mir-auto\.kz|prochistka-kanalizacii\.kz|remont-akpp-almaty\.kz|remont-akpp-astana\.kz|remont-far\.kz|remont-rulevoj-rejki\.kz|shinomontazh-almaty\.kz|taksi-astana\.kz|oneservice\.kz)$/.test(location.hostname))return '';
    var q=String(t||'').replace(/(^|[^a-z0-9])[a-hj-npr-z0-9]{17}(?![a-z0-9])/gi,'$1[VIN]').replace(/(^|[^a-z0-9])\d{3}\s?[a-z]{2,3}\s?\d{2}(?![a-z0-9])/gi,'$1[госномер]')
      .replace(/\+?\d[\d\s\-()]{8,}\d/g,'[номер]').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,'[почта]')
      .replace(/(меня зовут|мое имя|моё имя|менің атым|my name is)\s+[^\s,.!?]+/gi,'$1 [имя]')
      .replace(/(^|[^а-яё])(ул\.|улиц[а-я]*|пр\.|пр-т|просп\.|проспект[а-я]*|мкр\.?|микрорайон[а-я]*|көшесі|даңғылы)(?![а-яё])[^,;.!?]{0,40}?\d+[а-яё]?([\/-]\d+)?/gi,'$1[адрес]')
      .replace(/(^|[^а-яё])(кв\.?|квартира|квартире|дом|доме|д\.|подъезд|подъезде|домофон|код домофона|пәтер|үй)\s*№?\s*\d+[а-яё]?([\/-]\d+)?/gi,'$1[адрес]')
      .replace(/\s+/g,' ').trim().slice(0,300);
    if(!/[a-zа-яёәғқңөұүһі]{3}/i.test(q.replace(/\[[^\]]*\]/g,'')))return '';
    var k=q.toLowerCase();if(NEPB[k])return '';NEPB[k]=1;
    var l=/[әғқңөұүһі]/i.test(q)?'kk':/[а-яё]/i.test(q)?'ru':'en';
    try{fetch('https://mastera.avtoelektrikpro-apps.workers.dev/api/log',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({items:[{kind:'unclear',why:'not_understood',text:q,lang:l,
      ctx:{why:'not_understood',platform:'site',site:location.hostname,page:location.pathname.slice(0,100)}}]}),keepalive:true}).catch(function(){});}catch(e){return '';}
    return l;
  }
  function neponZap(t){var l=nepon(t);if(!l)return;var d=el('pbot-zap');d.style.cssText='font-size:12.5px;line-height:1.35;color:var(--mut,#8b949e);margin:-2px 6px 2px';
    d.textContent={ru:'Вопрос записал без имени и телефона, чтобы научиться на него отвечать.',kk:'Сұрағыңызды аты-жөніңізсіз және телефоныңызсыз жазып алдым: оған жауап беруді үйренемін.',en:'I saved this question without your name or phone number, so I can learn to answer it.'}[l];log.appendChild(d);}
  /* Спрос по городам (Олег 01.01.2027): «кто делает это в моём городе». gorodZapros(text) → null | {gorod, usluga, slovo}.
     gorodItem(text, ctx) → запись why=gorod для /api/log или null. Один файл на сайты и приложение. */
  var GZ_M=null,GZ_S={};
  /* «=Имя» — само имя не ищем, только перечисленные точные формы; «=форма» — только целым словом */
  var GZ_C='Алматы:алмат,алма ат,алмата,almaty|Астана:нур султан,нурсултан,astana|Шымкент:чимкент,shymkent|Караганда:қарағанд,карагадн,karaganda|Актобе:актюбинск,ақтөбе,aktobe|Тараз:жамбыл,taraz|Павлодар:pavlodar|Усть-Каменогорск:усть кам,өскемен,оскемен|Семей:семипалатинск,=семее,=семея|Атырау:atyrau|Костанай:костана,кустана,қостанай,kostanay|Кызылорда:қызылорд|=Уральск:=уральск,=уральске,=уральска,орал,uralsk|Петропавловск:петропавл|Актау:ақтау,aktau|Темиртау:теміртау|Туркестан:түркістан|Кокшетау:көкшетау,кокчетав|Талдыкорган:талдықорған|Экибастуз:екібастұз|=Рудный:=рудный,=рудном,=рудного|Жезказган:жезқазған|Балхаш:балқаш|Кентау|Жанаозен:жаңаөзен|Конаев:қонаев,капчагай,капшагай,қапшағай|Талгар:талғар|Каскелен:қаскелең|=Есик:=есик,=есике,иссык|Жаркент|Каратау:қаратау|Сарыагаш:сарыағаш|=Арыс:=арыс,=арысе,=арыста|Ленгер|Аксу:ақсу|Аксай:ақсай|Степногорск|Щучинск|Атбасар|Макинск|Акколь|Державинск|Ерейментау|Косшы:қосшы|Аркалык:арқалық|Лисаковск|Житикара|Аягоз:аягөз|Курчатов|Риддер|Зайсан|Шемонаиха|Серебрянск|Жанатас|Кордай:қордай|Мерке|Сарань|Шахтинск|Приозерск|Каражал|Сатпаев:сәтбаев|Кандыагаш:қандыағаш|Хромтау|Шалкар|Аральск|Байконур:байқоңыр|Казалинск|Кульсары:құлсары|Бейнеу|Форт-Шевченко|Булаево|Тайынша|Сергеевка|Осакаровка|Боралдай|Отеген батыр:өтеген батыр|Шелек:чилик|Узынагаш:ұзынағаш|Чунджа|Сарканд|Сарыозек:сарыөзек|Хоргос:қорғас,коргас|=Достык:=в достыке,=до достыка,=станция достык,=станции достык|Уштобе:үштөбе|Ушарал|Текели'
  +'|Москва:москв,moscow|Санкт-Петербург:петербург,спб,=питер,=питере,=питера|Новосибирск|Екатеринбург:екб|Казань|Нижний Новгород:нижн новгород|Челябинск|Самара|Омск|Ростов-на-Дону:ростов|=Уфа:=уфа,=уфе,=уфу,=уфы|Красноярск|Воронеж|Пермь|Волгоград|Краснодар|Саратов|Тюмень|Тольятти|Ижевск|Барнаул|Ульяновск|Иркутск|Хабаровск|Махачкала|Ярославль|Владивосток|Оренбург|Томск|Кемерово|Новокузнецк|Рязань|Набережные Челны:набережн челн|Астрахань|=Киров:=киров,=кирове|Пенза|Севастополь|Балашиха|Липецк|Чебоксары|Калининград|Тула|Ставрополь|Курск|Улан-Удэ|Сочи|Тверь|Магнитогорск|Иваново|Брянск|Белгород|Сургут|Чита|Симферополь|Калуга|Смоленск|Волжский|Саранск|Череповец|Курган|=Орел:=орел,=орле|Вологда|Владикавказ|Архангельск|Подольск|Мурманск|Тамбов|Стерлитамак|Грозный|Якутск|Кострома|Петрозаводск|Таганрог|Нижневартовск|Йошкар-Ола:йошкар|Братск|Новороссийск|Дзержинск|=Шахты:=шахтах|Нальчик|Сыктывкар|Орск|Нижнекамск|Ангарск|Химки|Старый Оскол:старый оскол,старом осколе|Великий Новгород:велик новгород|Благовещенск|Энгельс|Псков|Бийск|Прокопьевск|Рыбинск|Балаково|Армавир|Северодвинск|Королев|Петропавловск-Камчатский|Норильск|Люберцы|Мытищи|Сызрань|Южно-Сахалинск|Новочеркасск|Каменск-Уральский|Златоуст|Электросталь|Альметьевск|=Салават:=салавате|Миасс|Керчь|=Находка:=находке|Копейск|Пятигорск|Хасавюрт|Коломна|Рубцовск|Березники|Майкоп|Одинцово|Домодедово|=Ковров:=коврове|Кисловодск|Нефтекамск|Нефтеюганск|Батайск|Новочебоксарск|Серпухов|Щелково|Дербент|Новомосковск|Черкесск|Первоуральск|Раменское|Назрань|Каспийск|Обнинск|Новый Уренгой:новый уренгой,новом уренгое|Орехово-Зуево|Долгопрудный|Невинномысск|Ессентуки|=Октябрьский:=октябрьском|Димитровград|Пушкино|Камышин|Муром|Ханты-Мансийск|Новошахтинск|Жуковский|Северск|Реутов|Ногинск|Уссурийск|Комсомольск|Абакан|Волгодонск|Евпатория|Арзамас|Элиста|Бердск|Сергиев Посад|Красногорск|=Артем:=артеме'
  +'|Бишкек:bishkek|=Ош:=ош,=оше|Ташкент:tashkent|Самарканд|Душанбе|Ашхабад|=Баку:=баку,baku|Ереван|Тбилиси|Минск|Гомель|Киев|Харьков|Одесса|Кишинев|Вильнюс|Рига|Таллин'
  +'|Houston:хьюстон|Chicago:чикаго|New York:nyc,нью йорк|Los Angeles:лос анджелес|Miami:майами|Phoenix|Philadelphia|San Antonio|San Diego|Dallas|San Jose|Austin|Jacksonville|Fort Worth|Columbus|Charlotte|Indianapolis|San Francisco|Seattle|Denver|Washington|Boston|El Paso|Nashville|Detroit|Oklahoma City|Portland|Las Vegas|Memphis|Louisville|Baltimore|Milwaukee|Albuquerque|Tucson|Fresno|Sacramento|Atlanta|Kansas City|Colorado Springs|Omaha|Raleigh|Long Beach|Virginia Beach|Oakland|Minneapolis|Tulsa|Tampa|Arlington|New Orleans|Wichita|Cleveland|Bakersfield|Anaheim|Honolulu|Riverside|Corpus Christi|Lexington|Stockton|St Louis|Pittsburgh|Cincinnati|Orlando|Anchorage|Salt Lake City|Brooklyn';
  var GZ_U=[['щиток',/щит(ок|к[аеиу])|приборк|приборн(ая|ую|ой) панел|спидометр|instrument cluster/],
    ['ЭБУ',/(^| )(эбу|мозг(и|ов)? )|компьютер(?!н)|блок[а-я]* (управл|двигател)|прошив|чип ?тюн|(^| )(ecu|ecm|pcm|tcm)( |$)/],
    ['иммобилайзер/ключ',/иммо|(^| )ключ|кілт|(^| )key|immobil|locksmith/],['АКПП',/акпп|коробк|вариатор|transmission|қорап/],
    ['автономка',/автономк|вебаст|webasto|планар|предпуск|отопител|печк|пешк|heater/],['сигнализация',/сигнализ|старлайн|starline|автозапуск|alarm|дабыл/],
    ['форсунки',/форсун|injector/],['фары',/(^| )фар|headlight/],['рейка',/рейк|(^| )гур|steering rack/],['шиномонтаж',/шиномонт|(^| )шин|колес|дөңгелек|(^| )tire/],
    ['эвакуатор',/эвакуат|tow( |ing|$)/],['помощь на дороге',/техпомощ|помощь на (трассе|дороге)|roadside/],['автовышка',/вышк/],['прочистка',/прочист|канализ|засор|drain|sewer/],['такси',/такси|трансфер|(^| )taxi/],
    ['сайт/приложение',/(^| )сайт|приложени|website|(^| )app( |$)|қосымша/],['курсы',/курс|обучен|научит|(^| )оқу|course|training/],
    ['стартер/генератор',/стартер|генератор|starter|alternator/],['грузовые',/грузов|(^| )фур[аыу]|камаз|жүк|truck/],
    ['диагностика',/диагност|diagnos|(^| )scan/],['автоэлектрик',/электри|электрик|проводк|electric|зарядк/]];
  function gzN(t){return ' '+String(t||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-яәғқңөұүһі0-9]+/g,' ')
    .replace(/(нижн|набережн|велик)[а-я]+ (новгород|челн)/g,'$1 $2').replace(/(ростов)([а-я]*) на дону/g,'$1$2').replace(/ +/g,' ').trim()+' ';}
  function gzInit(){GZ_M={};GZ_C.split('|').forEach(function(e){var p=e.split(':'),nm=p[0],own=nm.charAt(0)!=='=';if(!own)nm=nm.slice(1);
    var al=p[1]?p[1].split(','):[];if(own){var s=nm.toLowerCase().replace(/ё/g,'е').replace(/-/g,' ');
      if(/[а-я]$/.test(s)){if(/(ий|ый)$/.test(s))s=s.slice(0,-2);else if(s.length>4&&/[аяыиоеь]$/.test(s)&&!/(сочи|чи)$/.test(s))s=s.slice(0,-1);}al=al.concat(s);}
    al.forEach(function(a){var x=a.charAt(0)==='=';GZ_M[x?a.slice(1):a]=[nm,x];});});}
  var GZ_SUF=/^(а|я|о|е|у|ю|ы|и|ь|ой|ей|ом|ем|ью|ии|ию|ия|ах|ях|ий|ый|им|ым|ого|ому)?(да|де|та|те|ға|ге|қа|ке|на|не|дағы|дегі|тағы|тегі|дан|ден|тан|тен|ның|нің|дың|тың)?$/;
  var GZ_BR=/^(hyundai|kia|toyota|chevrolet|chevy|gmc|dodge|nissan|ford|lexus|хендай|хендэ|хундай|хюндай|киа|тойота|шевроле|ниссан|форд|лексус|santa)$/;
  function gzGor(n){if(!GZ_M)gzInit();var w=n.trim().split(' '),out=[],i,k,s,L,h,r;
    for(i=0;i<w.length;i++)for(k=3;k>0;k--){if(i+k>w.length)continue;s=w.slice(i,i+k).join(' ');h=null;
      for(L=s.length;L>=2;L--){h=GZ_M[s.slice(0,L)];if(!h)continue;r=s.slice(L);if(h[1]?!r:(/[a-z]/.test(s.charAt(0))?/^s?$/.test(r):GZ_SUF.test(r)&&(k<2||L>s.lastIndexOf(' ')+2)))break;h=null;}
      if(h&&!(i&&GZ_BR.test(w[i-1]))){out.push([h[0],s]);i+=k-1;break;}}
    return out;}
  var GZ_MY=/ (мо(й|ем|его) город|(в )?нашем (городе|селе|поселке|районе)|наш город|в моем (городе|районе|селе|поселке)|у нас|в наших краях|рядом(?! с )(?! со (?!мной))|поблизости|неподалеку|недалеко|(возле|около) (меня|нас)|біздің|бізде|жақын [а-яәғқңөұүһі]*|жақында жерде|маңайда|near me|nearby|near us|around here|close to me|in my (city|town|area|state|neighborhood)|my (city|town)) /;
  var GZ_P='(мастер|сервис|сто |электрик|автоэлектрик|специалист|человек|филиал|точк|эвакуатор|шиномонтаж|сантехник)';
  var GZ_ST=[/ кто( [^ ]+){0,4} (дела|ремонт|чин|занима|поможет|помогает|прошив|ставит|меняет|берется|возьмется|настраив|настро|может|сможет|шарит|разбирает|отогре|прикур)/,
    / где( [^ ]+){0,3} (починить|сделать|отремонтировать|заменить|поменять|найти|проверить|прошить|поставить|обратиться|ремонтируют|делают|чинят|можно|заказать|учат|обучают)/,
    new RegExp(' (есть|имеется|найдется)( ли)?( [^ ]+){0,4} '+GZ_P),new RegExp(GZ_P+'[а-я]*( [^ ]+){0,4} (есть|имеется) '),
    / есть( [^ ]+){0,2} кто( то| нибудь| либо)? | (сколько стоит|сколько будет|цена)( [^ ]+){0,3} (приехать|выезд|доехать|вызвать) | (техпомощь|помощь на (трассе|дороге)) /,
    / к кому( [^ ]+){0,2} (обратиться|ехать|поехать|идти|подъехать|подойти)| куда( [^ ]+){0,2} (обратиться|ехать|поехать|везти|отвезти|пригнать|гнать|звонить)/,
    new RegExp(' (посоветуйте|подскажите|порекомендуйте|дайте|скиньте|киньте)( [^ ]+){0,3} '+GZ_P),
    new RegExp(' (нужен|нужна|нужны|ищу|требуется|надо найти)( [^ ]+){0,3} ('+GZ_P+'|такси|вышк|автовышк|прочистк|ремонт|диагност|курс|сайт)'),
    / (при(ед|езж)[а-я]*|выезжае[а-я]*|выедете|доедете|выезд|работаете|работаешь|бываете|делаете|ремонтируете|чините|меняете|ставите|прошиваете|занимаетесь|вы есть|вы из|вы в) /,
    / (можно|хочу)( ли)?( [^ ]+){0,3} (починить|сделать|отремонтировать|заказать|вызвать|записаться|поставить|проверить|заменить|пройти)| вызвать | заказать /,
    new RegExp(' (шебер|маман|электрик|сервис|орталы|сто)[а-яәғқңөұүһі]*( [^ ]+){0,2} (бар ма|бар ба|бар мы|табыла|керек|қайда)| кім( [^ ]+){0,4} (жөнде|жаса|істе|көмектес|айналыс|ауыстыр|қоя|үйрет)| қайда( [^ ]+){0,3} (жөнде|жаса|істе|апар|барса|баруға|табуға|оқу)| қай жерде| кімге | келесіз| келе аласыз| шақыр| (жөндей|жасай|істей)сіз| (бар ма|бар ба) $'),
    / who( [a-z]+){0,2} (fix|repair|do|does|program|replace|work|can)| where (can|to|do) ( ?[a-z]+){0,4} ?(fix|get|repair|find|take|replace|program)| (looking for|need|recommend|any|find|is there)( [a-z]+){0,4} (mechanic|electrician|shop|technician|locksmith|service|repair|specialist|someone|guy)| do you (come|service|work|travel|cover|fix|do) /];
  var GZ_PR=/ (сколько стоит|цена|почем|сколько берете|how much|қанша) /;
  var GZ_WK=/ (мастер|сервис|сто |электрик|автоэлектрик|ремонт|замен|услуг|эвакуатор|шиномонтаж|mechanic|electrician|repair|shop|service|locksmith|шебер|жөндеу)/;
  var GZ_SY=/ (не заводит|не заводил|закипел|кипит|заглох|горит|загорел|не работает|перестал|не крутит|троит|дергает|пинает|стучит|сломал|сгорел|ехал|ехали|еду|еде|приехал|пригнал|пригнали|был |была |были |делал[аи] |меняли|менял|после |купил|взял|жанып|от алмай|оталмай|won t|doesn t|not working|check engine|died|stalls|drove|bought)/;
  function gorodZapros(text){var n=gzN(text);if(n.length<5||n.length>400)return null;
    var c=gzGor(n),my=!c.length&&GZ_MY.test(n);if(!c.length&&!my)return null;
    var u='не назвал',i,st=false;for(i=0;i<GZ_U.length;i++)if(GZ_U[i][1].test(n)){u=GZ_U[i][0];break;}
    for(i=0;i<GZ_ST.length;i++)if(GZ_ST[i].test(n)){st=true;break;}
    if(!st&&/ (near me|nearby|жақын маңда) /.test(n)&&(u!=='не назвал'||GZ_WK.test(n)))st=true;
    if(c.length>1&&c[0][0]!==c[c.length-1][0]&&(u==='такси'||!/ (кто|кім|где|есть|who) /.test(n)))return null;   /* маршрут «из города в город» */
    if(!st){var k=n.trim().split(' ').length;if(GZ_SY.test(n))return null;
      if(GZ_PR.test(n)){if(u==='не назвал')return null;}else if(k>6||(u==='не назвал'&&!GZ_WK.test(n)))return null;}
    return {gorod:c.length?c[c.length-1][0]:'?',usluga:u,slovo:c.length?c[c.length-1][1]:''};}
  /* запись на /api/log: без имени, телефона, адреса; раз за визит на пару город+услуга. Метка «· откуда · неделя» — чтобы сервер считал повторы отдельно по сайтам и неделям */
  function gorodItem(t,ctx){
    if(typeof navigator!=='undefined'&&navigator.webdriver)return null;
    var r=gorodZapros(t);if(!r)return null;if(r.gorod==='?'&&ctx.msCity){r.gorod=ctx.msCity;}delete ctx.msCity;
    var key='gz:'+r.gorod+'|'+r.usluga;if(GZ_S[key])return null;GZ_S[key]=1;
    try{if(sessionStorage.getItem(key))return null;sessionStorage.setItem(key,'1');}catch(e){}
    var q=String(t).replace(/(^|[^a-z0-9])[a-hj-npr-z0-9]{17}(?![a-z0-9])/gi,'$1[VIN]').replace(/(^|[^a-z0-9])\d{3}\s?[a-z]{2,3}\s?\d{2}(?![a-z0-9])/gi,'$1[госномер]')
      .replace(/\+?\d[\d\s\-()]{8,}\d/g,'[номер]').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,'[почта]')
      .replace(/(меня зовут|мое имя|моё имя|менің атым|my name is)\s+[^\s,.!?]+/gi,'$1 [имя]')
      .replace(/(^|[^а-яё])(ул\.|улиц[а-я]*|пр\.|пр-т|просп\.|проспект[а-я]*|мкр\.?|микрорайон[а-я]*|көшесі|даңғылы)(?![а-яё])[^,;.!?]{0,40}?\d+[а-яё]?([\/-]\d+)?/gi,'$1[адрес]')
      .replace(/(^|[^а-яё])(кв\.?|квартира|квартире|дом|доме|д\.|подъезд|домофон|пәтер|үй)\s*№?\s*\d+[а-яё]?([\/-]\d+)?/gi,'$1[адрес]')
      .replace(/\s+/g,' ').trim().slice(0,200);
    var d=new Date(Date.now()+18e6),day=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-day+3);
    var y=d.getUTCFullYear(),w=1+Math.floor((d-Date.UTC(y,0,1))/6048e5);
    ctx.gorod=r.gorod;ctx.usluga=r.usluga;
    return {kind:'unclear',why:'gorod',text:q+' · '+(ctx.site||'app-'+ctx.platform)+' · '+y+' w'+w,
      lang:/[әғқңөұүһі]/i.test(q)?'kk':/[а-яё]/i.test(q)?'ru':'en',ctx:ctx};}
  function gorodOtpr(t){try{if(!/^(avtovyshki-astana\.kz|mir-auto\.kz|prochistka-kanalizacii\.kz|remont-akpp-almaty\.kz|remont-akpp-astana\.kz|remont-far\.kz|remont-rulevoj-rejki\.kz|shinomontazh-almaty\.kz|taksi-astana\.kz|oneservice\.kz)$/.test(location.hostname))return;var it=gorodItem(t,{platform:'site',site:location.hostname,page:location.pathname.slice(0,100)});
    if(it)fetch('https://mastera.avtoelektrikpro-apps.workers.dev/api/log',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({items:[it]}),keepalive:true}).catch(function(){});}catch(e){}}
  var WA=(window.__SITE_WA||"77028580636"), D=null, wait=null, started=false, shown={}, X={what:'',after:'',it:null,ask:false};
  function norm(s){return (s||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();}
  function match(t){var n=norm(t),b=n.replace(/(?:^|\s)после\s.+$/,'').trim();return (b&&b!==n?match0(b):null)||match0(n);}
  function match0(n){var best=null,bs=0,bl=0;for(var i=0;i<D.items.length;i++){var it=D.items[i],sc=0,ln=0;if(it.re&&new RegExp(it.re).test(n))return it;for(var j=0;j<it.keys.length;j++){if(n.indexOf(it.keys[j])>=0){sc++;ln+=it.keys[j].length;}}if(sc>bs||(sc===bs&&sc>0&&ln>bl)){best=it;bs=sc;bl=ln;}}return best;}
  function byId(id){for(var i=0;i<D.items.length;i++)if(D.items[i].id===id)return D.items[i];return null;}
  function el(cls,txt){var d=document.createElement('div');d.className=cls;if(txt!=null)d.textContent=txt;return d;}
  function toBottom(){var u=log.querySelectorAll('.pbot-u'),e=u[u.length-1],m=log.scrollHeight-log.clientHeight;   /* длинный ответ — с начала, от вопроса человека (24.12) */
    log.scrollTop=e?Math.min(m,e.getBoundingClientRect().top-log.getBoundingClientRect().top+log.scrollTop-8):m;}
  function addUser(t){log.appendChild(el('pbot-msg pbot-u',t));toBottom();}
  function addBot(t){if(t){var d=el('pbot-msg pbot-b',t);d.style.whiteSpace='pre-line';log.appendChild(d);toBottom();}}
  function waText(){if(X.itog)return X.itog;var L=[D.wa.hello+(location.pathname!=='/'?' (стр. '+location.pathname+')':'')],R=X.r;
    if(R){var P=D.plugins.route,f=P.f,b=P.blank,nt=[X.typed?X.what:'',R.extra||''].filter(Boolean).join('; ');
      L.push(f.from+': '+(R.from||b));L.push(f.to+': '+(R.to||b));L.push(f.when+': '+(R.when||b));L.push(f.people+': '+(R.people||b));
      if(nt)L.push(f.note+': '+nt);return L.join('\n');}
    if(X.it&&X.it.type==='price'){L.push('Вопрос: '+X.what);L.push('Услуга: '+X.it.title);return L.join('\n');}
    if(X.what)L.push(D.ui.wa_what+': '+X.what);if(X.after&&X.after!==X.what)L.push(D.ui.wa_after+': '+X.after);if(X.it&&X.it.type!=='faq')L.push(D.ui.wa_like+': '+X.it.title);return L.join('\n');}
  function mLine(it){return it.m?'📞 Мастер — '+it.m.n+': '+it.m.p:'';}
  function waBtn(){var w=(X.it&&X.it.m&&X.it.m.w)||WA,a=document.createElement('a');a.className='pbot-wa';a.href='https://wa.me/'+w+'?text='+encodeURIComponent(waText());
    a.target='_blank';a.rel='noopener';a.textContent=D.wa.btn;log.appendChild(a);toBottom();}
  function linkBtn(txt,href){var a=document.createElement('a');a.className='pbot-lnk';a.href=href;a.textContent=txt;
    if(/^https?:/.test(href)){a.target='_blank';a.rel='noopener';}log.appendChild(a);toBottom();}
  function chips(list){var wrap=el('pbot-chips');list.forEach(function(c){var b=document.createElement('button');b.type='button';b.className='pbot-chip';
    b.textContent=c[0];b.addEventListener('click',function(){pick(c[0],c[1]);});wrap.appendChild(b);});log.appendChild(wrap);toBottom();}
  function afterIn(t){var n=norm(t),d=D.after.detect||[],pl=D.after.mode==='place';for(var i=0;i<d.length;i++)if(n.indexOf(d[i])>=0)return pl?t.trim():d[i];
    if(pl)return '';var m=n.match(/(?:^|\s)(после\s.+)$/);return m?m[1]:'';}
  function askAfter(){X.ask=true;addBot(D.after.ask);chips(D.after.chips.map(function(c){return [c,'@after'];}));}
  function answer(it){var R=X.r,P=D.plugins.route,hd='';
    if(R){if(X.after&&!R.af){R.af=1;var w=routeWhen(P,norm(X.after)),pp=routePeople(P,norm(X.after));if(w&&!R.when)R.when=w;if(pp&&!R.people)R.people=pp;if(!w&&!pp)R.extra=X.after;}
      if(R.from||R.to)hd=P.title+': '+(R.from||P.blank)+' → '+(R.to||P.blank)+'.';}
    if(it.type==='faq'){addBot((hd?hd+'\n\n':'')+it.a+(X.pl?'\n\n'+X.pl:'')+(it.m?'\n\n'+mLine(it):''));if(it.l)linkBtn(it.l[1]+' →',it.l[0]);if(!it.nowa)waBtn();return;}
    var t=[];if(hd)t.push(hd);if(!hd||P.ids.indexOf(it.id)<0)t.push((it.na?'':D.ui.like+': ')+it.title+'.');if(it.why)t.push(it.why);
    var ex=X.after&&it.after?(it.after[norm(X.after)]||''):'';if(ex)t.push(ex);
    t.push(D.ui.self+':\n'+it.self.map(function(s){return '• '+s;}).join('\n'));
    if(it.do)t.push('🛠 '+it.do);if(it.stop)t.push('🛑 '+it.stop);if(X.pl)t.push(X.pl);if(it.m)t.push(mLine(it));if(R&&P.note)t.push(P.note);
    addBot(t.join('\n\n'));if(it.svc)linkBtn('→ '+it.svc[1],it.svc[0]);if(it.svc2)linkBtn('→ '+it.svc2[1],it.svc2[0]);waBtn();
  }
  function start(text,it,typed,R){var P=D.plugins.route;if(!R&&P&&it.type==='sym')R=routeParse(text)||{from:'',to:'',when:'',people:''};
    X={what:text,after:R?'':afterIn(text),it:it,ask:false,r:R||null,typed:!!typed};if(it.q&&!R&&!X.after){X.q=true;addBot(it.q.ask);chips(it.q.chips);}else if(it.type==='sym'&&!it.na&&!(R?R.when:X.after))askAfter();else answer(it);}
  function setAfter(t){X.after=t;X.ask=false;if(X.it)answer(X.it);else{addBot(D.after.next);chips(D.chips);waBtn();}}
  /* плагины ниши: код ошибки (только по индексу help), этаж/метры → вышка */
  function codeReply(t){var P=D.plugins.codes;if(!P)return false;
    var q=/(?:^|[^a-zа-яё])(?:spn|спн)\s*[:№#-]?\s*(\d{2,6})(?!\d)/i.exec(t||'');   /* грузовой код J1939 */
    if(q){X={what:t,after:'',it:{title:'SPN '+q[1]},ask:false};if(P.index.indexOf('spn-'+q[1])>=0){addBot('SPN '+q[1]+' — код грузовой машины. '+P.txt);linkBtn('🔎 SPN '+q[1]+' — разбор',P.url.replace('{code}','spn-'+q[1]));}else addBot('SPN '+q[1]+' — код грузовой машины. '+P.no);waBtn();return true;}
    var m=(t||'').toUpperCase().replace(/Р/g,'P').replace(/У/g,'U').match(/(?:^|[^A-Z0-9](?=\S\S)|[^A-ZА-ЯЁ0-9])([PUBC])\s?-?([0-9][0-9A-F]{3})(?![0-9A-Z])/);if(!m)return false;
    var code=m[1]+m[2],lc=code.toLowerCase();X={what:t,after:'',it:{title:'код '+code},ask:false};
    if(P.index.indexOf(lc)>=0){addBot('Код '+code+'. '+P.txt);linkBtn('🔎 '+code+' — разбор',P.url.replace('{code}',lc));}else addBot('Код '+code+'. '+P.no);
    waBtn();return true;}
  function heightReply(t){var P=D.plugins.height;if(!P)return false;
    var n=norm(t),m=n.match(/(\d{1,2})\s*(?:-?й|-?ой|-?ий)?\s*эт/),need=null,what='';
    if(m){var f=+m[1],roof=P.roof&&/крыш|кровл|снег|сосул|водосток|парапет/.test(n);need=P.f?Math.max(0,f*P.f.floor_h+P.f.base+(roof?P.roof:0)-P.f.reach):f*3-P.margin;what=f+' этаж'+(roof?', кровля':'');}
    else{m=n.match(/(\d{1,2})\s*(?:м(?![а-яa-z0-9])|метр)/);if(m){need=+m[1];what=m[1]+' м';}}
    if(need===null)return false;var pk=null;for(var i=0;i<P.fleet.length;i++){if(P.fleet[i].h>=need){pk=P.fleet[i];break;}}
    X={what:t,after:'',it:pk?{title:'автовышка '+pk.h+' м'}:null,ask:false};
    if(pk){addBot('Для «'+what+'» подойдёт автовышка '+pk.h+' м — '+pk.floors+'.'+(pk.price?(' Цена — '+pk.price+'/час.'):'')+(P.note?'\n'+P.note:'')+(P.price?'\n\n'+P.price:''));linkBtn('🏗 Автовышка '+pk.h+' м — подробнее',pk.url);}
    else addBot(P.over);waBtn();return true;}
  /* плагин route (поездки): места → откуда/куда, когда, сколько человек — ровно как route_parse в tools/pomoshnik.py */
  function routeWhen(P,n){var m=n.match(new RegExp(P.wre,'g'))||[],o=[];m.forEach(function(x){if(o.indexOf(x)<0)o.push(x);});return o.join(', ');}
  function routePeople(P,n){var m=n.match(new RegExp(P.pre));if(!m)return '';return m[1]||m[2]||String(P.pw[m[3]]||'');}
  function routeParse(t){var P=D.plugins.route;if(!P)return null;var n=norm(t),L=[P.home].concat(P.places),hs=[],i,j;
    for(i=0;i<L.length;i++){var b=-1;for(j=0;j<L[i].keys.length;j++){var x=n.indexOf(L[i].keys[j]);if(x>=0&&(b<0||x<b))b=x;}if(b>=0)hs.push({k:i,i:b});}
    hs.sort(function(a,c){return (a.i-c.i)||(a.k-c.k);});
    hs.forEach(function(h){h.s=n.lastIndexOf(' ',h.i-1)+1;var w=n.slice(0,h.s).replace(/\s+$/,'').split(' ').pop();h.d=P.pf.indexOf(w)>=0?'f':(P.pt.indexOf(w)>=0?'t':'');});
    hs=hs.filter(function(h){if(h.k!==0)return true;for(var q=0;q<hs.length;q++){var l=hs[q];if(L[l.k].local&&l.i<h.i&&n.indexOf(' ',l.i)===h.s-1)return false;}return true;});
    if(!hs.some(function(h){return h.k!==0;}))return null;
    var fr=null,to=null,un=[];hs.forEach(function(h){if(h.d==='f'&&fr===null)fr=h.k;});hs.forEach(function(h){if(h.d==='t'&&to===null&&h.k!==fr)to=h.k;});
    hs.forEach(function(h){if(h.k!==fr&&h.k!==to)un.push(h.k);});
    if(fr===null&&to===null){if(un.length>=2){fr=un[0];to=un[1];}else to=un[0];}
    else if(fr===null)fr=un.length?un[0]:null;else if(to===null)to=un.length?un[0]:null;
    if(fr===null&&to!==null&&to!==0&&!L[to].local)fr=0;
    if(to===null&&fr!==null&&fr!==0&&!L[fr].local)to=0;
    var cand=[fr,to].filter(function(x){return x!==null&&x!==0;}),loc=null,pick;cand.forEach(function(x){if(loc===null&&L[x].local)loc=x;});
    var city=cand.filter(function(x){return !L[x].local;});
    if(!cand.length)pick=hs.filter(function(h){return h.k!==0;})[0].k;
    else if(loc!==null&&city.every(function(c){return (L[loc].with||[]).indexOf(L[c].id)>=0;}))pick=loc;
    else pick=city.indexOf(to)>=0?to:(city.indexOf(fr)>=0?fr:cand[0]);
    var rest=n;L.forEach(function(p){p.keys.forEach(function(k){rest=rest.split(k).join(' ');});});
    var it0=match(rest),it=(it0&&P.ids.indexOf(it0.id)<0&&P.weak.indexOf(it0.id)<0)?it0:byId(L[pick].id);
    return {from:fr!==null?L[fr].name:'',to:to!==null?L[to].name:'',when:routeWhen(P,n),people:routePeople(P,n),it:it};}
  function routeReply(t){var R=routeParse(t);if(!R)return false;start(t,R.it,1,R);return true;}
  function brand(t){var w=norm(t).match(/[a-zа-я0-9]+/g)||[];for(var i=0;i<w.length;i++)if(D.brands.indexOf(w[i])>=0)return true;return false;}
  /* цена услуги из прайса её страницы (tools/pomoshnik_ceny.py, find) */
  var CF=(function(){
    function has(a,x){return a.indexOf(x)>=0;}
    function sw(t,a){for(var i=0;i<a.length;i++)if(t.lastIndexOf(a[i],0)===0)return true;return false;}
    function avto(t){return t.lastIndexOf('стеклопод',0)===0?t.slice(6):t.length>=9&&t.slice(0,4)==='авто'&&!/^(маш|моб|м[ао]т|н[оа]м|бус)/.test(t.slice(4))?t.slice(4):t;}
    function odin(x,y){if(x===y)return true;var a=x.length,b=y.length,i,d=[];
      if(a===b){for(i=0;i<a;i++)if(x[i]!==y[i])d.push(i);return d.length===1||(d.length===2&&d[1]===d[0]+1&&x[d[0]]===y[d[1]]&&x[d[1]]===y[d[0]]);}
      if(a>b){var s=x;x=y;y=s;i=a;a=b;b=i;}if(b-a!==1)return false;i=0;while(i<a&&x[i]===y[i])i++;return x.slice(i)===y.slice(i+1);}
    function bez(w){return w.length>=6?w.replace(/(ами|ями|ого|его|ому|ему|ых|их|ов|ев|ом|ем|ой|ей|ах|ях|[аеиоуыьэюяй]{1,2})$/,''):w;}
    function perv(w){return w[0]==='о'?'а':w[0]==='е'||w[0]==='э'?'и':w[0];}
    function pravka(t,W){if(t.length<5||!/^[а-я]+$/.test(t))return t;var c=bez(t);
      for(var i=0;i<W.length;i++){var f=W[i];if(perv(f)===perv(t)){var g=bez(f);if((c.length>=5&&g.length>=5&&odin(c,g))||odin(t,f))return f;}}return t;}
    function slovo(t,a,z){if(a[0]==='=')return t===a.slice(1);var n=a.length;if(/^\d+$/.test(a))return t===a;
      if(n<=4)return t.lastIndexOf(a,0)===0&&t.length<=n+(n>2?3:2);var i=t.indexOf(a);return i===0||(!z&&i>3);}
    function est(s,T,Z){var A=s.split('|'),o=[];T.forEach(function(t,i){if(t&&A.some(function(a){return slovo(t,a,Z[i]);}))o.push(i);});return o;}
    function skolko(t){return has(["скок","скока","скоко","сколка","скольк"],t)||(t.length>=5&&t[0]==='с'&&odin(t,'сколько'));}
    function stoit(t){return ["стоит","стоят","стоить","стоило"].some(function(s){return t===s||(t.length>=4&&t.slice(0,2)==='ст'&&odin(t,s));});}
    function cena(t){return /^(цен(а|ы|у|е|ой|ам|ами|ах|ник|ника|ники|нику)|стоимост[а-я]*|почем|почом|пачем|прайс[а-я]*|расценк[а-я]*|тариф[а-я]*|деньгам)$/.test(t)||(t[0]==='ц'&&t.length>=3&&t.length<=5&&!has(["цела","цели","целы","цель","ценз","цент","центр","цепа","цепи","цепь"],t)&&['цена','цену','цены'].some(function(c){return odin(t,c);}))||(t.length>=7&&t[0]==='с'&&odin(t,'стоимость'));}
    function pro(T){var us={},da=false,q=[],st=[],i,vr=T.some(function(t){return sw(t,["врем","дн","день","час","минут","длит","заним","ждат","ехат","долго","км","килом","литр","градус","вольт","атмос","пробег","лет","меся","процен","раз","служ","хват","этаж","держ"]);});
      T.forEach(function(t,i){if(cena(t)){us[i]=1;da=true;}if(t==='по'&&T[i+1]==='чем'){us[i]=us[i+1]=1;da=true;}if(skolko(t))q.push(i);});
      if(q.length){T.forEach(function(t,i){if(!has(q,i)&&stoit(t))st.push(i);});
        if(st.some(function(s){return q.some(function(k){return s-k>0&&s-k<=3;});})||(st.length&&!vr))da=true;
        else if(!vr&&(T.some(function(t){return has(["берет","берете","берут","возьмет","возьмете","встанет","выйдет","денег","заплатить","обойдется","отдать","платить","просите","тг","тенге"],t);})||q.some(function(k){return has(["будет","за"],T[k+1]);})||q[q.length-1]===T.length-1))da=true;
        if(da){q.concat(st).forEach(function(i){us[i]=1;});T.forEach(function(t,i){if(has(["берет","берете","берут","возьмет","возьмете","встанет","выйдет","денег","заплатить","обойдется","отдать","платить","просите","тг","тенге"],t)||t==='будет')us[i]=1;});}}
      return da?us:null;}
    function beda(T,S){return T.some(function(t,i){if(has(S,i)&&!/(л|л[аои]|лся|л[аои]сь|[еиуюя]т|[еиуюя]тся)$/.test(t))return false;return (t==='не'&&T[i+1]&&!sw(T[i+1],["дорог","подска","скаж","знает","знаю","могли","може","много","только","очень","сложно","трудно"]))||["горит","горят","загор","мига","морга","стучит","стук","скрип","гудит","гудят","=гул","шумит","=шум","течет","течь","потек","пинает","пинок","дымит","=дым","глохн","заглох","троит","слепит","слепят","потеет","потеют","запотел","сломал","сломан","пропал","перестал","буксу","дергает","дергается","рывк","толчк","греется","перегрев","замерз","=сел","=села","сдох","треснул","трещин","=скол","=скола","разбит","разбил","спуска","спустил","пробил","забил","забит","=запах","=запаха","воня","булька","люфт","вибрац","вибрир","бьет","тяжел","туго","тугой","завис","глюч","щелка","плава","плохо","тускл","мутн","пожелтел","шатает","заклин","застрял","захлоп","потерял","остал","забыл","протек","протеч","затоп","переполн","крутит","искрит","пищит","жужж","молчит","молчат","свист","хруст","визж","трясет","пахнет","чихает","тупит","рычит"].some(function(b){return b[0]==='='?t===b.slice(1):t.lastIndexOf(b,0)===0;});});}
    function vart(k,T,Z){var o={s:{},i:[],m:0},n=0,w=k[2]||0;
      k[0].forEach(function(s){var h=est(s,T,Z);if(h.length){o.s[s]=h;o.i=o.i.concat(h);}else o.m++;});
      k[1].forEach(function(s){var h=est(s,T,Z);if(h.length)o.i=o.i.concat(h);else n++;});
      o.ok=k[0].length>0&&!o.m&&!(w===2&&n);o.c=6*(k[1].length-n)-n+(n?0:2)+(w===1?(n?4:3):w===-1?-3:w===2?-12:0);return o;}
    function ves(A,B,t){var n=0,I={};[A,B].forEach(function(H,q){Object.keys(H).forEach(function(s){if(has(t,s)||(q&&A[s]))return;n++;H[s].forEach(function(i){I[i]=1;});});});return Math.min(n,Object.keys(I).length);}
    function drug(T,I){return I.some(function(i){var n=T[i+1];return /([ыио]й|ая|яя|ое|ее|ые|ие|[ыи]х|[ое]го|[ое]му|ую|юю|[ыи]ми)$/.test(T[i])&&!!n&&!has(I,i+1)&&n.length>=4&&!sw(n,["ремонт","почин","отремон","замен","помен","смени","устан","постав","сняти","снять","провер","услуг","работ","выезд","срочн","компью","компле","магази","полн","новы","новое","новую","старый","старая","старую","старое","старой","старых","сделат","систем","цен","автом","машин","мастер","отдел","поиск","подбор","осмотр","восста","обслуж","чистк","промыв","промыт","сезон","перево","класс","такси","трансф","встреч","поезд","метр","час","друг","под ключ","професс","перед","после","только"]);});}
    function usl(C,T,only,need){var best=null,bs=0,O={},Z={};
      C.p.forEach(function(p){p.k.concat(Array.prototype.concat.apply([],p.r.map(function(r){return r[1];}))).forEach(function(k){k[0].concat(k[1]).forEach(function(s){s.split('|').forEach(function(a){O[a]=1;});});});});
      O=Object.keys(O);function izv(t){return O.some(function(a){return slovo(t,a,true);});}
      T=T.map(function(t){return !t||izv(t)?t:pravka(t,C.w);});T.forEach(function(t,i){if(t&&izv(t))Z[i]=1;});
      var ch=chuzh(T);
      C.p.forEach(function(p){if((only&&p.u!==only)||ch.some(function(w){return !p.v.concat.apply(p.v,p.r.map(function(r){return Array.prototype.concat.apply([],r[1].map(function(k){return k[0];}));})).some(function(s){return s.split('|').some(function(a){return w.lastIndexOf(a,0)===0;});});}))return;
        var voc={},vi=[],c=[];p.v.forEach(function(s){var h=est(s,T,Z);if(h.length){voc[s]=h;vi=vi.concat(h);}});
        var full=p.k.map(function(k){return vart(k,T,Z);}).filter(function(x){return x.ok;});
        if(full.length||only){var g=full.length?Math.max.apply(null,full.map(function(x){return x.c;})):0,ii=vi;full.forEach(function(x){ii=ii.concat(x.i);});c.push([null,30*ves(voc,{},C.t)+g+1,ii]);}
        else if(Object.keys(voc).some(function(s){return has(p.o,s);})&&!drug(T,vi))c.push([null,31,vi]);
        p.r.forEach(function(r,j){if(r[2]&&!full.length&&!only)return;r[1].forEach(function(k){var x=vart(k,T,Z),two=ves(x.s,{},C.t)>=2;
          if(x.ok)c.push([j,30*ves(voc,x.s,C.t)+x.c+Object.keys(voc).length,x.i.concat(vi)]);
          else if(two||(Object.keys(x.s).some(function(s){return has(r[4],s);})&&!drug(T,x.i.concat(vi))))c.push([j,30*ves(voc,x.s,C.t)-10-x.m+(k[3]&&k[0].every(function(s){return x.s[s]||has(k[3],s);})?8:0),x.i.concat(vi)]);});});
        c.forEach(function(x){if(x[1]>bs&&need.every(function(pl){return x[2].some(function(i){return pl.some(function(k){return T[i].indexOf(k)>=0;});});})){best={p:p,j:x[0],i:x[2]};bs=x[1];}});});
      return best;}
    function chuzh(T){return ["зажиган","курс","обучен","обучит","научит","урок","мойк","помыть","мытье","подогрев","вида","провод","шумоиз","чехл","тюнинг"].filter(function(w){return T.some(function(t){return t.indexOf(w)>=0;});});}
    function find(C,text,match,link,route){if(!C)return null;
      var R=(text||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').replace(/(^|[^a-zа-я])(?:bi|би)[ -]?(?:led|лед|лэд)(?![a-zа-я])/g,'$1линз').trim().split(' '),T=[],W=[];
      R.forEach(function(raw,w){(raw.match(/[a-zа-я0-9]+/g)||[]).forEach(function(t){T.push(avto(t));W.push(w);});});
      var us=T.length?pro(T):null;if(!us)return null;
      var bez={};T=T.map(function(t,i){if(us[i]){bez[W[i]]=1;return '';}return t;});
      var rest=R.filter(function(r,w){return !bez[w];}).join(' '),only=null,need=[],it;
      function byu(u){for(var i=0;i<C.p.length;i++)if(C.p[i].u===u)return C.p[i];return null;}
      if(route){var r0=rest;route.places.forEach(function(p){if(p.keys.some(function(k){return rest.indexOf(k)>=0;}))need.push(p.keys);});
        [route.home].concat(route.places).forEach(function(p){p.keys.forEach(function(k){r0=r0.split(k).join(' ');});});
        it=match(r0);if(it&&!has(route.ids,it.id)&&!has(route.weak,it.id)&&byu(link(it))){only=link(it);need=[];}}
      var f=usl(C,T,only,need);if(route)return f?{k:'p',p:f.p,j:f.j}:!need.length&&!match(R.join(' '))?{k:'o'}:null;
      it=rest?match(rest):null;
      if(it&&beda(T,f?f.i:[]))return {k:'s',it:it,p:f?f.p:byu(link(it)),j:f?f.j:null};
      if(f)return {k:'p',p:f.p,j:f.j};var p=it&&!chuzh(T).length?byu(link(it)):null;return p?{k:'p',p:p,j:null}:match(R.join(' '))?null:{k:'o'};}
    function fraza(p,j,z){var r=j===null?null:p.r[j],s=(r?r[0]:p.t)+((r?r[3]:p.q)?', '+p.z:'')+'.';return s+(p.y&&!r?' '+p.y:'')+(z&&p.x?' '+p.x:'');}
    function mast(p){var m=p.m||{};return m.p?(/мастер/.test(p.z)?'📞 Мастер'+(m.n?' — '+m.n:'')+': ':'📞 Телефон: ')+m.p:'';}
    return {find:find,fraza:fraza,mast:mast,line:function(C,r){var a=r.it&&r.it.m,m=r.p&&r.p.m;return '💰 '+(r.p?fraza(r.p,r.j,false):C.z)+(a&&m&&m.p&&m.p!==a.p?' Этим занимается '+m.n+': '+m.p+'.':'');}};
  })();
  function topicUrl(it){var l=it&&(it.svc||it.l);return l?l[0].split('#')[0]:'';}
  function priceReply(t,r){
    if(r.k==='o'){var it=byId('price');if(it)start(t,it,1);return !!it;}
    if(r.k==='s'){X={what:t,after:afterIn(t),it:r.it,ask:false,typed:true,pl:CF.line(D.ceny,r)};answer(r.it);return true;}
    var p=r.p,P=D.plugins.route,R=P?routeParse(t):null,hd=R&&(R.from||R.to)?P.title+': '+(R.from||P.blank)+' → '+(R.to||P.blank)+'.\n\n':'',m=CF.mast(p);
    X={what:t,after:'',it:{type:'price',title:p.n,m:p.m},ask:false,r:R,typed:true};
    addBot(hd+CF.fraza(p,r.j,true)+(m?'\n\n'+m:''));linkBtn('→ '+p.n,p.u);waBtn();return true;}
  function respond(t){
    var pr=/тахогр/.test(norm(t))?null:CF.find(D.ceny,t,match,topicUrl,D.plugins.route);   /* «калибровка» у тахографа и у камеры на стекле — разные работы */
    if(X.q&&!pr){var qc=X.it.q.chips,qn=norm(t),qi,qj;X.q=false;for(qi=0;qi<qc.length;qi++)for(qj=0;qj<qc[qi][2].length;qj++)if(qn.indexOf(qc[qi][2][qj])>=0&&(qn.length<40||!match(t))){act(t,qc[qi][1]);return;}}
    if(X.ask&&!pr){var m2=match(t);if((!m2&&!obNov(t))||m2===X.it||/^после\s/.test(norm(t))){setAfter(t);return;}}
    if(X.ob&&OB&&!pr&&OB.prod(t))return;
    if(codeReply(t)||heightReply(t)||(pr&&priceReply(t,pr))||routeReply(t))return;
    if(/тахогр/.test(norm(t))){var tg=D.items.filter(function(i){return i.id==='tahograf';})[0];if(tg){start(t,tg,1);return;}}
    var it=match(t);if(it){var sv=function(){if(OB)OB.stop();start(t,it,1);};if(obPerv(it,t))obshee(t,obNe(it,t)?function(){netTemy(t);}:sv);else sv();return;}
    obshee(t,function(){netTemy(t);});
  }
  function netTemy(t){X={what:t,after:afterIn(t),it:null,ask:false};
    if(brand(t)){addBot(D.brand_ask);chips(D.chips);return;}
    var O=D.plugins.obshee;if(O&&new RegExp(O.gor[0]).test(norm(t))){addBot('Мы работаем в '+O.gor[1]+'. В другом городе ремонтом займётся мастер на месте, а проверить многое можно самому: напишите, что с машиной и после чего началось, подскажу по шагам.');waBtn();return;}
    addBot(D.fallback);waBtn();neponZap(t);}
  /* общие знания приложения — вторым слоем: своей темы нет, отвечает тот же разбор, что на avtoelektrik-pro.kz (tools/pomoshnik_obshij.py). Грузятся по делу: когда человек
     начал писать. Не пришли за 7 секунд — прежний ответ сайта. Дальше — мастер этого сайта; работы на сайте нет — так и говорим и даём приложение. */
  var OB=null,OBP=null,OBN=null;
  /* жалоба («троит», «горит чек») — сначала общая база, не нашлось — своя тема. Заказ работы («нужна замена…», «ставите?») и работы только этого сайта — своя тема сразу */
  function obPerv(it,t){var P=D.plugins.obshee,n=norm(t),r;if(!P||/(^|\s)(прода(ете|ёте|жа)|купить|куплю|закаж|заказ|установ(ка|ить|ите)|став(ите|ят)|дела(ете|ют)|чин(ите|ят)|ремонтиру|меня(ете|ют)|занима(етесь|ются)|нуж(на|ен|но)|хочу|запис(ать|ь)|замена(?![а-я ]*(загор|посл))|ремонт(?=\s|$))/.test(n))return false;
    if(it.id==='price'&&n.split(' ').length>4&&!/(скол|скок|цен|почем|прайс|расцен|стоимост|канша|қанша|баға|бага)/.test(n))return true;   /* «стоит колом, пока не остынет» — не про деньги */
    if(obNe(it,t))return true;
    if(P.yadro)return P.vsegda.indexOf(it.id)<0&&!new RegExp(P.yadro).test((t||'').toLowerCase().replace(/ё/g,'е'));
    if(it.type==='sym')return P.svoi!=='*'&&P.svoi.indexOf(it.id)<0;r=P.faq[it.id];return r!=null&&!(r&&new RegExp(r).test(n));}
  /* тема сайта поймала чужое слово («ДОЛГО крутит», «ТОПЛИВНАЯ рейка», «турбокомпРЕССОР») — её ответ не годится даже запасным */
  function obNe(it,t){var P=D.plugins.obshee,r=P&&P.delo&&P.delo[it.id];return !!r&&!new RegExp(r).test(norm(t));}
  /* спросили «после чего началось?», а человек пишет про другую беду («машина дёргается») — это новый вопрос. «Помыл», «поменял лампу», «ударился» — ответ на наш */
  function obNov(t){return !!(OB&&OB.beda&&!/^(после|само|сам |ничего|нет|да( |$)|не знаю|когда|утром|вчера|сегодня|со вчера|зимой)|менял|замен|ставил|мыл|мойк|удар|бордюр|(^| )ям[аеуы]|снимал|снял|чинил|ремонт|прикури|заправ|купил|мороз|дожд|луж|дтп|авари/.test(norm(t))&&OB.beda(t));}
  function obZagr(){var P=D&&D.plugins.obshee;if(!P)return Promise.resolve(null);
    if(!OBP)OBP=new Promise(function(ok){var s=document.createElement('script');s.src='/assets/znaniya/ob.js?v='+P.v;s.onerror=function(){OBP=null;ok(null);};
      s.onload=function(){try{OB=window.PBOT_OB({log:log,user:addUser,bot:addBot,down:toBottom,zap:neponZap,net:function(t){if(OBN){var f=OBN;OBN=null;f();}else netTemy(t);},wa:obWa,marsh:obMarsh});}catch(e){OB=null;}ok(OB);};
      document.head.appendChild(s);});
    return OBP;}
  function obX(t,title,itog,m){X={what:t,after:'',it:title||m?{type:title?'sym':'faq',title:title||'',m:m}:null,ask:false,ob:1,itog:itog?itog.replace('{PRIVET}',D.wa.hello):''};}
  function obKk(){return typeof KL!=='undefined'&&KL&&KK;}
  function obWa(t,title,itog){obX(t,title,itog,null);waBtn();if(obKk())log.lastChild.textContent=KK.ui.wa;}
  function obMarsh(t,title,id,itog){var P=D.plugins.obshee,n=id in P.m?P.m[id]:P.d,s=n>=0?P.s[n]:null,k=obKk(),b;
    if(s){obX(t,title,itog,s[2]||null);b=s[2];addBot(k?'Өзіңіз шеше алмасаңыз — шеберге көрсетіңіз.'+(b?'\n\n📞 '+b.n+': '+b.p:''):'Не получилось самому — покажите мастеру.'+(b?'\n\n📞 Мастер — '+b.n+': '+b.p:''));log.lastChild.yz=1;
      linkBtn('→ '+s[1],s[0]);log.lastChild.yz=1;waBtn();if(k)log.lastChild.textContent=KK.ui.wa;return;}
    obX(t,title,itog,null);addBot(k?P.kk+' Бұл сұрақты тегін қолданбада әрі қарай талдауға болады.':(P.chto?P.chto+' ':'Этой работы на сайте нет. ')+'Разобраться дальше поможет бесплатное приложение: там эта тема по шагам.');log.lastChild.yz=1;
    linkBtn(k?'📱 «АвтоЭлектрик PRO» қолданбасын ашу':'📱 Открыть в приложении «АвтоЭлектрик PRO»','https://help.avtoelektrik-pro.kz/'+(k?'kk.html':'')+'?utm_source='+location.hostname+'&utm_medium=referral&utm_campaign=sites&utm_content=pomoshnik-tema#sprosi='+encodeURIComponent(t.split(' → ')[0].slice(0,190)));log.lastChild.yz=1;}
  function obshee(t,net){if(!D.plugins.obshee){net();return;}
    var w=null,done=0,f=function(){if(done)return;done=1;clearTimeout(a);clearTimeout(b);if(w&&w.parentNode)w.parentNode.removeChild(w);},a=setTimeout(function(){if(!done){w=el('pbot-msg pbot-b','…');w.yz=1;log.appendChild(w);toBottom();}},500),b=setTimeout(function(){if(!done){f();net();}},7000);
    obZagr().then(function(o){if(done)return;if(!o){f();net();return;}OBN=net;X={what:t,after:afterIn(t),it:null,ask:false,ob:1};
      var n=log.childElementCount+(w?0:0);new MutationObserver(function(q,mo){if(log.childElementCount>n||w&&w.parentNode&&log.lastChild!==w){mo.disconnect();f();}}).observe(log,{childList:true});
      try{o.otvet(t);}catch(e){f();OBN=null;net();}});}
  var respondS=respond;respond=function(t){
    if(/^(большое |огромное |ок |ладно |хорошо |понял |понятно |все )?(спасибо|спс|благодарю|рахмет)( большое| огромное| вам| тебе| за помощь| за ответ| за совет)?[ !.]*$/.test(norm(t))){addBot('Пожалуйста! Появится ещё вопрос — пишите.');return;}
    respondS(/^(адреса?|контакты)[ ?!.]*$/.test(norm(t))?'какой адрес, где вы находитесь':t);};
  function act(label,ref){
    X.q=false;if(ref==='@ask'){askAfter();return;}
    if(ref==='@after'){setAfter(label);return;}
    if(ref==='after'){X={what:'',after:'',it:null,ask:false};askAfter();return;}
    var m=/^(sym|faq):(.+)$/.exec(ref||'');var it=m&&byId(m[2]);
    if(it){start(label,it);return;}respond(label);
  }
  /* казахский вопрос → казахский ответ (tools/pomoshnik_kk.py) */
  var KK=null,KL=false;
  function kn(s){return (s||'').toLowerCase().replace(/[әғқңөұүһіыё]/g,function(c){return 'агкноуухиие'['әғқңөұүһіыё'.indexOf(c)];}).replace(/\s+/g,' ').trim();}
  function isKk(t){t=(t||'').toLowerCase();return /[әғқңөұүһі]/.test(t)||/(^|[^а-яё])(канша|кайда|калай|деген|ауыр|алмай|айналмай[а-я]*|отыр(ды|ып)|жанып|жарыл(ды|ып)|кетт[иы]|болып|болды|исте[йп][а-я]*|берини?з[а-я]*|ашып|тарт(ып|ады)|тыкыл[а-я]*|терле[йп][а-я]*|суыкта|аязда|б[иы]тел[иы][а-я]*|токтап|ошип|тес[иы]л[а-я]*|жыртыл[а-я]*|дирилд[а-я]*|жумсак|катты|жылытпай[а-я]*|кашан|кандай|неге|керек|болады|болама|салем|саламат[а-я]*|рахмет|жок|барма|емес|емеспе|шебер|колик[а-я]*|машинам|донгелек[а-я]*|ауыстыр[а-я]*|жонде[а-я]*|кетип|калды|калган|жатыр|агып|тамып|сынып|сынды|тозды|шыгып|шыкты|турады|улкен|арзан|багасы|[а-я]{2,}(майды|мейд[иы]|байды|бейд[иы]|пайды|пейд[иы]|йсыз|йсиз|сыздар|сиздер))(?![а-яё])|\s(ма|ме|ба|бе|па|пе)[ ?!.]*$/.test(t);}
  function kkIs(t){if(isKk(t))return true;if(D.plugins.obshee&&/(ость|ая|ое|ый|ся|ать|ить|еть|ила|ала|ела|ло|ает|ует|ют|ят)(?=[\s,.!?]|$)/i.test(t))return false;   /* русская фраза после казахской — ответ по-русски */
    return KL&&t.trim().split(/\s+/).length<5&&!/(^|\s)(не|и|в|на|у|с|что|как|где|когда|сколько|можно|почему|есть|после|нет|да|спасибо)(?=\s|$)/.test(norm(t))&&!match(t);}
  function kkWa(){waBtn();log.lastChild.textContent=KK.ui.wa;}
  function kkChips(){var w=el('pbot-chips');KK.c.forEach(function(c){var b=document.createElement('button');b.type='button';b.className='pbot-chip';b.textContent=c[0];
    b.addEventListener('click',function(){addUser(c[0]);setTimeout(function(){kkSay(c[0],c[1]);},260);});w.appendChild(b);});log.appendChild(w);toBottom();}
  function kkRoute(t){t=t.toLowerCase().replace(/[әғқңөұүһі]/g,function(c){return 'агкноуухи'['әғқңөұүһі'.indexOf(c)];});var R=D.plugins.route?routeParse(t):null;if(!R)return null;var f='',g='';[D.plugins.route.home].concat(D.plugins.route.places).forEach(function(p){
      kn(t).split(' ').forEach(function(w){if(!p.keys.some(function(k){return w.indexOf(kn(k))>=0;}))return;if(/[днт][ае]н[,.!?]*$/.test(w))f=p.name;else if(/[гк][ае][,.!?]*$/.test(w))g=p.name;});});
    if(f||g){R.from=f||(R.from===g?'':R.from);R.to=g||(R.to===f?'':R.to);}return R;}
  function kkEst(n,k){if(k.length<4)return (' '+n+' ').indexOf(' '+k+' ')>=0;var q=k.split('*'),i,p=0;for(i=0;i<q.length;i++){p=n.indexOf(q[i],p);if(p<0)return false;p+=q[i].length;}return true;}   /* «кілт*ішінде» — части по порядку */
  function kkSay(t,id){var n=kn(t),b=null,bs=0,i,j,k,s,m,pr=0,R=null,P=D.plugins;KL=true;
    if(id)b=byId(id);else{
      if(/^(салем|салеметсиз бе|саламат[а-я]*( бе| па)?|ассалау?ма?[а-я ]*)[ !.,]*$/.test(n)){addBot(KK.ui.salem+' '+KK.ui.no);kkChips();return;}
      if(/^(коп |улкен )?рахмет[а-я ]*[ !.,]*$/.test(n)){addBot(KK.ui.spas);return;}
      for(i=0;i<KK.o.length;i++)if(new RegExp(KK.o[i][0]).test(KK.o[i][2]?norm(t):n)){X={what:t,after:'',it:null,ask:false};addBot('🛑 '+KK.o[i][1]);kkWa();return;}
      if(P.codes&&(m=(t||'').toUpperCase().replace(/Р/g,'P').replace(/У/g,'U').match(/(?:^|[^A-ZА-ЯЁ0-9])([PUBC])\s?-?([0-9][0-9A-F]{3})(?![0-9A-Z])/))){k=m[1]+m[2];X={what:t,after:'',it:{title:'код '+k},ask:false};
        if(P.codes.index.indexOf(k.toLowerCase())>=0){addBot(k+'. '+KK.ui.code);linkBtn('🔎 '+k,P.codes.url.replace('{code}',k.toLowerCase()));}else addBot(k+'. '+KK.ui.nocode);kkWa();return;}
      if(P.height&&KK.ui.lift&&(m=n.match(/(\d{1,2})[ -]*(?:[а-я]{2,3}[ -])?(кабат|этаж|метр|м(?![а-я]))/))){var H=P.height,need=m[2].charAt(0)==='м'?+m[1]:H.f?Math.max(0,m[1]*H.f.floor_h+H.f.base+(H.roof&&/шатир|кар(?![а-я])|муз|крыш/.test(n)?H.roof:0)-H.f.reach):m[1]*3-H.margin,
          pk=H.fleet.filter(function(x){return x.h>=need;})[0];X={what:t,after:'',it:pk?{title:'автовышка '+pk.h+' м'}:null,ask:false};
        if(pk){addBot(KK.ui.lift.replace('{h}',pk.h));linkBtn(pk.h+' м →',pk.url);}else addBot(KK.ui.over);kkWa();return;}
      for(i in KK.k){s=0;for(j=0;j<KK.k[i].length;j++)if(kkEst(n,KK.k[i][j]))s+=KK.k[i][j].length;if(i==='price')pr=s;else if(s>bs){bs=s;b=byId(i);}}
      R=kkRoute(t);if(R&&b&&P.route.weak.concat(['semya','gruppa','grafik','srochno','klass']).indexOf(b.id)>=0)b=null;if(!b)b=(R&&R.it)||match(t);if(!b&&pr)b=byId('price');}
    if(!b&&X.what&&!isKk(t)){X={what:X.what+'; '+t,after:'',it:X.it,ask:false,r:X.r,typed:true};addBot(KK.ui.more);kkWa();return;}
    X={what:t,after:'',it:b,ask:false,r:R,typed:!id};var a=b&&KK.t[b.id];
    if(!a){var nt=function(){X.it=null;addBot(KK.ui.no);kkChips();kkWa();if(!id)neponZap(t);};if(!b&&!id)obshee(t,nt);else nt();return;}
    var svoj=function(){addBot(a);var l=b.svc||b.l;if(l)linkBtn(KK.ui.svc+' →',l[0]);if(!b.nowa)kkWa();};if(!id&&obPerv(b,t))obshee(t,function(){if(OB)OB.stop();X={what:t,after:'',it:b,ask:false,r:R,typed:!id};svoj();});else svoj();}
  var respondKK=respond;respond=function(t){if(!kkIs(t)){KL=false;respondKK(t);return;}if(KK){kkSay(t);return;}
    fetch('/assets/pomoshnik-kk.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){KK=j;kkSay(t);}).catch(function(){if(!KK)respondKK(t);});};
  function pick(label,ref){addUser(label);setTimeout(function(){act(label,ref);},260);}
  /* вопрос про машину на сайте не про ремонт → кнопка в приложение (tools/v_prilozhenie.py) */
  function vPril(t){var P=D.plugins.app;if(!P)return false;var n=(t||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim(),
      m=new RegExp(P.kod).exec(n.replace(/р/g,'p').replace(/с/g,'c').replace(/в/g,'b').replace(/у/g,'u')),k=/[әғқңөұүһі]|от\s*алм/.test(n),it=match(t);
    if(it&&it.na)return false;if(!m&&!(new RegExp(P.da).test(n)&&!new RegExp(P.ne).test(n)))return false;
    var c=m?(m[2]+m[3]).toUpperCase():'';addBot(k?P.kk:P.t);linkBtn(c?'🔎 '+c+(k?': қатені талдау':': разбор кода'):(k?P.bkk:P.b),P.u+(k?'kk.html':'')+P.q+(c?'#kod='+c:''));return true;}
  function userSay(t){t=(t||'').trim();if(!t||!D)return;addUser(t);gorodOtpr(t);inp.value='';setTimeout(function(){if(!vPril(t))respond(t);},260);}
  function load(cb){if(D)return cb();if(wait){wait.push(cb);return;}wait=[cb];
    fetch('/assets/pomoshnik.json',{cache:'no-cache'}).then(function(r){return r.json();}).then(function(j){D=j;var w=wait;wait=null;w.forEach(function(f){f();});})
    .catch(function(){wait=null;log.appendChild(el('pbot-msg pbot-b','Не загрузилось — напишите мастеру напрямую.'));var a=document.createElement('a');a.className='pbot-wa';
      a.href='https://wa.me/'+WA;a.target='_blank';a.rel='noopener';a.textContent='WhatsApp';log.appendChild(a);});}
  function openP(opener){panel.classList.add('open');
    load(function(){var k=(opener&&opener.dataset&&opener.dataset.page)||'',pg=k&&D.pages[k];
      if(pg&&!shown[k]){shown[k]=1;started=true;addBot(pg.intro);chips(pg.chips.length?pg.chips:D.chips);}
      else if(!started){started=true;addBot(D.greet);chips(D.chips);}});
    setTimeout(function(){try{inp.focus();}catch(e){}},80);}
  function closeP(){panel.classList.remove('open');}
  for(var oi=0;oi<openers.length;oi++)openers[oi].addEventListener('click',function(ev){openP(ev.currentTarget);});
  closeBtn.addEventListener('click',closeP);
  sendBtn.addEventListener('click',function(){userSay(inp.value);});
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();userSay(inp.value);}});
  inp.addEventListener('input',function(){if(D&&inp.value.length>2)obZagr();});
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){mic.hidden=false;var rec=new SR();rec.lang='ru-RU';rec.interimResults=false;rec.maxAlternatives=1;var on=false;
    mic.addEventListener('click',function(){if(on){rec.stop();return;}try{rec.start();}catch(e){}});
    rec.onstart=function(){on=true;mic.classList.add('rec');};rec.onend=function(){on=false;mic.classList.remove('rec');};
    rec.onerror=function(){on=false;mic.classList.remove('rec');};rec.onresult=function(e){userSay(e.results[0][0].transcript);};}
})();

/* Плавное открытие вопросов (Сергей 09.12): без поддержки CSS-пути — анимация высоты здесь; prefers-reduced-motion — без анимации */
(function(){
var C=window.CSS;
if(C&&C.supports&&C.supports('interpolate-size','allow-keywords')&&C.supports('selector(::details-content)'))return;
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
if(!document.documentElement.animate)return;
document.addEventListener('click',function(e){
  var s=e.target&&e.target.closest?e.target.closest('summary'):null;
  if(!s||e.defaultPrevented)return;
  var d=s.parentNode;
  if(!d||d.tagName!=='DETAILS'||d.querySelector('summary')!==s)return;
  e.preventDefault();
  var opening=d._an?d._closing:!d.open, from=d.getBoundingClientRect().height;
  if(d._an)d._an.cancel();
  d.open=true;var full=d.getBoundingClientRect().height;
  d.open=false;var shut=d.getBoundingClientRect().height;
  d.open=true;
  d.style.overflow='hidden';d._closing=!opening;
  var a=d.animate({height:[from+'px',(opening?full:shut)+'px']},{duration:280,easing:'cubic-bezier(.2,.6,.3,1)'});
  d._an=a;
  a.onfinish=function(){d._an=null;d._closing=false;d.style.overflow='';if(!opening)d.open=false;};
  a.oncancel=function(){d._an=null;d.style.overflow='';};
});
})();

/* зима: дек–фев, раз за визит, после загрузки (tools/zima.py) */
(function(){try{var m=new Date().getMonth(),S=sessionStorage,n=navigator.connection||{};if(m>1&&m<11||S.getItem('zima')||n.saveData||/2g/.test(n.effectiveType||'')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;var go=function(){setTimeout(function(){S.setItem('zima','1');var s=document.createElement('script');s.src='/assets/zima.js?v=0c1059b4';document.body.appendChild(s)},900)};document.readyState==='complete'?go():addEventListener('load',go)}catch(e){}})();
