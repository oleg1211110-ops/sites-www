/* oneservice.kz — лёгкие интерактивы сайта услуг: симптомы, калькулятор, помощник, формы → WhatsApp (движок site_new + site_shop). */
(function(){
'use strict';
var WA=(window.__SITE_WA||"77011211110"), TEL=(window.__SITE_TEL||"+77011211110");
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

/* ── помощник (база — project.json → niche.assistant, симптомы — niche.symptoms) ── */
(function(){
var C={"kb": [{"k": ["помощник", "чат-бот", "чат бот", "чатбот", "онлайн-консультант", "нужен бот", "бота на сайт", "бот на сайт", "бот для сайта"], "t": "помощник на сайт", "a": "Делаем помощника на сайт: отвечает на частые вопросы готовыми ответами, называет цену «от» и передаёт заявку вам в WhatsApp. Это не ИИ, поэтому лишнего не придумает. Цена от 60 000 ₸, точную назовём после короткого разговора.", "l": ["/pomoshnik-na-sayt", "Помощник на сайт"]}, {"k": ["карточк", "2гис", "2gis", "гис", "на карт", "гугл карт", "google карт", "отзыв", "мой бизнес"], "t": "карточка на картах", "a": "Приводим в порядок карточку в Google и 2ГИС: категория, услуги, часы, фото, ссылка для отзывов. Помогаем подтвердить её и вернуть с чужой почты. Карточка остаётся вашей, отзывы не покупаем. Напишите название фирмы и город — посмотрим, что в ней мешает.", "l": ["/kartochka-google-2gis", "Карточка Google и 2ГИС"]}, {"k": ["продвиж", "раскрут", "seo", "сео", "поиск", "позици", "не находят", "индекс"], "t": "продвижение", "a": "Делаем так, чтобы сайт чаще находили в Google без платы за клик: страница под каждую услугу, исправление ошибок, отчёт раз в месяц. Первое место не обещаем. Пришлите адрес сайта — посмотрим и честно скажем, с чего начинать.", "l": ["/prodvizhenie-saytov", "Продвижение в Google"]}, {"k": ["аренд", "сдаёте", "сдаёт", "в аренду", "готовый сайт", "готовые сайты"], "t": "аренда сайтов", "a": "Сдаём в аренду готовые сайты и страницы, которые уже есть в Google: ставим ваш номер и имя, заявки идут вам напрямую, сайт держим в рабочем состоянии. Первые 45 дней бесплатно, потом помесячно, от 30 000 ₸ в месяц. В каталоге — Алматы и Астана; у сданных позиций можно предложить свою цену.", "l": ["/arenda-saytov", "Аренда сайтов"]}, {"k": ["реклам", "google ads", "директ", "кампан", "конверси", "лид", "аудит", "клик"], "t": "реклама", "a": "Ведём Google-рекламу на заявки и продажи, а не на клики: настраиваем отслеживание настоящих заявок, ведём бюджет на ценность конверсий, чистим минус-слова, отчёт раз в месяц по-человечески. Можем сделать бесплатный аудит текущей рекламы — напишите в WhatsApp.", "l": ["/google-reklama", "Google Реклама"]}, {"k": ["приложени", "android", "ios", "апп", "мобильн", "play", "app store"], "t": "приложения", "a": "Делаем приложения для Android и iOS на проверенном ядре (на нём уже работают АвтоЭлектрик PRO и ПДД PRO) — быстрее и дешевле, чем с нуля. Результат — приложение в сторах под вашим брендом. Расскажите про бизнес — предложим план.", "l": ["/prilozheniya", "Приложения"]}, {"k": ["сайт", "переезд", "tilda", "тильд", "лендинг"], "t": "сайты", "a": "Делаем сайты на своей платформе с SEO-каркасом (заголовки, карта сайта, микроразметка, несколько языков), переносим со сторонних конструкторов без потери контента, проверяем на телефоне. Результат — сайт, который находят и с которого идут заявки.", "l": ["/sayty", "Сайты"]}, {"k": ["сопровожд", "поддержк", "ведени", "доработк", "обслуж"], "t": "сопровождение", "a": "После запуска ведём проект: поддержка, доработки, ведение рекламы по мере роста. Работаем, пока вам это выгодно.", "l": ["/soprovozhdenie", "Сопровождение"]}, {"k": ["цен", "стоим", "сколько стоит", "прайс", "тариф", "бюджет"], "t": "цена", "a": "Показываем порядок сумм честно — на странице «Цены», точную цену называем после короткого разговора под задачу. Напишите, что нужно, и назовём.", "l": ["/tseny", "Цены"]}, {"k": ["кейс", "портфолио", "примеры", "что делали", "опыт"], "t": "кейсы", "a": "Наши живые продукты: АвтоЭлектрик PRO (Google Play + App Store), ПДД PRO на трёх языках, сайты с SEO (пример — АвтоЭлектрик PRO: сайт услуг — 486 страниц, справочник на трёх языках, для поиска в нём открыто 783 страницы), приложение для ведения Google-рекламы. Не обещания — скачайте и проверьте.", "l": ["/portfolio", "Портфолио"]}, {"k": ["где", "казахстан", "город", "оплат", "kaspi", "каспи", "связь", "контакт"], "t": "контакты", "a": "Работаем по Казахстану, смотрим на весь мир. Связь — WhatsApp +7 701 121 11 10, оплата в том числе Kaspi. Напишите — ответим, зададим пару вопросов, предложим план и цену.", "l": ["/kontakty", "Контакты"]}], "greet": "Здравствуйте! Подскажу по услугам OneService. Напишите, что нужно — например, «нужен сайт», «реклама не даёт заявок» или «хочу приложение». Или выберите:", "chips": ["Google Реклама", "Приложение", "Сайт", "Сопровождение", "Продвижение в Google", "Карточка на картах", "Помощник на сайт", "Сколько стоит?", "Бесплатный аудит рекламы"], "fallback": "Понял. Напишите пару слов про бизнес и что нужно (сайт / приложение / реклама) — предложим план и цену. Или отправьте заявку сразу в WhatsApp.", "wa_btn": "📲 Написать в WhatsApp", "wa_hello": "Здравствуйте! Пишу с сайта OneService.", "codes": "", "code_txt": "", "app": {"da": "((^|[^а-я])не\\s*завод|не\\s*завел|не\\s*завест|заводит?ся|заглох|глохнет|стартер|генератор|(^|[^а-я])акб(?![а-я])|аккумулятор|двигател|(^|[^а-я])мотор(?!и[кн])|(^|[^а-я])чек(?![а-я])(?=.*(гор|мига|двиг|потух|гас|энжин))|(гор|мига)[а-я]*\\s+([а-я]+\\s+)?чек(?![а-я])|check\\s*engine|акпп|мкпп|вариатор|коробк[аиу]\\s*(передач|пина|дерг|толка|не\\s)|сцеплени|тормоз(а|ов|н)|подвеск|поворотник|предохранител|иммобил|антифриз|(^|[^а-я])троит|форсунк|турбин|катализатор|сажев|(^|[^а-я])(гур|эбу|абс)(?![а-я])|(^|[^a-z])(abs|srs|obd|ecu)(?![a-z])|airbag|elm\\s*327|(свеч|катушк)[а-я]*\\s*(зажиг|накал)|(^|[^а-я])фар[аыу](?![а-я])|автоэлектрик|прикурить|диагностик[а-я]*\\s*(авто|машин)|от\\s*ал(ма|дыр)|қозғалтқыш|козгалткыш|(^|[^a-z])(engine|battery|starter|alternator)(?![a-z])|(wo?n.?t|does.?n.?t)\\s*start)", "ne": "(стирал|посудомо|бойлер|кот[её]?л|насос|септик|канализ|(^|[^а-я])труб|унитаз|раковин|ванн[аеуы]|душ(?![а-я])|стояк|засор|санузл|телефон|ноутбук|вышк|люльк|(^|[^а-я])стрел[аыуе](?![а-я])|этаж|кровл|крыш(?!к)|водител|шоф[её]р|таксист|такси|поездк|ед(у|ем|ет|ете)(?![а-я])|ехать|ехал|вез(ет|ете|ите|ти|ут)(?![а-я])|пассажир|посылк|багаж|рейс|поезд(?![а-я]*к)|самолет|аэропорт|вокзал|сайт|приложени|страниц|домен|хостинг|реклам|(^|[^а-я])бот(?![а-я])|дыма|пожар|движени)|(разработ|продвиж|лендинг|оплат|дизайн|программ[аыу](?![а-я]))", "kod": "(^|[^a-z0-9])([pcbu])\\s?-?([0-3][0-9a-f]{3})(?![0-9a-z])", "t": "Это вопрос про машину. Здесь делают сайты и приложения, а с машиной поможет помощник автоэлектрика: подскажет, что проверить самому, и расшифрует код ошибки. Бесплатно.", "kk": "Бұл — көлік туралы сұрақ. Оған автоэлектрик көмекшісі жауап береді: өзіңіз не тексере алатыныңызды айтады және қате кодын түсіндіреді. Тегін.", "b": "🤖 Открыть помощника автоэлектрика", "bkk": "🤖 Автоэлектрик көмекшісін ашу", "u": "https://help.avtoelektrik-pro.kz/", "q": "?utm_source=oneservice.kz&utm_medium=referral&utm_campaign=sites&utm_content=pomoshnik"}, "ceny": {"p": [{"u": "/sayty", "n": "Сайты", "t": "Сайты — от 150 000 ₸ (лендинг под одну услугу)", "q": 1, "z": "точную сумму назовём после короткого разговора под задачу", "x": "", "y": "", "k": [[["сайт"], [], 1]], "v": ["сайт"], "r": [["Лендинг под одну услугу — от 150 000 ₸", [[["ленди", "одн"], ["услуг"]]], 0, 1, ["ленди"]], ["Срок лендинга — от 5 дней", [[["срок", "лендин"], []]], 0, 1, ["срок", "лендин"]], ["Многостраничный сайт — от 300 000 ₸", [[["многос"], ["сайт"]]], 0, 1, ["многос"]], ["Перенос со старого сайта — от 150 000 ₸", [[["перен", "старо"], ["сайт"]]], 0, 1, ["перен"]], ["Второй язык — +30 %", [[["второ", "язык"], []]], 0, 0, []]], "m": {"n": "OneService", "p": "+7 701 121 11 10", "w": "77011211110"}, "c": 1, "o": []}, {"u": "/prilozheniya", "n": "Приложения", "t": "Приложения — от 700 000 ₸ (Android и iOS с публикацией в магазинах)", "q": 1, "z": "точную сумму назовём после короткого разговора под задачу", "x": "", "y": "", "k": [[["прилож"], [], 1]], "v": ["прилож"], "r": [["Android и iOS с публикацией в магазинах — от 700 000 ₸", [[["andro", "публик"], ["ios", "магази"]]], 0, 1, ["andro", "публик"]], ["Только Android — цену назовём после разговора", [[["andro"], []]], 0, 0, ["andro"]], ["План и прототип — входит в цену", [[["план", "протот"], []]], 0, 0, ["протот"]]], "m": {"n": "OneService", "p": "+7 701 121 11 10", "w": "77011211110"}, "c": 1, "o": ["прилож"]}, {"u": "/google-reklama", "n": "Google Реклама", "t": "Google Реклама — от 150 000 ₸ (настройка рекламы)", "q": 1, "z": "точную сумму назовём после короткого разговора под задачу", "x": "", "y": "", "k": [[["googl", "рекла"], [], 1]], "v": ["googl", "рекла"], "r": [["Настройка рекламы — от 150 000 ₸", [[["настро", "рекла"], [], 0, ["настро"]]], 0, 1, ["настро"]], ["Ведение в месяц — от 50 000 ₸", [[["веден", "меся"], [], 0, ["веден"]]], 0, 1, []], ["Ведение процентом от бюджета — цену назовём после разговора", [[["веден", "процен", "бюдже"], [], 0, ["веден"]]], 0, 0, ["процен", "бюдже"]], ["Рекламный бюджет — платится Google напрямую", [[["реклам", "бюдже"], []]], 0, 0, ["реклам", "бюдже"]]], "m": {"n": "OneService", "p": "+7 701 121 11 10", "w": "77011211110"}, "c": 1, "o": ["рекла"]}, {"u": "/soprovozhdenie", "n": "Сопровождение", "t": "Сопровождение — цену назовём после разговора", "q": 0, "z": "точную сумму назовём после короткого разговора под задачу", "x": "", "y": "", "k": [[["сопров"], [], 1]], "v": ["сопров"], "r": [["Правки текста и фото — цену назовём после разговора", [[["правк", "текст", "фот"], []]], 0, 0, ["правк", "текст"]], ["Новые страницы — цену назовём после разговора", [[["страни"], ["новы"]]], 0, 0, []], ["Поддержка в рабочем состоянии — цену назовём после разговора", [[["поддер", "рабоч", "состоя"], []]], 0, 0, []]], "m": {"n": "OneService", "p": "+7 701 121 11 10", "w": "77011211110"}, "c": 0, "o": ["сопров"]}, {"u": "/arenda-saytov", "n": "Аренда сайтов", "t": "Аренда сайтов — от 30 000 ₸ (аренда готового сайта в месяц)", "q": 1, "z": "точную сумму назовём после короткого разговора под задачу", "x": "", "y": "", "k": [[["аренд", "сайто"], [], 1], [["аренд"], ["сайт"]], [["аренд", "готов", "сайто"], []]], "v": ["аренд", "сайто", "готов"], "r": [["Аренда готового сайта в месяц — от 30 000 ₸", [[["аренд", "готово", "меся"], ["сайт"]]], 0, 1, ["готово"]], ["Ваш номер и имя на сайте — входит в цену", [[["ваш", "номе", "им"], ["сайт"]]], 0, 0, ["номе"]], ["Поддержка в рабочем состоянии — входит в цену", [[["поддер", "рабоч", "состоя"], []]], 0, 0, []], ["Первые 45 дней — бесплатно", [[["первы", "45", "дней"], []]], 0, 0, ["первы", "дней"]]], "m": {"n": "OneService", "p": "+7 701 121 11 10", "w": "77011211110"}, "c": 1, "o": ["аренд", "сайто", "готов"]}, {"u": "/prodvizhenie-saytov", "n": "Продвижение в Google", "t": "Продвижение в Google — от 70 000 ₸ (один город, в месяц)", "q": 1, "z": "точную сумму назовём после короткого разговора под задачу", "x": "Реклама и платные размещения сюда не входят.", "y": "", "k": [[["продви", "googl"], [], 1], [["продви"], ["сайт"]]], "v": ["продви", "googl"], "r": [["Разбор сайта с планом работ — от 60 000 ₸", [[["разбо", "плано"], ["сайт", "рабо"]]], 0, 1, ["разбо", "плано"]], ["Один город, в месяц — от 70 000 ₸", [[["один", "=город|=городом|загоро", "меся"], []]], 0, 1, ["один"]], ["Исправление ошибок, один раз — от 90 000 ₸", [[["исправ", "ошибо", "один", "раз"], [], 0, ["исправ"]]], 0, 1, ["исправ", "ошибо", "один"]], ["Несколько городов, в месяц — цену назовём после разговора", [[["нескол", "=город|=городом|загоро", "меся"], []]], 0, 0, ["нескол"]], ["Страница сверх объёма — цену назовём после разговора", [[["страни", "свер", "объем"], []]], 0, 0, ["свер", "объем"]], ["Отчёт и план на месяц — входит в цену", [[["отче", "план", "меся"], []]], 0, 0, ["отче"]]], "m": {"n": "OneService", "p": "+7 701 121 11 10", "w": "77011211110"}, "c": 1, "o": ["продви"]}, {"u": "/kartochka-google-2gis", "n": "Карточка Google и 2ГИС", "t": "Карточка Google и 2ГИС — от 80 000 ₸ (обе карточки сразу)", "q": 1, "z": "точную сумму назовём после короткого разговора под задачу", "x": "Сама карточка у Google и 2ГИС бесплатная, реклама в 2ГИС покупается отдельно.", "y": "", "k": [[["карточ", "googl"], []], [["2гис"], []], [["карточ", "googl", "2гис"], [], 1]], "v": ["карточ", "googl", "2гис"], "r": [["Обе карточки сразу — от 80 000 ₸", [[["об", "карточ", "сраз"], []]], 0, 1, ["сраз"]], ["Только карточка Google — от 50 000 ₸", [[["карточ", "googl"], []]], 0, 1, []], ["Только карточка 2ГИС — от 35 000 ₸", [[["карточ", "2гис"], []]], 0, 1, []], ["Ведение карточек в месяц — от 35 000 ₸", [[["веден", "карточ", "меся"], [], 0, ["веден"]]], 0, 1, []], ["Возврат с чужой почты — цену назовём после разговора", [[["возвр", "чужо", "почт"], []]], 0, 0, ["возвр", "чужо", "почт"]], ["Подсказка, что снять — входит в цену", [[["подска", "чт"], ["сняти|снять"], 0, ["подска"]]], 0, 0, ["подска"]]], "m": {"n": "OneService", "p": "+7 701 121 11 10", "w": "77011211110"}, "c": 1, "o": ["карточ", "2гис"]}, {"u": "/pomoshnik-na-sayt", "n": "Помощник на сайт", "t": "Помощник на сайт — от 60 000 ₸ (помощник на готовых ответах)", "q": 1, "z": "точную сумму назовём после короткого разговора под задачу", "x": "", "y": "", "k": [[["помощн"], ["сайт"], 1]], "v": ["помощн"], "r": [["Помощник на готовых ответах — от 60 000 ₸", [[["помощн", "готов", "ответ"], []]], 0, 1, ["ответ"]], ["Второй язык — цену назовём после разговора", [[["второ", "язык"], []]], 0, 0, []], ["Подбор по параметрам — цену назовём после разговора", [[["параме"], ["подбо"]]], 0, 0, ["параме"]], ["Новые темы после запуска — цену назовём после разговора", [[["тем", "запус"], ["новы"]]], 0, 0, ["запус"]], ["Подписка на сторонний чат — не нужна", [[["подпис", "сторон", "чат"], []]], 0, 0, ["подпис", "сторон"]]], "m": {"n": "OneService", "p": "+7 701 121 11 10", "w": "77011211110"}, "c": 1, "o": ["помощн"]}], "t": ["сайт"], "w": ["аренда", "бюджета", "ведение", "возврат", "второй", "готовых", "запуска", "исправление", "карточек", "карточка", "лендинг", "магазинах", "месяц", "многостраничный", "настройка", "несколько", "новые", "номер", "объема", "ответах", "отчет", "ошибок", "параметрам", "первые", "перенос", "планом", "подбор", "поддержка", "подписка", "подсказка", "помощник", "после", "почты", "правки", "приложения", "продвижение", "прототип", "процентом", "публикацией", "работ", "рабочем", "разбор", "реклама", "рекламный", "сайта", "сайте", "сайтов", "сайты", "сверх", "снять", "сопровождение", "состоянии", "сразу", "старого", "сторонний", "страницы", "текста", "только", "услугу", "чужой"], "z": "Цену назовём после осмотра."}};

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
  var WA=(window.__SITE_WA||"77011211110"), started=false;
  function norm(s){return (s||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();}
  function match(t){var n=norm(t),best=null,bs=0;for(var i=0;i<C.kb.length;i++){var sc=0,ks=C.kb[i].k;for(var j=0;j<ks.length;j++){if(n.indexOf(ks[j])>=0)sc++;}if(sc>bs){bs=sc;best=C.kb[i];}}return bs>0?best:null;}
  function el(cls,txt){var d=document.createElement('div');d.className=cls;if(txt!=null)d.textContent=txt;return d;}
  function toBottom(){var u=log.querySelectorAll('.pbot-u'),e=u[u.length-1],m=log.scrollHeight-log.clientHeight;   /* длинный ответ — с начала, от вопроса человека (24.12) */
    log.scrollTop=e?Math.min(m,e.getBoundingClientRect().top-log.getBoundingClientRect().top+log.scrollTop-8):m;}
  function addUser(t){log.appendChild(el('pbot-msg pbot-u',t));toBottom();}
  function addBot(t){log.appendChild(el('pbot-msg pbot-b',t));toBottom();}
  function waBtn(userText,title){
    var msg=C.wa_hello+'\n'+userText+(title?'\n('+title+')':'');
    var a=document.createElement('a');a.className='pbot-wa';a.href='https://wa.me/'+WA+'?text='+encodeURIComponent(msg);
    a.target='_blank';a.rel='noopener';a.textContent=C.wa_btn;log.appendChild(a);toBottom();
  }
  function linkBtn(txt,href){var a=document.createElement('a');a.className='pbot-lnk';a.href=href;a.textContent=txt;if(/^https?:/.test(href)){a.target='_blank';a.rel='noopener';}log.appendChild(a);toBottom();}

  /* код ошибки в тексте («P0730», «р0741», «U0101») → расшифровка в бесплатном помощнике водителя + заявка мастеру */
  function codeReply(t){
    var m=(t||'').toUpperCase().replace(/Р/g,'P').replace(/У/g,'U').match(/(?:^|[^A-Z0-9](?=\S\S)|[^A-ZА-ЯЁ0-9])([PUBC])\s?-?([0-9][0-9A-F]{3})(?![0-9A-Z])/);
    if(!m||!C.codes) return false; var code=m[1]+m[2];
    addBot('Код '+code+(/^P0[7-9]|^P1[7-9]|^P27/.test(code)?' — это по коробке передач.':' — код ошибки.')+' '+C.code_txt);
    linkBtn('🔎 '+code+' — расшифровка и что проверить самому',C.codes.replace('{code}',code.toLowerCase()));
    waBtn(t,'код '+code); return true;
  }
  function chips(items){var wrap=el('pbot-chips');items.forEach(function(it){var b=document.createElement('button');b.type='button';b.className='pbot-chip';b.textContent=it;b.addEventListener('click',function(){userSay(it);});wrap.appendChild(b);});log.appendChild(wrap);toBottom();}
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
  function topicUrl(it){return it&&it.l?it.l[0].split('#')[0]:'';}
  function kbMatch(t){var m=match(t);return m&&m.k.indexOf('сколько стоит')<0?m:null;}
  function priceReply(t){var r=CF.find(C.ceny,t,kbMatch,topicUrl,null),w=WA;if(!r)return false;
    if(r.k==='o'){var o=C.kb.filter(function(x){return x.k.indexOf('сколько стоит')>=0;})[0];if(!o)return false;addBot(o.a);if(o.l)linkBtn(o.l[1]+' →',o.l[0]);waBtn(t,o.t);return true;}
    if(r.k==='s'){addBot(r.it.a+'\n\n'+CF.line(C.ceny,r));if(r.it.l)linkBtn(r.it.l[1]+' →',r.it.l[0]);if(r.it.w)WA=r.it.w;waBtn(t,r.it.t);WA=w;return true;}
    var m=CF.mast(r.p);addBot(CF.fraza(r.p,r.j,true)+(m?'\n\n'+m:''));linkBtn(r.p.n+' →',r.p.u);if(r.p.m&&r.p.m.w)WA=r.p.m.w;waBtn(t,r.p.n);WA=w;return true;}
  function respond(t){
    if(codeReply(t)||priceReply(t)) return;
    var m=match(t);
    if(m){addBot(m.a);if(m.l)linkBtn(m.l[1]+' →',m.l[0]);waBtn(t,m.t);}
    else{addBot(C.fallback);waBtn(t,null);neponZap(t);}
  }
  /* вопрос про машину на сайте не про ремонт → кнопка в приложение (tools/v_prilozhenie.py) */
  function vPril(t){var P=C.app;if(!P)return false;var n=(t||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim(),
      m=new RegExp(P.kod).exec(n.replace(/р/g,'p').replace(/с/g,'c').replace(/в/g,'b').replace(/у/g,'u')),k=/[әғқңөұүһі]|от\s*алм/.test(n),it=match(t);
    if(it&&it.na)return false;if(!m&&!(new RegExp(P.da).test(n)&&!new RegExp(P.ne).test(n)))return false;
    var c=m?(m[2]+m[3]).toUpperCase():'';addBot(k?P.kk:P.t);linkBtn(c?'🔎 '+c+(k?': қатені талдау':': разбор кода'):(k?P.bkk:P.b),P.u+(k?'kk.html':'')+P.q+(c?'#kod='+c:''));return true;}
  var respondS=respond;respond=function(t){
    if(/^(большое |огромное |ок |ладно |хорошо |понял |понятно |все )?(спасибо|спс|благодарю|рахмет)( большое| огромное| вам| тебе| за помощь| за ответ| за совет)?[ !.]*$/.test(norm(t))){addBot('Пожалуйста! Появится ещё вопрос — пишите.');return;}
    respondS(/^(адреса?|контакты)[ ?!.]*$/.test(norm(t))?'какой адрес, где вы находитесь':t);};
  function userSay(t){t=(t||'').trim();if(!t)return;addUser(t);gorodOtpr(t);inp.value='';setTimeout(function(){if(!vPril(t))respond(t);},260);}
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
