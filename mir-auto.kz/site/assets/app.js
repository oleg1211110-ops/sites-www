/* mir-auto.kz — лёгкие интерактивы сайта услуг: симптомы, калькулятор, помощник, формы → WhatsApp (движок site_new + site_shop). */
(function(){
'use strict';
var WA=(window.__SITE_WA||"77011311163"), TEL=(window.__SITE_TEL||"+77011311163");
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

/* Мастерская (tools/shop_widgets.py): симптом → узлы и ответ; карта услуг; вариатор; адаптация; калькулятор масла. */
(function(){
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function mark(f,nodes){[].forEach.call(f.querySelectorAll('[data-n]'),function(e){e.classList.toggle('on',nodes.indexOf(e.getAttribute('data-n'))>=0);});}
function ans(s,D){var sl=s.self_link?'<br><a href="'+esc(s.self_link[0])+'" target="_blank" rel="noopener">'+esc(s.self_link[1])+' →</a>':'';
 var ln=(s.l&&s.l[0]!==D.here)?'<a class="btn '+(D.wa?'ghost':'primary')+'" href="'+esc(s.l[0])+'">'+esc(s.l[1])+' →</a>':'';
 var t=D.wa_sym.replace('{t}',s.t);
 return '<p class="gx-h">'+(s.icon||'')+' '+esc(s.t)+'</p><p>'+esc(s.c)+'</p><p class="gx-self"><b>🔍 Что проверить самому.</b> '+esc(s.self)+sl+'</p>'+
  '<p class="gx-do"><b>🛠 Что сделаем.</b> '+esc(s.a)+'</p><div class="cta cta-eq gx-cta">'+ln+(D.wa?'<a class="btn wa" href="https://wa.me/'+D.wa+'?text='+encodeURIComponent(t)+'" target="_blank" rel="noopener">💬 Написать мастеру</a>':'')+'</div>';}
[].forEach.call(document.querySelectorAll('.gx-sym[data-gx]'),function(f){var D;try{D=JSON.parse(f.getAttribute('data-gx'));}catch(e){return;}
 var a=f.querySelector('.gx-ans'),cs=f.querySelectorAll('.scn-chips .chip');
 [].forEach.call(cs,function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-k'),s=D.sy.filter(function(x){return x.k===k;})[0];if(!s)return;
  [].forEach.call(cs,function(x){x.classList.toggle('on',x===b);});mark(f,s.nodes);a.innerHTML=ans(s,D);});});});
[].forEach.call(document.querySelectorAll('.gx-map'),function(f){var cs=f.querySelectorAll('.scn-chips .chip'),t=f.querySelector('.scn-t');
 [].forEach.call(cs,function(b){b.addEventListener('click',function(e){var h=b.getAttribute('href');if(h&&h.charAt(0)!=='#'&&b.classList.contains('on'))return;e.preventDefault();
  [].forEach.call(cs,function(x){x.classList.toggle('on',x===b);});mark(f,b.getAttribute('data-nodes').split(' '));t.textContent=b.getAttribute('data-cap');});});});
/* вариатор: шкивы плавно меняют радиусы (передаточное число), ремень — внешние касательные (формула = cvt_belt в Python) */
[].forEach.call(document.querySelectorAll('.cv-svg'),function(svg){var p=svg.querySelector('.cv-belt');if(!p||rm)return;
 var X1=98,X2=262,Y=92,SUM=60,t0=null;
 function belt(r1,r2){var d=X2-X1,f=Math.asin((r1-r2)/d),s=Math.sin(f),c=Math.cos(f);
  return 'M'+(X1+r1*s).toFixed(1)+' '+(Y-r1*c).toFixed(1)+' L'+(X2+r2*s).toFixed(1)+' '+(Y-r2*c).toFixed(1)+' A'+r2.toFixed(1)+' '+r2.toFixed(1)+' 0 '+(r2>r1?1:0)+' 1 '+(X2+r2*s).toFixed(1)+' '+(Y+r2*c).toFixed(1)+
   ' L'+(X1+r1*s).toFixed(1)+' '+(Y+r1*c).toFixed(1)+' A'+r1.toFixed(1)+' '+r1.toFixed(1)+' 0 '+(r1>r2?1:0)+' 1 '+(X1+r1*s).toFixed(1)+' '+(Y-r1*c).toFixed(1)+' Z';}
 function step(ts){if(!t0)t0=ts;var k=(1-Math.cos((ts-t0)/1000*Math.PI/3))/2,r1=18+22*k;p.setAttribute('d',belt(r1,SUM-r1));requestAnimationFrame(step);}
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(en){if(en[0].isIntersecting){io.disconnect();requestAnimationFrame(step);}});io.observe(svg);}else requestAnimationFrame(step);});
/* адаптация: «до / после» */
[].forEach.call(document.querySelectorAll('.ad'),function(f){var D;try{D=JSON.parse(f.getAttribute('data-txt'));}catch(e){D=null;}
 var cs=f.querySelectorAll('.scn-chips .chip'),cap=f.querySelector('.ad-cap'),sub=f.querySelector('.ad-sub');
 [].forEach.call(cs,function(b){b.addEventListener('click',function(){var m=b.getAttribute('data-m');f.setAttribute('data-ad',m);
  [].forEach.call(cs,function(x){x.classList.toggle('on',x===b);});if(D){cap.textContent=D[m][0];sub.textContent=D[m][1];}
  var l=f.querySelector('.ad-'+m);if(l&&!rm){l.style.animation='none';l.getBoundingClientRect();l.style.animation='';}});});});
