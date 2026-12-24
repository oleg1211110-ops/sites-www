/* remont-akpp-almaty.kz — лёгкие интерактивы сайта услуг: симптомы, калькулятор, помощник, формы → WhatsApp (движок site_new + site_shop). */
(function(){
'use strict';
var WA=(window.__SITE_WA||"77072635520"), TEL=(window.__SITE_TEL||"+77072635520");
var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,r){return (r||document).querySelector(s);}
function $all(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function wa(text){return 'https://wa.me/'+WA+(text?'?text='+encodeURIComponent(text):'');}
function fireLead(){}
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
  // Скорость 24.12: сначала все замеры, потом классы — вперемешку браузер пересчитывал раскладку на каждой карточке;
  // пока поверх страницы вступление (html.vs-1), меряем после его первого кадра.
  function init(){
    if(document.documentElement.classList.contains('vs-1')){ setTimeout(init,30); return; }
    els.map(function(el){ var r=el.getBoundingClientRect(); return r.top < vh || r.height > vh*0.7 || inHScroll(el); })
      .forEach(function(on,i){ if(on) show(els[i]); else vo.observe(els[i]); });
  }
  init();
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
    window.open(wa(txt),'_blank','noopener');
    toast("\u041e\u0442\u043a\u0440\u044b\u0432\u0430\u044e WhatsApp \u2014 \u043e\u0442\u043f\u0440\u0430\u0432\u044c\u0442\u0435 \u0441\u043e\u043e\u0431\u0449\u0435\u043d\u0438\u0435 \u043c\u0430\u0441\u0442\u0435\u0440\u0443");
    f.reset();
  });
});
function toast(m){var t=$('#toast'); if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t);} t.textContent=m;t.classList.add('on');setTimeout(function(){t.classList.remove('on');},3200);}

