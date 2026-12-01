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
/* «Поделиться» — системный шэринг (все приложения телефона); запасной вариант — копирование ссылки или WhatsApp */
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('.ao-share'):null; if(!b)return;
  e.preventDefault();
  var t=b.getAttribute('data-sh-t')||document.title, u=b.getAttribute('data-sh-u')||location.href, full=t+' '+u;
  if(navigator.share){ navigator.share({title:t,text:t,url:u}).catch(function(){}); return; }
  if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(full).then(function(){ var o=b.textContent; b.textContent='Ссылка скопирована ✓'; setTimeout(function(){b.textContent=o;},2500); },function(){ window.open('https://wa.me/?text='+encodeURIComponent(full),'_blank','noopener'); }); }
  else { window.open('https://wa.me/?text='+encodeURIComponent(full),'_blank','noopener'); }
});

/* кнопка «Наверх» — появляется при прокрутке, плавно поднимает страницу */
(function(){var b=document.querySelector('.to-top'); if(!b) return;
  var on=function(){ b.classList.toggle('show',(window.scrollY||document.documentElement.scrollTop)>500); };
  window.addEventListener('scroll',on,{passive:true}); on();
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

/* Появление по скроллу: .shown при входе во вьюпорт. При любом сбое анимации/JS текст остаётся видимым
   (базовый .reveal{opacity:1}; прячем только html.js .reveal при разрешённом движении). Элементы уже в/над
   вьюпортом и внутри горизонтального скролла (.hscroll) показываем сразу, чтобы текст не пропадал. */
(function(){
  var els=$all('.reveal'); if(!els.length) return;
  function show(el){el.classList.add('shown');}
  if(rm || !('IntersectionObserver' in window)){ els.forEach(show); return; }
  // threshold 0: показываем, как только появился край. Высокие блоки (выше вьюпорта) порог по доле
  // не набирают никогда — их показываем сразу, иначе текст остался бы невидимым.
  var vo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);vo.unobserve(e.target);}});},{threshold:0,rootMargin:'0px 0px -8% 0px'});
  var vh=window.innerHeight||document.documentElement.clientHeight||0;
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
  els.forEach(function(el){
    var r=el.getBoundingClientRect();
    if(r.top < vh || r.height > vh*0.7 || inHScroll(el)){ show(el); }
    else { vo.observe(el); }
  });
  // Страховка от невидимого текста: показываем по скроллу напрямую (не только через IO), и через 2.5с — всё оставшееся.
  function sweep(){ var h=window.innerHeight||0; for(var i=0;i<els.length;i++){ var e=els[i]; if(!e.classList.contains('shown') && e.getBoundingClientRect().top < h*0.95) show(e); } }
  var _t=false; function _onSc(){ if(_t)return; _t=true; requestAnimationFrame(function(){_t=false;sweep();}); }
  window.addEventListener('scroll',_onSc,{passive:true}); window.addEventListener('resize',_onSc,{passive:true}); window.addEventListener('load',sweep);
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
    window.open(wa(txt),'_blank');
    toast("\u041e\u0442\u043a\u0440\u044b\u0432\u0430\u044e WhatsApp \u2014 \u043e\u0442\u043f\u0440\u0430\u0432\u044c\u0442\u0435 \u0441\u043e\u043e\u0431\u0449\u0435\u043d\u0438\u0435, \u043e\u0442\u0432\u0435\u0442\u0438\u043c");
    f.reset();
  });
});
function toast(m){var t=$('#toast'); if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t);} t.textContent=m;t.classList.add('on');setTimeout(function(){t.classList.remove('on');},3200);}