/* калькулятор масла (формула = oil_result в Python) */
function col(fr){var S=[[0,[200,40,40]],[.6,[150,60,25]],[1,[95,45,20]],[1.3,[40,26,16]]];
 for(var i=0;i<S.length-1;i++){if(fr<=S[i+1][0]){var t=(fr-S[i][0])/(S[i+1][0]-S[i][0]),a=S[i][1],b=S[i+1][1];return 'rgb('+Math.round(a[0]+(b[0]-a[0])*t)+','+Math.round(a[1]+(b[1]-a[1])*t)+','+Math.round(a[2]+(b[2]-a[2])*t)+')';}}return 'rgb(40,26,16)';}
[].forEach.call(document.querySelectorAll('.oc[data-oil]'),function(box){var c;try{c=JSON.parse(box.getAttribute('data-oil'));}catch(e){return;}
 var rng=box.querySelector('.oc-km'),kv=box.querySelector('.oc-kv'),o=box.querySelector('.calc-out'),oil=box.querySelector('.oc-drop'),ptr=box.querySelector('.oc-ptr');
 var v={km:+rng.value,m:c.mode_default||0,s:0};
 function wa(t){return 'https://wa.me/'+c.wa_phone+'?text='+encodeURIComponent(t);}
 function upd(){var m=c.modes[v.m],s=c.sym[v.s],left=m.km-v.km,fr=Math.min(1.3,v.km/m.km),cl=col(fr);kv.textContent=v.km;
  oil.style.fill=cl;ptr.setAttribute('transform','translate('+(84+222*fr/1.3).toFixed(1)+',0)');
  if(s.diag){o.innerHTML='<p class="calc-main">'+esc(c.diag_head)+'</p><p class="calc-alt">'+esc(c.diag_text)+'</p><a class="btn wa calc-wa" href="'+esc(wa(c.wa_diag.replace('{km}',v.km).replace('{mode}',m.name.toLowerCase()).replace('{sym}',s.name.toLowerCase())))+'" target="_blank" rel="noopener">Записаться на диагностику</a>';return;}
  var h=left<=0?'Пора менять масло: пробег '+v.km+' тыс. км — больше интервала ≈ '+m.km+' тыс.':(left<=10?'Скоро менять: осталось ≈ '+left+' тыс. км (интервал ≈ '+m.km+' тыс.). Можно записаться заранее.':'Масло ещё в норме: до замены ≈ '+left+' тыс. км (интервал ≈ '+m.km+' тыс.). Следите за уровнем и цветом.');
  o.innerHTML='<p class="calc-main">'+esc(h)+'</p><p class="calc-alt">'+esc(c.price_line)+'</p><a class="btn wa calc-wa" href="'+esc(wa(c.wa.replace('{km}',v.km).replace('{mode}',m.name.toLowerCase())))+'" target="_blank" rel="noopener">'+esc(c.wa_btn)+'</a>';}
 rng.addEventListener('input',function(){v.km=+rng.value;upd();});
 function chips(sel,key){[].forEach.call(box.querySelectorAll(sel+' .chip'),function(b){b.addEventListener('click',function(){v[key]=+b.getAttribute('data-i');
  [].forEach.call(box.querySelectorAll(sel+' .chip'),function(x){x.classList.toggle('on',x===b);});upd();});});}
 chips('.oc-mode','m');chips('.oc-sym','s');});