/* внешние ссылки (другой домен) — открывать в новой вкладке, чтобы не терять сайт (совет Сергея, 24.11); rel дополняем, а не затираем: nofollow из разметки (подвал «OneService», карта, карточка приложения) остаётся (11.12) */
function extTab(a){try{var u=new URL(a.href,location.href);if((u.protocol==='http:'||u.protocol==='https:')&&u.host!==location.host){a.target='_blank';var r=(a.getAttribute('rel')||'').split(/\s+/).filter(Boolean);['noopener','noreferrer'].forEach(function(x){if(r.indexOf(x)<0)r.push(x);});a.rel=r.join(' ');}}catch(e){}}
document.querySelectorAll('a[href]').forEach(extTab);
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
 var ln=(s.l&&s.l[0]!==D.here)?'<a class="btn ghost" href="'+esc(s.l[0])+'">'+esc(s.l[1])+' →</a>':'';
 var t=D.wa_sym.replace('{t}',s.t);
 return '<p class="gx-h">'+(s.icon||'')+' '+esc(s.t)+'</p><p>'+esc(s.c)+'</p><p class="gx-self"><b>🔍 Что проверить самому.</b> '+esc(s.self)+sl+'</p>'+
  '<p class="gx-do"><b>🛠 Что сделаем.</b> '+esc(s.a)+'</p><div class="cta cta-eq gx-cta">'+ln+'<a class="btn wa" href="https://wa.me/'+D.wa+'?text='+encodeURIComponent(t)+'" target="_blank" rel="noopener">💬 Написать мастеру</a></div>';}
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
var C={"kb": [{"k": ["цен", "стоим", "сколько стоит", "почем", "прайс", "сколько будет"], "t": "цена", "a": "Цены: компьютерная диагностика АКПП — от 5 000 тг, замена масла и фильтра — от 15 000 тг, адаптация — от 10 000 тг, ремонт АКПП — от 40 000 тг, вариатора — от 80 000 тг. Ремонт гидротрансформатора — от 40 000 ₸, гидроблок и капремонт — после диагностики. Точную стоимость называем после диагностики.", "l": ["/uslugi-remont-akpp", "Услуги и цены"]}, {"k": ["адрес", "где вы", "где наход", "куда ехать", "садов", "доехать", "локац"], "t": "адрес", "a": "Алматы, Садовый бульвар 1ж. Мастер — Михаил. Перед приездом позвоните или напишите в WhatsApp: +7 707 263 55 20.", "l": ["/kontakty", "Контакты"]}, {"k": ["гарант"], "t": "гарантия", "a": "Да, на все виды ремонта АКПП даём гарантию.", "l": null}, {"k": ["сколько длит", "срок", "как долго", "сколько дней", "за сколько"], "t": "сроки", "a": "Срок зависит от сложности. Простая замена масла занимает 1 день, капитальный ремонт — от 2 до 7 дней.", "l": null}, {"k": ["масл", "жидкост", "atf"], "t": "масло", "a": "Меняйте масло в АКПП каждые 40–60 тыс. км пробега. Замена масла и фильтра — от 15 000 тг. Если коробка пинается или буксует — сначала диагностика: масло вслепую менять не спешите.", "l": ["/#maslo", "Калькулятор: когда менять масло"]}, {"k": ["адаптац", "обучен", "прошивк"], "t": "адаптация", "a": "Адаптация АКПП — от 10 000 тг. Нужна после капремонта, замены гидроблока или гидротрансформатора, масла и фильтров, установки другой АКПП, сброса ошибок или прошивки блока. Адаптация не лечит механический износ.", "l": ["/adaptaciya-akpp-almaty", "Адаптация АКПП"]}, {"k": ["вариатор", "cvt", "ремень"], "t": "вариатор", "a": "Ремонтируем вариаторы любых марок: ремень и конусы, гидроблок и клапаны, подшипники и сальники, адаптация, масло и фильтр CVT. Диагностика — от 5 000 тг, ремонт — после диагностики.", "l": ["/remont-variatora-almaty", "Ремонт вариатора"]}, {"k": ["пина", "пинок", "пинки", "толч", "удар", "дерга", "дёрга", "рывк", "рывок"], "t": "Пинки при переключении", "l": ["/adaptaciya-akpp-almaty", "Адаптация АКПП"], "a": "Возможные причины: старое масло, сбитая адаптация, износ фрикционов, проблемы гидроблока (соленоиды).\n\n🔍 Что проверить самому: Проверьте масло щупом на прогретой машине (если щуп есть): светлое или красноватое — норма, тёмное и пахнет гарью — признак износа. Стоя на тормозе, переключите P → R → N → D: сильный удар — износ гидроблока или коробки, задержка — проблемы с давлением.\n\n🛠 Начните с компьютерной диагностики — часто помогает замена масла и адаптация."}, {"k": ["прогрев", "горяч", "на горячую", "после прогрева", "прогреется", "прогреется"], "t": "Пинается после прогрева", "l": ["/uslugi-remont-akpp", "Диагностика АКПП"], "a": "Возможные причины: масло потеряло свойства, износ гидроблока, падение давления в горячей коробке.\n\n🔍 Что проверить самому: Запомните, когда именно пинает: с 1-й на 2-ю, при включении D или R, на малой скорости или при резком разгоне — так причину найти проще. Масло вслепую менять не спешите: сначала причина.\n\n🛠 Нужна диагностика на горячую: проверка давления и ошибок."}, {"k": ["буксу", "пробукс", "обороты раст", "не разгоня", "не едет", "не тянет", "вяло"], "t": "Пробуксовка", "l": ["/uslugi-remont-akpp", "Ремонт АКПП"], "a": "Обороты растут, а машина едет вяло. Возможные причины: низкий уровень масла, износ фрикционов (на вариаторе — ремня и конусов).\n\n🔍 Что проверить самому: Проверьте уровень масла щупом, если он есть. Если обороты растут, а машина не разгоняется — это пробуксовка.\n\n🛠 Лучше не ездить: пробуксовка быстро добивает коробку."}, {"k": ["вариатор", "cvt", "цвт", "рыв", "дёрг", "дерг"], "t": "Рывки на вариаторе", "l": ["/remont-variatora-almaty", "Ремонт вариатора"], "a": "Рывки при разгоне на CVT. Возможные причины: износ ремня и конусов, неисправность гидроблока вариатора, старое масло.\n\n🔍 Что проверить самому: Вспомните, когда меняли масло CVT и каким: вариатору нужно только предписанное масло и по регламенту производителя.\n\n🛠 Проверим вариатор и скажем, что именно менять."}, {"k": ["гул", "шум", "вибрац", "щелч", "гудит", "стук"], "t": "Гул или шум", "l": ["/uslugi-remont-akpp", "Диагностика АКПП"], "a": "Возможные причины: подшипники, гидротрансформатор, на вариаторе — подшипники валов.\n\n🔍 Что проверить самому: Заметьте, когда шумит: при включении D или R, на ходу или на скорости. Гул, вибрации и щелчки часто говорят о гидротрансформаторе или механике коробки.\n\n🛠 Шум сам не проходит — лучше приехать на диагностику раньше."}, {"k": ["ошибк", "check", "чек", "аварийн", "горит", "одной передач", "надпись at"], "t": "Ошибка на панели", "l": ["/uslugi-remont-akpp", "Компьютерная диагностика"], "a": "Коробка ушла в аварийный режим или горит ошибка. Возможные причины: датчики, проводка, блок управления.\n\n🔍 Что проверить самому: Горит Check Engine или AT, машина едет на одной передаче — коробка в аварийном режиме, не гоняйте её так. Что значит код и что проверить самому — в бесплатном помощнике водителя.\n\n🛠 Считаем ошибки сканером и найдём причину."}, {"k": ["вариатор", "cvt", "цвт", "рыв", "разгон", "дёрг"], "t": "Рывки при разгоне", "l": null, "a": "Рывки при разгоне на CVT. Возможные причины: износ ремня и конусов, неисправность гидроблока вариатора, старое масло.\n\n🔍 Что проверить самому: Вспомните, когда меняли масло CVT и каким: вариатору нужно только предписанное масло и по регламенту производителя.\n\n🛠 Проверим вариатор и скажем, что именно менять."}, {"k": ["вариатор", "cvt", "цвт", "букс", "пробукс", "не разгон", "не тян"], "t": "Пробуксовка при разгоне", "l": null, "a": "Обороты растут, а машина едет вяло. Возможные причины: низкий уровень масла, износ ремня и конусов.\n\n🔍 Что проверить самому: Если обороты растут, а машина не разгоняется — это пробуксовка. Не грейте вариатор долгой пробуксовкой в снегу, тяжёлым прицепом и резкими стартами.\n\n🛠 Лучше не ездить: пробуксовка быстро добивает коробку."}, {"k": ["вариатор", "cvt", "цвт", "гул", "шум", "гуд", "вибрац"], "t": "Шум или гул", "l": null, "a": "Возможные причины: на вариаторе — подшипники валов.\n\n🔍 Что проверить самому: Заметьте, когда гудит: на разгоне, на скорости или постоянно — и расскажите мастеру.\n\n🛠 Шум сам не проходит — лучше приехать на диагностику раньше."}, {"k": ["вариатор", "cvt", "цвт", "перегрев", "ошибк", "горяч"], "t": "Перегрев или ошибка CVT", "l": null, "a": "Перегрев трансмиссии, мигает или горит ошибка CVT. Возможные причины: старое масло, гидроблок и клапаны, датчики.\n\n🔍 Что проверить самому: Перегрев дают долгая пробуксовка в снегу, буксировка тяжёлого прицепа и резкие старты. Что значит код ошибки — в бесплатном помощнике водителя.\n\n🛠 Считаем ошибки сканером и найдём причину."}, {"k": ["марк", "toyota", "тойот", "nissan", "ниссан", "lexus", "лексус", "bmw", "бмв", "мерседес", "mercedes", "hyundai", "хендай", "хюндай", "kia", "киа", "mitsubishi", "мицубиси", "митсубиси", "honda", "хонда", "ford", "форд", "chevrolet", "шевроле", "opel", "опель", "mazda", "мазда", "audi", "ауди", "volkswagen", "фольксваген"], "t": "марки", "a": "Ремонтируем АКПП любых марок: Toyota, Nissan, Lexus, BMW, Mercedes-Benz, Volkswagen, Audi, Hyundai, Kia, Mitsubishi, Honda, Ford, Chevrolet, Opel, Mazda и другие. Расскажите, что происходит с коробкой и после чего началось — подскажем, с чего начать.", "l": null}, {"k": ["запис", "приехать", "когда можно", "график", "работаете", "во сколько"], "t": "запись", "a": "Позвоните или напишите в WhatsApp: +7 707 263 55 20 — договоримся о времени. Перед приездом обязательно позвоните.", "l": null}], "greet": "Здравствуйте! Подскажу по коробке. Напишите, что происходит с машиной и после чего началось — например, «пинается после прогрева» или «горит ошибка P0730». Или выберите:", "chips": ["Сколько стоит?", "Пинки при переключении", "Пробуксовка", "Ошибка на панели", "Вариатор", "Где вы находитесь?"], "fallback": "Понял. Расскажите, что происходит с коробкой и после чего началось (замена масла, ремонт, удар) — подскажу, с чего начать. Или отправьте вопрос сразу мастеру в WhatsApp.", "wa_btn": "📲 Отправить мастеру в WhatsApp", "wa_hello": "Здравствуйте! Пишу с сайта remont-akpp-almaty.kz.", "codes": "https://help.avtoelektrik-pro.kz/kody/{code}/?utm_source=remont-akpp-almaty.kz&utm_medium=referral&utm_campaign=sites&utm_content=remont-akpp-almaty.kz", "code_txt": "Расшифровка и что проверить самому — в бесплатном помощнике водителя. Код показывает направление поиска, а не всегда неисправную деталь — точную причину найдём на диагностике.", "ceny": {"p": [{"u": "/diagnostika-akpp-almaty", "n": "Диагностика АКПП", "t": "Диагностика АКПП — от 5 000 ₸ (компьютерная диагностика АКПП)", "q": 1, "z": "точную сумму мастер назовёт до начала работ", "x": "Она зависит от модели коробки и запчастей.", "y": "", "k": [[["диагно"], ["акпп|короб"], 1], [["диагно"], ["ремон", "акпп|короб"]], [["диагно"], ["компью", "акпп|короб"]]], "v": ["диагно"], "r": [["Компьютерная диагностика АКПП — от 5 000 ₸", [[["диагно"], ["компью", "акпп|короб"]]], 0, 1, []], ["Пробная поездка со сканером — от 3 000 ₸", [[["пробн", "сканер"], ["поезд"]]], 0, 1, ["пробн"]], ["Проверка электрики и проводки АКПП — от 3 000 ₸", [[["электр", "провод"], ["провер", "акпп|короб"]]], 0, 1, ["электр", "провод"]], ["Замена масла и фильтра — от 15 000 ₸", [[["масл", "фильт"], ["замен"]]], 0, 1, []], ["Замена соленоидов — от 25 000 ₸", [[["солено"], ["замен"]]], 0, 1, []], ["Снятие и установка коробки — от 40 000 ₸", [[["акпп|короб"], ["сняти|снять", "устано"]]], 0, 1, []], ["Разборка и дефектовка коробки — от 20 000 ₸", [[["разбор", "дефект", "акпп|короб"], [], 0, ["разбор", "дефект"]]], 0, 1, ["разбор", "дефект"]]], "m": {"n": "Михаил", "p": "+7 707 263 55 20", "w": "77072635520"}, "c": 1, "o": ["диагно"]}, {"u": "/adaptaciya-akpp-almaty", "n": "Адаптация АКПП", "t": "Адаптация АКПП — от 10 000 ₸", "q": 1, "z": "точную сумму мастер назовёт после диагностики, до начала работ", "x": "Она зависит от модели коробки и запчастей.", "y": "", "k": [[["адапта"], ["акпп|короб"], 1]], "v": ["адапта"], "r": [["Адаптация АКПП — от 10 000 ₸", [[["адапта"], ["акпп|короб"], 0, ["адапта"]]], 0, 1, []], ["Проверка перед адаптацией — от 3 000 ₸", [[["адапта"], ["провер"]]], 0, 1, []], ["Замена масла и фильтра — от 15 000 ₸", [[["масл", "фильт"], ["замен"]]], 0, 1, []], ["Замена соленоидов — от 25 000 ₸", [[["солено"], ["замен"]]], 0, 1, []], ["Ремонт и промывка гидроблока — от 40 000 ₸", [[["гидроб"], ["ремон", "промыв"]]], 0, 1, []], ["Адаптация после замены гидроблока — от 10 000 ₸", [[["адапта", "гидроб"], ["замен"], 0, ["адапта"]]], 0, 1, []]], "m": {"n": "Михаил", "p": "+7 707 263 55 20", "w": "77072635520"}, "c": 1, "o": ["адапта"]}, {"u": "/remont-variatora-almaty", "n": "Ремонт вариатора", "t": "Ремонт вариатора — от 80 000 ₸", "q": 1, "z": "точную сумму мастер назовёт после диагностики, до начала работ", "x": "Она зависит от модели коробки и запчастей.", "y": "", "k": [[["вариат"], ["ремон"], 1], [["вариат"], ["ремон", "cvt"]]], "v": ["вариат"], "r": [["Чтение ошибок CVT сканером — от 5 000 ₸", [[["чтени", "ошибо", "сканер"], ["cvt"], 0, ["чтени"]]], 0, 1, ["чтени", "ошибо"]], ["Замена масла и фильтра — от 15 000 ₸", [[["масл", "фильт"], ["замен"]]], 0, 1, []], ["Ремонт шкивов и ремня вариатора — цену мастер назовёт после дефектовки", [[["шкиво", "ремен|ремн", "вариат"], ["ремон"]]], 0, 0, ["шкиво", "ремен|ремн"]], ["Ремонт и промывка гидроблока — от 40 000 ₸", [[["гидроб"], ["ремон", "промыв"]]], 0, 1, []], ["Снятие и установка вариатора — от 40 000 ₸", [[["вариат"], ["сняти|снять", "устано"]]], 0, 1, []], ["Ремонт вариатора — от 80 000 ₸", [[["вариат"], ["ремон"]]], 0, 1, []]], "m": {"n": "Михаил", "p": "+7 707 263 55 20", "w": "77072635520"}, "c": 1, "o": ["вариат"]}, {"u": "/remont-gidrotransformatora-almaty", "n": "Ремонт гидротрансформатора", "t": "Ремонт гидротрансформатора — от 40 000 ₸", "q": 1, "z": "точную сумму мастер назовёт после диагностики, до начала работ", "x": "Она зависит от модели коробки и запчастей.", "y": "", "k": [[["гидрот"], ["ремон"], 1]], "v": ["гидрот"], "r": [["Проверка гидротрансформатора — от 5 000 ₸", [[["гидрот"], ["провер"]]], 0, 1, []], ["Ремонт гидротрансформатора — от 40 000 ₸", [[["гидрот"], ["ремон"]]], 0, 1, []], ["Ремонт гидромуфты — цену мастер назовёт после дефектовки", [[["гидром"], ["ремон"]]], 0, 0, ["гидром"]], ["Снятие и установка коробки — от 40 000 ₸", [[["акпп|короб"], ["сняти|снять", "устано"]]], 0, 1, []], ["Замена масла и фильтра — от 15 000 ₸", [[["масл", "фильт"], ["замен"]]], 0, 1, []]], "m": {"n": "Михаил", "p": "+7 707 263 55 20", "w": "77072635520"}, "c": 1, "o": []}, {"u": "/remont-akpp-po-markam", "n": "Ремонт АКПП по маркам", "t": "Ремонт АКПП по маркам — от 40 000 ₸", "q": 1, "z": "точную сумму мастер назовёт после диагностики, до начала работ", "x": "Она зависит от модели коробки и запчастей.", "y": "", "k": [[["марка"], ["ремон", "акпп|короб"], 1], [["акпп|короб"], ["ремон"]]], "v": ["марка", "акпп|короб"], "r": [["Проверка АКПП Kia и Hyundai — от 5 000 ₸", [[["hyund"], ["провер", "акпп|короб", "kia"]]], 0, 1, ["hyund"]], ["Проверка АКПП Audi и Volkswagen — от 5 000 ₸", [[["audi", "volksw"], ["провер", "акпп|короб"]]], 0, 1, ["audi", "volksw"]], ["Проверка АКПП Toyota и Lexus — от 5 000 ₸", [[["toyot", "lexu"], ["провер", "акпп|короб"]]], 0, 1, ["toyot", "lexu"]], ["Ремонт АКПП — от 40 000 ₸", [[["акпп|короб"], ["ремон"]]], 0, 1, []], ["Снятие и установка коробки — от 40 000 ₸", [[["акпп|короб"], ["сняти|снять", "устано"]]], 0, 1, []], ["Замена масла и фильтра — от 15 000 ₸", [[["масл", "фильт"], ["замен"]]], 0, 1, []], ["Капитальный ремонт АКПП — от 180 000 ₸", [[["капита|капрем"], ["ремон", "акпп|короб"]]], 0, 1, []]], "m": {"n": "Михаил", "p": "+7 707 263 55 20", "w": "77072635520"}, "c": 1, "o": ["марка"]}, {"u": "/#ceny", "n": "Замена масла и фильтра в АКПП", "t": "Замена масла и фильтра в АКПП — от 15 000 ₸", "q": 1, "z": "точную сумму мастер назовёт после диагностики, до начала работ", "x": "Она зависит от модели коробки и запчастей.", "y": "", "k": [[["масл"], ["замен", "акпп|короб"]], [["фильт"], ["замен", "акпп|короб"]], [["масл", "фильт"], ["замен", "акпп|короб"], 1]], "v": ["масл", "фильт"], "r": [["Замена масла и фильтра в АКПП — от 15 000 ₸", [[["масл", "фильт"], ["замен", "акпп|короб"]]], 0, 1, []]], "m": {"n": "Михаил", "p": "+7 707 263 55 20", "w": "77072635520"}, "c": 1, "o": ["масл", "фильт"]}, {"u": "/#ceny", "n": "Ремонт АКПП", "t": "Ремонт АКПП — от 40 000 ₸", "q": 1, "z": "точную сумму мастер назовёт после диагностики, до начала работ", "x": "Она зависит от модели коробки и запчастей.", "y": "", "k": [[["акпп|короб"], ["ремон"], 1]], "v": ["акпп|короб"], "r": [["Ремонт АКПП — от 40 000 ₸", [[["акпп|короб"], ["ремон"]]], 0, 1, []]], "m": {"n": "Михаил", "p": "+7 707 263 55 20", "w": "77072635520"}, "c": 1, "o": []}, {"u": "/#ceny", "n": "Ремонт гидроблока и гидротрансформатора", "t": "Ремонт гидроблока и гидротрансформатора — от 40 000 ₸", "q": 1, "z": "точную сумму мастер назовёт после диагностики, до начала работ", "x": "Она зависит от модели коробки и запчастей.", "y": "", "k": [[["гидроб"], ["ремон"]], [["гидрот"], ["ремон"]], [["гидроб", "гидрот"], ["ремон"], 1]], "v": ["гидроб", "гидрот"], "r": [["Ремонт гидроблока и гидротрансформатора — от 40 000 ₸", [[["гидроб", "гидрот"], ["ремон"]]], 0, 1, []]], "m": {"n": "Михаил", "p": "+7 707 263 55 20", "w": "77072635520"}, "c": 1, "o": ["гидроб"]}, {"u": "/#ceny", "n": "Капитальный ремонт (переборка)", "t": "Капитальный ремонт (переборка) — от 180 000 ₸", "q": 1, "z": "точную сумму мастер назовёт после диагностики, до начала работ", "x": "Она зависит от модели коробки и запчастей.", "y": "", "k": [[["капита|капрем", "перебо"], ["ремон"], 1]], "v": ["капита|капрем", "перебо"], "r": [["Капитальный ремонт (переборка) — от 180 000 ₸", [[["капита|капрем", "перебо"], ["ремон"], 0, ["перебо"]]], 0, 1, []]], "m": {"n": "Михаил", "p": "+7 707 263 55 20", "w": "77072635520"}, "c": 1, "o": ["капита|капрем", "перебо"]}], "t": ["акпп|короб"], "w": ["адаптацией", "адаптация", "вариатора", "гидроблока", "гидромуфты", "гидротрансформатора", "дефектовка", "диагностика", "замена", "капитальный", "капремонт", "компьютерная", "коробки", "маркам", "масла", "ошибок", "переборка", "перед", "поездка", "после", "пробная", "проверка", "проводки", "промывка", "разборка", "ремня", "ремонт", "сканером", "снятие", "соленоидов", "установка", "фильтра", "чтение", "шкивов", "электрики"], "z": "Цену мастер назовёт после осмотра."}};

  var openers=document.querySelectorAll('.pbot-open'), panel=document.getElementById('pbotPanel'),
      log=document.getElementById('pbotLog'), inp=document.getElementById('pbotInput'),
      sendBtn=document.getElementById('pbotSend'), mic=document.getElementById('pbotMic'),
      closeBtn=document.getElementById('pbotClose');
  if(!openers.length||!panel) return;
  var WA=(window.__SITE_WA||"77072635520"), started=false;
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
  function linkBtn(txt,href){var a=document.createElement('a');a.className='pbot-lnk';a.href=href;a.textContent=txt;log.appendChild(a);toBottom();}

  /* код ошибки в тексте («P0730», «р0741», «U0101») → расшифровка в бесплатном помощнике водителя + заявка мастеру */
  function codeReply(t){
    var m=(t||'').toUpperCase().replace(/Р/g,'P').replace(/У/g,'U').match(/(?:^|[^A-Z0-9])([PUBC])\s?-?([0-9][0-9A-F]{3})(?![0-9A-Z])/);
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
    else{addBot(C.fallback);waBtn(t,null);}
  }

  /* опасное — раньше всего остального (tools/pomoshnik_opasno.py) */
  var OPD={"r": [["lock", ["(?:ребен|дет[ие](?:[^а-я]|$)|детей|малыш|младен|собак|кошк|животн|бабушк)[а-я]*.*(?:закры|запер|захлопн|заблокир)|(?:закры|запер|захлопн|заблокир)[а-я]*.*(?:ребен|дет[ие](?:[^а-я]|$)|детей|малыш|младен|собак|кошк|животн|бабушк)"], ["замок от детей|детск[а-я]* (?:замок|кресл|блокир)|кресл"]], ["co", ["(?:выхлоп|угарн|отработан)[а-я]*.*(?:салон|кабин|внутр|в машине)|(?:салон|кабин)[а-я]*.*(?:выхлоп|угарн)|угарн[а-я]* газ"], []], ["gaz", ["(?:запах|запахл|пахн[а-я]*|пахл[а-я]*|вон[яи][а-я]*|утечк[а-я]*|травит|шипит)\\s(?:[^\\s]+\\s){0,3}газ(?:ом|а)?(?![а-я])|газ(?:ом)?\\s(?:[^\\s]+\\s){0,2}(?:пахн|воня|травит|шипит|несет)|(?:несет|тянет)\\s(?:[^\\s]+\\s){0,1}газом(?![а-я])"], ["выхлоп|угарн|канализ|фреон|кондиц"]], ["benz", ["(?:запах|пахн[а-я]*|пахл[а-я]*|вон[яи][а-я]*|несет|утечк[а-я]*|теч[а-я]*|капает|льется|подтек[а-я]*)\\s(?:[^\\s]+\\s){0,3}бензин(?:ом|а|а?)?(?![а-я])|бензин(?:ом)?\\s(?:[^\\s]+\\s){0,2}(?:пахн|воня|теч|капает|льется|несет)"], []], ["fire", ["(?:машина|авто|автомобиль|мотор|двигатель|под капотом)\\s(?:горит|загорел[а-я]*|полыха[а-я]*)(?:\\s*[!.]*$|\\s(?:огнем|что делать|помогите|срочно))|(?:горит|загорел[а-я]*|полыхает)\\s(?:моя\\s)?(?:машина|авто|автомобиль|двигатель|мотор)(?![а-я])|пожар|пламя|горим(?![а-я])"], ["чек|check|ламп|значок|индикат|ошибк|подсвет|фар[аыу]|airbag|аирбаг|подушк|abs|абс|масл|сцеплен|колодк|тормоз|коробк|акпп|вариатор|свеч|экран|диод|резин|автономк|вебасто|кондиц|печк|после пожара|пожарн|от пожара|сигнализац"]], ["gar", ["дым[а-я]*\\s(?:[^\\s]+\\s){0,2}(?:капот|проводк|панел|торпед|щитк|приборк|магнитол)", "(?:капот|проводк|панел|торпед|магнитол)[а-я]*\\s(?:[^\\s]+\\s){0,2}(?:дым|задымил|искрит|плав)", "(?:запах|пахн[а-я]*|пахл[а-я]*|вон[яи][а-я]*|несет)\\s(?:[^\\s]+\\s){0,3}(?:проводк|провод|пластик|изоляц|гарь?ю|гари(?![а-я]))", "(?:горит|загорел[а-я]*|дымит|дымится|плавится|искрит|коротит)\\s(?:[^\\s]+\\s){0,1}проводк", "искрит"], ["чек|check|ламп|значок|индикат|ошибк|подсвет|фар[аыу]|airbag|аирбаг|подушк|abs|абс|масл|сцеплен|колодк|тормоз|коробк|акпп|вариатор|свеч|экран|диод|резин|автономк|вебасто|кондиц|печк|после пожара|пожарн|от пожара|сигнализац"]], ["steer", ["рул[ья][а-я]*\\s(?:[^\\s]+\\s){0,3}(?:заклин|заблокир|не крутит|не поворач|не слуша|тяжел)[а-я]*.*(?:на ходу|в движении|во время движ|ехал|едем|еду(?![а-я]))", "(?:на ходу|в движении|во время движ)[а-я]*.*рул[ья][а-я]*.*(?:заклин|заблокир|не крутит|не поворач|не слуша|тяжел)"], ["закрыл|угнал"]], ["brake", ["(?:отказал[а-я]*|пропал[а-я]*|исчез[а-я]*|нету?|не работа[а-я]*|не держ[а-я]*|не тормозит|провалил[а-я]*|проваливается)\\s(?:[^\\s]+\\s){0,2}(?:тормоз(?:а|ов)?(?![а-я])|педаль тормоза)|тормоз(?:а|ов)?(?![а-я])\\s(?:[^\\s]+\\s){0,2}(?:отказал|пропал|исчез|не работают|провал|не держ|нет(?![а-я])|мягк)|машина не тормозит"], ["ручн|стояноч|стоп.?сигнал|горн|моторн|прицеп|скрип|свист|абс|abs|ламп|пневмо"]]], "t": {"lock": "🛑 Внутри ребёнок или животное — не ждите: сразу звоните 112.\n\n• Пока едут, подёргайте все двери и багажник: часто закрыто не всё.\n• Есть запасной ключ, сигнализация или приложение машины на телефоне — откройте оттуда.", "co": "🛑 Выхлоп в салоне — выходите на воздух.\n\nЗаглушите мотор и сразу выйдите на воздух: в выхлопе угарный газ, им можно отравиться насмерть. Ехать так нельзя.\n\n• Болит голова, тошнит, тянет в сон — звоните 103 или 112 и не оставайтесь один.\n• В закрытом гараже мотор не заводите даже на минуту.\n• Причину ищут на улице: прогар выпуска, прокладка у коллектора, дырка в полу, не закрыт багажник, течь автономной печки.\n• Доехать до мастера можно, только если запаха в салоне нет. Пахнет — эвакуатор.", "gaz": "🛑 Пахнет газом — не заводите.\n\nЗаглушите мотор и не заводите ни на газу, ни на бензине: газ вспыхивает от любой искры.\n\n• Перекройте вентиль на баллоне, если до него легко добраться.\n• Откройте двери и багажник, отойдите. Не курите, свет и зажигание не трогайте.\n• Шипит и не перекрывается — звоните 112 или 104.\n• Утечку ищет и устраняет мастер по ГБО. До этого не заводить.", "benz": "🛑 Пахнет бензином или течёт топливо — не заводите.\n\nЗаглушите мотор и не заводите: топливо вспыхивает от искры. Ехать нельзя, пока не нашли, откуда пахнет.\n\n• Откройте двери и дайте проветриться. Не курите, свет и зажигание не трогайте, машину в закрытом гараже не оставляйте.\n• С фонариком, без огня, посмотрите под машину и под капот: капли, лужа, мокрые трубки и форсунки.\n• Есть мокрые следы или пахнет сильно — не заводите, вызывайте мастера или эвакуатор. На дизеле мокрую трубку рукой не трогайте: струя под давлением пробивает кожу.\n• Всё сухо, а пахнет слабо сразу после заправки — закрутите крышку бака до щелчков и проветрите. Запах ушёл — ехать можно.\n• Сухо, но запах возвращается — не откладывайте: мастер ищет утечку паров, на бензиновой машине это система EVAP.\n\n❗ Дым или пламя — выйдите, выведите людей, отойдите и звоните 112 или 101.", "fire": "🛑 Машина горит — выходите.\n\nВыйдите сами, выведите людей, отойдите подальше и звоните 112 или 101.\n\n• Успеваете — заглушите мотор и выключите зажигание.\n• Капот не открывайте: от воздуха пламя вспыхнет сильнее.\n• Огнетушитель — только если пламя маленькое и можно стоять в стороне.\n• За вещами не возвращайтесь. Газовое оборудование, гибрид или электромобиль — скажите об этом диспетчеру.\n• Потушили — не заводите и аккумулятор не подключайте, пока мастер не найдёт причину.", "gar": "🛑 Запах гари, дым или искра — не заводите.\n\nВыключите зажигание. Огонь или густой дым — капот не открывайте, выйдите, отойдите и звоните 101 или 112.\n\n• Дыма и огня нет — снимите минусовую клемму аккумулятора, но только если до неё легко и безопасно добраться.\n• Найдите, где пахнет: провода у аккумулятора, стартера, генератора, блок предохранителей. Оплавленный или горячий провод — то самое место.\n• Из-под капота белый пар и стрелка температуры в красном — перегрев: дайте мотору остыть, крышку бачка на горячем не открывайте.\n• Пока причину не нашли, не заводите и аккумулятор обратно не подключайте.", "steer": "🛑 Руль заклинил или стал тяжёлым на ходу.\n\nБросьте газ, включите аварийку, плавно тормозите и съезжайте к обочине. Ключ из зажигания не вынимайте. Дальше ехать нельзя.\n\n• Руль тяжёлый, но поворачивается — пропал усилитель: крутите сильнее, двумя руками.\n• Остановились — посмотрите ремень усилителя, уровень жидкости ГУР, лампу EPS и напряжение аккумулятора.\n• Машина стоит, ключ вынут — это штатная блокировка руля: покачивайте руль и одновременно поворачивайте ключ.\n• Руль не поворачивается совсем — не дёргайте: рейка, вал или блокировка. Своим ходом ехать нельзя: эвакуатор или мастер на выезд.", "brake": "🛑 Тормоза не держат или горит красная лампа тормозов.\n\nЕхать нельзя. Уже едете — бросьте газ, включите аварийку, часто нажимайте на педаль, переходите на низкие передачи и плавно тяните ручник.\n\n• Остановились — под колёса упоры, ручник. Своим ходом ехать нельзя: эвакуатор или мастер на выезд.\n• Горит только лампа, а педаль твёрдая — проверьте, отпущен ли ручник.\n• Посмотрите бачок тормозной жидкости: ниже MIN — течь или изношены колодки. Осмотрите колёса изнутри и под машиной: мокрые следы.\n• Долить жидкость и поехать — не выход: пока не нашли течь, педаль снова провалится."}, "k": {}};
  function opasnoTema(t){var n=norm(t),i,has=function(a){return a.some(function(s){return new RegExp(s).test(n);});};
    if(OPD)for(i=0;i<OPD.r.length;i++)if(has(OPD.r[i][1])&&!has(OPD.r[i][2]))return OPD.r[i][0];return '';}
  var respond0=respond;respond=function(t){var k=opasnoTema(t);if(k){addBot(OPD.t[k]);log.lastChild.style.whiteSpace='pre-line';}else respond0(t);};
  var respondS=respond;respond=function(t){
    if(/^(большое |огромное |ок |ладно |хорошо |понял |понятно |все )?(спасибо|спс|благодарю|рахмет)( большое| огромное| вам| тебе| за помощь| за ответ| за совет)?[ !.]*$/.test(norm(t))){addBot('Пожалуйста! Появится ещё вопрос — пишите.');return;}
    respondS(/^(адреса?|контакты)[ ?!.]*$/.test(norm(t))?'какой адрес, где вы находитесь':t);};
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
(function(){try{var m=new Date().getMonth(),S=sessionStorage,n=navigator.connection||{};if(m>1&&m<11||S.getItem('zima')||n.saveData||/2g/.test(n.effectiveType||'')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;var go=function(){setTimeout(function(){S.setItem('zima','1');var s=document.createElement('script');s.src='/assets/zima.js?v=ec0cccb4';document.body.appendChild(s)},900)};document.readyState==='complete'?go():addEventListener('load',go)}catch(e){}})();