/* внешние ссылки (другой домен) — открывать в новой вкладке, чтобы не терять сайт (совет Сергея, 24.11) */
document.querySelectorAll('a[href]').forEach(function(a){try{var u=new URL(a.href,location.href);if((u.protocol==='http:'||u.protocol==='https:')&&u.host!==location.host){a.target='_blank';a.rel='noopener noreferrer';}}catch(e){}});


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
 function go(h,floor){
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
 function upd(){var r=calc(c,v),h=house(c,r,v.floors);fv.textContent=v.floors;hs.innerHTML=h.html;
  var L=Math.hypot(h.tx-PV[0],h.ty-PV[1]),a=Math.atan2(h.ty-PV[1],h.tx-PV[0])*180/Math.PI;
  boom.style.transform='rotate('+a.toFixed(2)+'deg) scaleX('+(L/100).toFixed(4)+')';bk.style.transform='translate('+h.tx.toFixed(1)+'px,'+h.ty.toFixed(1)+'px)';
  lbl.textContent=r.main?(r.main.h+' м'):'нет';svg.setAttribute('aria-label','Схема: дом '+v.floors+' эт., автовышка '+(r.main?r.main.h+' м':'нет'));
  o.innerHTML=out(c,r,v.floors);}
 rng.addEventListener('input',function(){v.floors=+rng.value;upd();});
 function chips(sel,key){[].forEach.call(box.querySelectorAll(sel+' .chip'),function(b){b.addEventListener('click',function(){v[key]=+b.getAttribute('data-i');
  [].forEach.call(box.querySelectorAll(sel+' .chip'),function(x){x.classList.toggle('on',x===b);});upd();});});}
 chips('.calc-task','task');chips('.calc-dist','dist');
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

/* ── помощник ниши (база ответов — project.json → niche.assistant) ── */
(function(){
var C={"kb": [{"k": ["цен", "стоим", "сколько стоит", "почем", "прайс", "тариф", "за час", "минимальн", "мин. заказ", "подач"], "t": "цена", "a": "Цены за час: 16 м — от 10 000 ₸, 25 и 28 м — от 12 000 ₸, 35 м — от 13 000 ₸, 40 и 45 м — от 15 000 ₸, 52 м — от 16 000 ₸, 55 м — от 17 000 ₸. Минимальный заказ — от 1 часа плюс подача. Итог зависит от адреса и работы — назовём до выезда."}, {"k": ["высот", "какая вышк", "какую вышк", "сколько метр", "какая нужна"], "t": "высота", "a": "У нас 8 автовышек: 16, 25, 28, 35, 40, 45, 52 и 55 метров. 16 м — примерно до 5–6-го этажа, 28 м — до 9–10-го, 55 м — до 18–19-го. Напишите этаж (например, «7 этаж») — подскажу точнее. Если машину не поставить у стены — берите на ступень выше."}, {"k": ["оператор", "водител", "без оператор", "сам управ"], "t": "оператор", "a": "Автовышку сдаём только с оператором: стрелой управляет обученный машинист, а вы спокойно работаете наверху."}, {"k": ["график", "во сколько", "выходн", "воскресен", "суббот", "ночью", "ночь", "сегодня", "срочно", "завтра"], "t": "время работы", "a": "Работаем каждый день с 8:00 до 20:00. Нужно срочно или в другое время — напишите, уточним."}, {"k": ["район", "выезд", "пригород", "косшы", "коянды", "талапкер", "левый берег", "правый берег", "коктал", "ильинк"], "t": "районы", "a": "Работаем во всех районах Астаны: Алматинский, Байконур, Есиль, Нура, Сарайшык, Сарыарка. Выезжаем в Коктал, Ильинку, Железнодорожный и Промышленный. Пригород — по согласованию."}, {"k": ["дерев", "ветк", "спил", "обрез", "кронир", "тополь", "кошк", "котен"], "t": "деревья", "a": "Поднимаем к кроне для обрезки, удаления сухих и опасных веток над дорогой, крышей или проводами. Для деревьев во дворах обычно хватает 16 м, высокие тополя — 25–28 м. Напишите высоту дерева (можно в этажах) и есть ли подъезд."}, {"k": ["баннер", "вывеск", "реклам", "букв", "щит", "короб", "растяжк"], "t": "вывески и баннеры", "a": "Монтаж и демонтаж вывесок, световых коробов, баннеров и растяжек. На магазинах — обычно 16 м, на высоте 3–8 этажа — 25 м, крупные вывески на высоких зданиях — 28–55 м. В сильный ветер большой баннер работает как парус — монтаж могут перенести."}, {"k": ["фасад", "покрас", "утепл", "шов", "швы", "окн", "мойк", "витрин", "балкон", "козыр"], "t": "фасад и окна", "a": "Ремонт и покраска фасада, герметизация швов, мойка окон и витрин, работы на козырьках и балконах. Пятиэтажки — 25 м с запасом на вылет, девятиэтажки — 28 м, новостройки до 18–19 этажей — 52–55 м."}, {"k": ["снег", "налед", "сосульк", "крыш", "кровл", "водосток"], "t": "кровля и снег", "a": "Снимаем снег и наледь с края кровли, сосульки, чистим и ремонтируем водостоки. Частный дом — 16 м, пятиэтажка — 25 м, девятиэтажка — 28 м, выше — 35–55 м. Напишите адрес и этажность."}, {"k": ["фонар", "освещ", "прожектор", "гирлянд", "подсвет", "ламп", "кабел", "опор", "столб", "электр"], "t": "освещение", "a": "Замена ламп и светильников, фонари и прожекторы, кабель по фасаду и опорам, гирлянды и подсветка. Для фонарей и опор обычно хватает 16 м."}, {"k": ["камер", "видеонаблюд", "кондиционер", "антенн"], "t": "камеры и кондиционеры", "a": "Установка и обслуживание камер видеонаблюдения, монтаж наружных блоков кондиционеров. До 5–6 этажа — 16 м, выше — 25–55 м по этажу."}, {"k": ["ветер", "ветр", "дожд", "гроз", "мороз", "гололед", "погод"], "t": "погода", "a": "Решает оператор на месте: при сильном ветре и грозе поднимать люльку опасно — работу перенесём на удобное время."}, {"k": ["юрлиц", "безнал", "ндс", "договор", "счет", "счёт", "тоо", "организац", "оси", "кск"], "t": "организации", "a": "Работаем и с организациями: ОСИ и управляющими компаниями, магазинами, предприятиями и стройками. Напишите в WhatsApp, что нужно, — подскажем по документам и оплате."}, {"k": ["подготов", "место для", "провод", "опоры", "парковк"], "t": "подготовка", "a": "Нужно ровное место у объекта, чтобы поставить машину на опоры. По возможности освободите место от припаркованных машин. Если рядом провода — скажите заранее, подберём, как встать."}], "greet": "Здравствуйте! Подскажу, какая автовышка нужна. Напишите работу и этаж — например, «вывеска, 3 этаж» или «дерево, 20 метров». Или выберите:", "chips": ["Какая высота нужна?", "Сколько стоит?", "Дерево", "Вывеска / баннер", "Фасад и окна", "Снег с крыши"], "fallback": "Понял. Напишите, что нужно сделать, этаж или высоту и адрес — подберу вышку. Или отправьте вопрос сразу в WhatsApp — ответим.", "wa_btn": "📲 Отправить в WhatsApp", "wa_hello": "Здравствуйте! Пишу с сайта avtovyshki-astana.kz.", "fleet": [{"h": 16, "floors": "примерно до 5–6-го этажа", "url": "/avtovyshka-16-metrov", "price": "от 10 000 ₸"}, {"h": 25, "floors": "примерно до 8–9-го этажа", "url": "/avtovyshka-25-metrov", "price": "от 12 000 ₸"}, {"h": 28, "floors": "примерно до 9–10-го этажа", "url": "/avtovyshka-28-metrov", "price": "от 12 000 ₸"}, {"h": 35, "floors": "примерно до 11–12-го этажа", "url": "/avtovyshka-35-metrov", "price": "от 13 000 ₸"}, {"h": 40, "floors": "примерно до 13–14-го этажа", "url": "/avtovyshka-40-metrov", "price": "от 15 000 ₸"}, {"h": 45, "floors": "примерно до 14–15-го этажа", "url": "/avtovyshka-45-metrov", "price": "от 15 000 ₸"}, {"h": 52, "floors": "примерно до 17–18-го этажа", "url": "/avtovyshka-52-metra", "price": "от 16 000 ₸"}, {"h": 55, "floors": "примерно до 18–19-го этажа", "url": "/avtovyshka-55-metrov", "price": "от 17 000 ₸"}], "margin": 2, "over": "Нужно выше 55 метров — напишите адрес и высоту, подскажем, какая техника подойдёт.", "price": "Цена «от» — итог зависит от адреса, времени и сложности, назовём до выезда. Минимальный заказ — от 1 часа плюс подача.", "f": {"floor_h": 3, "base": 1, "reach": 1.7, "margin": 1.1}, "roof": 2.5};

  var openers=document.querySelectorAll('.pbot-open'), panel=document.getElementById('pbotPanel'),
      log=document.getElementById('pbotLog'), inp=document.getElementById('pbotInput'),
      sendBtn=document.getElementById('pbotSend'), mic=document.getElementById('pbotMic'),
      closeBtn=document.getElementById('pbotClose');
  if(!openers.length||!panel) return;
  var WA=(window.__SITE_WA||"77028580636"), started=false;
  function norm(s){return (s||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();}
  function match(t){var n=norm(t),best=null,bs=0;for(var i=0;i<C.kb.length;i++){var sc=0,ks=C.kb[i].k;for(var j=0;j<ks.length;j++){if(n.indexOf(ks[j])>=0)sc++;}if(sc>bs){bs=sc;best=C.kb[i];}}return bs>0?best:null;}
  function el(cls,txt){var d=document.createElement('div');d.className=cls;if(txt!=null)d.textContent=txt;return d;}
  function toBottom(){log.scrollTop=log.scrollHeight;}
  function addUser(t){log.appendChild(el('pbot-msg pbot-u',t));toBottom();}
  function addBot(t){log.appendChild(el('pbot-msg pbot-b',t));toBottom();}
  function waBtn(userText,title){
    var msg=C.wa_hello+'\n'+userText+(title?'\n('+title+')':'');
    var a=document.createElement('a');a.className='pbot-wa';a.href='https://wa.me/'+WA+'?text='+encodeURIComponent(msg);
    a.target='_blank';a.rel='noopener';a.textContent=C.wa_btn;log.appendChild(a);toBottom();
  }
  function linkBtn(txt,href){var a=document.createElement('a');a.className='pbot-lnk';a.href=href;a.textContent=txt;log.appendChild(a);toBottom();}
  /* этаж или метры в тексте («7 этаж», «на 20 метров», «высота 15 м») → подбор высоты из автопарка */
  function heightReply(t){
    var n=norm(t), m=n.match(/(\d{1,2})\s*(?:-?й|-?ой|-?ий)?\s*эт/), need=null, what='';
    if(m){var f=+m[1], roof=C.roof&&/крыш|кровл|снег|сосул|водосток|парапет/.test(n);
      need=C.f?Math.max(0,f*C.f.floor_h+C.f.base+(roof?C.roof:0)-C.f.reach):f*3-C.margin; what=f+' этаж'+(roof?', кровля':'');}
    else{m=n.match(/(\d{1,2})\s*(?:м\b|метр)/); if(m){need=+m[1]; what=m[1]+' м';}}
    if(need===null) return false;
    var pick=null; for(var i=0;i<C.fleet.length;i++){if(C.fleet[i].h>=need){pick=C.fleet[i];break;}}
    if(pick){addBot('Для «'+what+'» подойдёт автовышка '+pick.h+' м — '+pick.floors+'.'+(pick.price?(' Цена — '+pick.price+'/час.'):'')+'\nЕсли машину не поставить у самой стены (газон, забор, козырёк) — берите на ступень выше: часть высоты уйдёт на вылет стрелы.'+(C.price?('\n\n'+C.price):''));linkBtn('🏗 Автовышка '+pick.h+' м — подробнее',pick.url);}
    else addBot(C.over);
    waBtn(t,pick?('автовышка '+pick.h+' м'):null); return true;
  }
  function chips(items){var wrap=el('pbot-chips');items.forEach(function(it){var b=document.createElement('button');b.type='button';b.className='pbot-chip';b.textContent=it;b.addEventListener('click',function(){userSay(it);});wrap.appendChild(b);});log.appendChild(wrap);toBottom();}
  function respond(t){
    if(heightReply(t)) return;
    var m=match(t);
    if(m){addBot(m.a);waBtn(t,m.t);}
    else{addBot(C.fallback);waBtn(t,null);}
  }
  function userSay(t){t=(t||'').trim();if(!t)return;addUser(t);inp.value='';setTimeout(function(){respond(t);},260);}
  function greet(){addBot(C.greet);chips(C.chips);}
  function openP(opener){panel.classList.add('open');if(!started){started=true;greet();}setTimeout(function(){try{inp.focus();}catch(e){}},80);}
  function closeP(){panel.classList.remove('open');}
  for(var oi=0;oi<openers.length;oi++)openers[oi].addEventListener('click',function(ev){openP(ev.currentTarget);});
  closeBtn.addEventListener('click',closeP);
  sendBtn.addEventListener('click',function(){userSay(inp.value);});
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();userSay(inp.value);}});
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){mic.hidden=false;var rec=new SR();rec.lang='ru-RU';rec.interimResults=false;rec.maxAlternatives=1;var on=false;
    mic.addEventListener('click',function(){if(on){rec.stop();return;}try{rec.start();}catch(e){}});
    rec.onstart=function(){on=true;mic.classList.add('rec');};rec.onend=function(){on=false;mic.classList.remove('rec');};
    rec.onerror=function(){on=false;mic.classList.remove('rec');};rec.onresult=function(e){userSay(e.results[0][0].transcript);};}

})();