/* «Пора переобуваться?» (season_result в Python — то же правило) */
[].forEach.call(document.querySelectorAll('.sz[data-season]'),function(box){var c;try{c=JSON.parse(box.getAttribute('data-season'));}catch(e){return;}
 var rng=box.querySelector('.sz-t'),tv=box.querySelector('.sz-tv'),o=box.querySelector('.calc-out'),merc=box.querySelector('.sz-merc'),bulb=box.querySelector('.sz-bulb');
 var v={t:+rng.value,on:c.tires_default||0};
 function y(t){return 150-120*(t-c.temp.min)/(c.temp.max-c.temp.min);}
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
 function upd(){var on=c.tires[v.on],cold=v.t<c.limit,st,txt;
  if(on.k==='summer'){st=cold?'due':'ok';txt=cold?c.t_to_winter:c.t_keep_summer;}else{st=cold?'ok':'due';txt=cold?c.t_keep_winter:c.t_to_summer;}
  tv.textContent=(v.t>0?'+':'')+v.t;var yt=y(v.t);merc.setAttribute('y',yt.toFixed(1));merc.setAttribute('height',(160-yt).toFixed(1));
  merc.classList.toggle('cold',cold);bulb.classList.toggle('cold',cold);
  var to=st==='due'?c.tires[1-v.on].to:on.to,h='<p class="calc-main">'+esc(txt)+'</p><p class="calc-alt">'+esc(c.price_line)+'</p>';
  if(st==='due')h+='<a class="btn wa calc-wa" href="https://wa.me/'+c.wa_phone+'?text='+encodeURIComponent(c.wa.replace('{to}',to))+'" target="_blank" rel="noopener">'+esc(c.wa_btn)+'</a>';
  o.innerHTML=h;}
 rng.addEventListener('input',function(){v.t=+rng.value;upd();});
 [].forEach.call(box.querySelectorAll('.sz-on .chip'),function(b){b.addEventListener('click',function(){v.on=+b.getAttribute('data-i');
  [].forEach.call(box.querySelectorAll('.sz-on .chip'),function(x){x.classList.toggle('on',x===b);});upd();});});
});
})();

/* живые картинки страниц (.pic): кнопки «было / стало» — стоп на выбранном состоянии, повторное нажатие — снова само */
(function(){
  [].forEach.call(document.querySelectorAll('.pic[data-ab]'),function(f){
    var g=f.querySelector('.pic-ab'); if(!g) return; g.hidden=false;
    var bs=g.querySelectorAll('button');
    [].forEach.call(bs,function(b){b.addEventListener('click',function(){
      var s=b.getAttribute('data-s'), on=!f.classList.contains('ab-'+s);
      f.classList.remove('ab-a','ab-b');
      [].forEach.call(bs,function(x){x.classList.remove('on');x.setAttribute('aria-pressed','false');});
      if(on){f.classList.add('ab-'+s);b.classList.add('on');b.setAttribute('aria-pressed','true');}
    });});
  });
})();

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
  var WA=(window.__SITE_WA||"77011311163"), D=null, wait=null, started=false, shown={}, X={what:'',after:'',it:null,ask:false};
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

  /* опасное — раньше всего остального (tools/pomoshnik_opasno.py) */
  var OPD={"r": [["lock", ["(?:ребен|дет[ие](?:[^а-я]|$)|детей|малыш|младен|собак|кошк|животн|бабушк)[а-я]*.*(?:закры|запер|захлопн|заблокир)|(?:закры|запер|захлопн|заблокир)[а-я]*.*(?:ребен|дет[ие](?:[^а-я]|$)|детей|малыш|младен|собак|кошк|животн|бабушк)"], ["замок от детей|детск[а-я]* (?:замок|кресл|блокир)|кресл"]], ["co", ["(?:выхлоп|угарн|отработан)[а-я]*.*(?:салон|кабин|внутр|в машине)|(?:салон|кабин)[а-я]*.*(?:выхлоп|угарн)|угарн[а-я]* газ"], []], ["gaz", ["(?:запах|запахл|пахн[а-я]*|пахл[а-я]*|вон[яи][а-я]*|утечк[а-я]*|травит|шипит)\\s(?:[^\\s]+\\s){0,3}газ(?:ом|а)?(?![а-я])|газ(?:ом)?\\s(?:[^\\s]+\\s){0,2}(?:пахн|воня|травит|шипит|несет)|(?:несет|тянет)\\s(?:[^\\s]+\\s){0,1}газом(?![а-я])"], ["выхлоп|угарн|канализ|фреон|кондиц"]], ["benz", ["(?:запах|пахн[а-я]*|пахл[а-я]*|вон[яи][а-я]*|несет|утечк[а-я]*|теч[а-я]*|капает|льется|подтек[а-я]*)\\s(?:[^\\s]+\\s){0,3}бензин(?:ом|а|а?)?(?![а-я])|бензин(?:ом)?\\s(?:[^\\s]+\\s){0,2}(?:пахн|воня|теч|капает|льется|несет)"], []], ["fire", ["(?:машина|авто|автомобиль|мотор|двигатель|под капотом)\\s(?:горит|загорел[а-я]*|полыха[а-я]*)(?:\\s*[!.]*$|\\s(?:огнем|что делать|помогите|срочно))|(?:горит|загорел[а-я]*|полыхает)\\s(?:моя\\s)?(?:машина|авто|автомобиль|двигатель|мотор)(?![а-я])|пожар|пламя|горим(?![а-я])"], ["чек|check|ламп|значок|индикат|ошибк|подсвет|фар[аыу]|airbag|аирбаг|подушк|abs|абс|масл|сцеплен|колодк|тормоз|коробк|акпп|вариатор|свеч|экран|диод|резин|автономк|вебасто|кондиц|печк|после пожара|пожарн|от пожара|сигнализац"]], ["gar", ["дым[а-я]*\\s(?:[^\\s]+\\s){0,2}(?:капот|проводк|панел|торпед|щитк|приборк|магнитол)", "(?:капот|проводк|панел|торпед|магнитол)[а-я]*\\s(?:[^\\s]+\\s){0,2}(?:дым|задымил|искрит|плав)", "(?:запах|пахн[а-я]*|пахл[а-я]*|вон[яи][а-я]*|несет)\\s(?:[^\\s]+\\s){0,3}(?:проводк|провод|пластик|изоляц|гарь?ю|гари(?![а-я]))", "(?:горит|загорел[а-я]*|дымит|дымится|плавится|искрит|коротит)\\s(?:[^\\s]+\\s){0,1}проводк", "искрит"], ["чек|check|ламп|значок|индикат|ошибк|подсвет|фар[аыу]|airbag|аирбаг|подушк|abs|абс|масл|сцеплен|колодк|тормоз|коробк|акпп|вариатор|свеч|экран|диод|резин|автономк|вебасто|кондиц|печк|после пожара|пожарн|от пожара|сигнализац"]], ["steer", ["рул[ья][а-я]*\\s(?:[^\\s]+\\s){0,3}(?:заклин|заблокир|не крутит|не поворач|не слуша|тяжел)[а-я]*.*(?:на ходу|в движении|во время движ|ехал|едем|еду(?![а-я]))", "(?:на ходу|в движении|во время движ)[а-я]*.*рул[ья][а-я]*.*(?:заклин|заблокир|не крутит|не поворач|не слуша|тяжел)"], ["закрыл|угнал"]], ["brake", ["(?:отказал[а-я]*|пропал[а-я]*|исчез[а-я]*|нету?|не работа[а-я]*|не держ[а-я]*|не тормозит|провалил[а-я]*|проваливается)\\s(?:[^\\s]+\\s){0,2}(?:тормоз(?:а|ов)?(?![а-я])|педаль тормоза)|тормоз(?:а|ов)?(?![а-я])\\s(?:[^\\s]+\\s){0,2}(?:отказал|пропал|исчез|не работают|провал|не держ|нет(?![а-я])|мягк)|машина не тормозит"], ["ручн|стояноч|стоп.?сигнал|горн|моторн|прицеп|скрип|свист|абс|abs|ламп|пневмо"]]], "t": {"lock": "🛑 Внутри ребёнок или животное — не ждите: сразу звоните 112.\n\n• Пока едут, подёргайте все двери и багажник: часто закрыто не всё.\n• Есть запасной ключ, сигнализация или приложение машины на телефоне — откройте оттуда.", "co": "🛑 Выхлоп в салоне — выходите на воздух.\n\nЗаглушите мотор и сразу выйдите на воздух: в выхлопе угарный газ, им можно отравиться насмерть. Ехать так нельзя.\n\n• Болит голова, тошнит, тянет в сон — звоните 103 или 112 и не оставайтесь один.\n• В закрытом гараже мотор не заводите даже на минуту.\n• Причину ищут на улице: прогар выпуска, прокладка у коллектора, дырка в полу, не закрыт багажник, течь автономной печки.\n• Доехать до мастера можно, только если запаха в салоне нет. Пахнет — эвакуатор.", "gaz": "🛑 Пахнет газом — не заводите.\n\nЗаглушите мотор и не заводите ни на газу, ни на бензине: газ вспыхивает от любой искры.\n\n• Перекройте вентиль на баллоне, если до него легко добраться.\n• Откройте двери и багажник, отойдите. Не курите, свет и зажигание не трогайте.\n• Шипит и не перекрывается — звоните 112 или 104.\n• Утечку ищет и устраняет мастер по ГБО. До этого не заводить.", "benz": "🛑 Пахнет бензином или течёт топливо — не заводите.\n\nЗаглушите мотор и не заводите: топливо вспыхивает от искры. Ехать нельзя, пока не нашли, откуда пахнет.\n\n• Откройте двери и дайте проветриться. Не курите, свет и зажигание не трогайте, машину в закрытом гараже не оставляйте.\n• С фонариком, без огня, посмотрите под машину и под капот: капли, лужа, мокрые трубки и форсунки.\n• Есть мокрые следы или пахнет сильно — не заводите, вызывайте мастера или эвакуатор. На дизеле мокрую трубку рукой не трогайте: струя под давлением пробивает кожу.\n• Всё сухо, а пахнет слабо сразу после заправки — закрутите крышку бака до щелчков и проветрите. Запах ушёл — ехать можно.\n• Сухо, но запах возвращается — не откладывайте: мастер ищет утечку паров, на бензиновой машине это система EVAP.\n\n❗ Дым или пламя — выйдите, выведите людей, отойдите и звоните 112 или 101.", "fire": "🛑 Машина горит — выходите.\n\nВыйдите сами, выведите людей, отойдите подальше и звоните 112 или 101.\n\n• Успеваете — заглушите мотор и выключите зажигание.\n• Капот не открывайте: от воздуха пламя вспыхнет сильнее.\n• Огнетушитель — только если пламя маленькое и можно стоять в стороне.\n• За вещами не возвращайтесь. Газовое оборудование, гибрид или электромобиль — скажите об этом диспетчеру.\n• Потушили — не заводите и аккумулятор не подключайте, пока мастер не найдёт причину.", "gar": "🛑 Запах гари, дым или искра — не заводите.\n\nВыключите зажигание. Огонь или густой дым — капот не открывайте, выйдите, отойдите и звоните 101 или 112.\n\n• Дыма и огня нет — снимите минусовую клемму аккумулятора, но только если до неё легко и безопасно добраться.\n• Найдите, где пахнет: провода у аккумулятора, стартера, генератора, блок предохранителей. Оплавленный или горячий провод — то самое место.\n• Из-под капота белый пар и стрелка температуры в красном — перегрев: дайте мотору остыть, крышку бачка на горячем не открывайте.\n• Пока причину не нашли, не заводите и аккумулятор обратно не подключайте.", "steer": "🛑 Руль заклинил или стал тяжёлым на ходу.\n\nБросьте газ, включите аварийку, плавно тормозите и съезжайте к обочине. Ключ из зажигания не вынимайте. Дальше ехать нельзя.\n\n• Руль тяжёлый, но поворачивается — пропал усилитель: крутите сильнее, двумя руками.\n• Остановились — посмотрите ремень усилителя, уровень жидкости ГУР, лампу EPS и напряжение аккумулятора.\n• Машина стоит, ключ вынут — это штатная блокировка руля: покачивайте руль и одновременно поворачивайте ключ.\n• Руль не поворачивается совсем — не дёргайте: рейка, вал или блокировка. Своим ходом ехать нельзя: эвакуатор или мастер на выезд.", "brake": "🛑 Тормоза не держат или горит красная лампа тормозов.\n\nЕхать нельзя. Уже едете — бросьте газ, включите аварийку, часто нажимайте на педаль, переходите на низкие передачи и плавно тяните ручник.\n\n• Остановились — под колёса упоры, ручник. Своим ходом ехать нельзя: эвакуатор или мастер на выезд.\n• Горит только лампа, а педаль твёрдая — проверьте, отпущен ли ручник.\n• Посмотрите бачок тормозной жидкости: ниже MIN — течь или изношены колодки. Осмотрите колёса изнутри и под машиной: мокрые следы.\n• Долить жидкость и поехать — не выход: пока не нашли течь, педаль снова провалится."}, "k": {"lock": "/vskrytie-avto-astana", "gaz": "/gbo-astana", "benz": "/evakuator-astana", "brake": "/evakuator-astana", "gar": "/avtoelektrik-astana", "co": "/remont-glushitelya-i-katalizatora-astana"}};
  function opasnoTema(t){var n=norm(t),i,has=function(a){return a.some(function(s){return new RegExp(s).test(n);});};
    if(OPD)for(i=0;i<OPD.r.length;i++)if(has(OPD.r[i][1])&&!has(OPD.r[i][2]))return OPD.r[i][0];return '';}
  function opasno(t){var k=opasnoTema(t);if(!k)return false;var u=OPD.k[k],e=null,i,L=((D.ceny||{}).p||[]);
    if(u){for(i=0;i<L.length&&!e;i++)if(L[i].u===u&&L[i].m)e={m:L[i].m,n:L[i].n};
      for(i=0;i<D.items.length&&!e;i++){var q=D.items[i],l=q.svc||q.l||[];if(q.m&&l[0]===u)e={m:q.m,n:l[1]};}}
    X={what:t,after:'',it:e?{type:'faq',title:'',m:e.m}:null,ask:false};
    addBot(OPD.t[k]+(e?'\n\n'+mLine(e):''));if(e){linkBtn('→ '+e.n,u);waBtn();}return true;}
  function opasnoMyagko(t){var L=D.op||[],i,n=norm(t);if(X.ask||!L.length||/сколько|стоит|стоимост|цен[аыу]|поч[её]м|прайс/.test(n)||match(t))return false;
    for(i=0;i<L.length;i++)if(new RegExp(L[i][0]).test(n)){X={what:t,after:'',it:null,ask:false};addBot(L[i][1]);waBtn();return true;}return false;}
  var respond0=respond;respond=function(t){if(!opasno(t)&&!opasnoMyagko(t))respond0(t);};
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
