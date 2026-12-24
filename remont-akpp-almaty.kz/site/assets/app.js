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
var C={"kb": [{"k": ["цен", "стоим", "сколько стоит", "почем", "прайс", "сколько будет"], "t": "цена", "a": "Цены: компьютерная диагностика АКПП — от 5 000 тг, замена масла и фильтра — от 15 000 тг, адаптация — от 10 000 тг, ремонт АКПП — от 40 000 тг, вариатора — от 80 000 тг. Ремонт гидротрансформатора — от 40 000 ₸, гидроблок и капремонт — после диагностики. Точную стоимость называем после диагностики.", "l": ["/uslugi-remont-akpp", "Услуги и цены"]}, {"k": ["адрес", "где вы", "где наход", "куда ехать", "садов", "доехать", "локац"], "t": "адрес", "a": "Алматы, Садовый бульвар 1ж. Мастер — Михаил. Перед приездом позвоните или напишите в WhatsApp: +7 707 263 55 20.", "l": ["/kontakty", "Контакты"]}, {"k": ["гарант"], "t": "гарантия", "a": "Да, на все виды ремонта АКПП даём гарантию.", "l": null}, {"k": ["сколько длит", "срок", "как долго", "сколько дней", "за сколько"], "t": "сроки", "a": "Срок зависит от сложности. Простая замена масла занимает 1 день, капитальный ремонт — от 2 до 7 дней.", "l": null}, {"k": ["масл", "жидкост", "atf"], "t": "масло", "a": "Меняйте масло в АКПП каждые 40–60 тыс. км пробега. Замена масла и фильтра — от 15 000 тг. Если коробка пинается или буксует — сначала диагностика: масло вслепую менять не спешите.", "l": ["/#maslo", "Калькулятор: когда менять масло"]}, {"k": ["адаптац", "обучен", "прошивк"], "t": "адаптация", "a": "Адаптация АКПП — от 10 000 тг. Нужна после капремонта, замены гидроблока или гидротрансформатора, масла и фильтров, установки другой АКПП, сброса ошибок или прошивки блока. Адаптация не лечит механический износ.", "l": ["/adaptaciya-akpp-almaty", "Адаптация АКПП"]}, {"k": ["вариатор", "cvt", "ремень"], "t": "вариатор", "a": "Ремонтируем вариаторы любых марок: ремень и конусы, гидроблок и клапаны, подшипники и сальники, адаптация, масло и фильтр CVT. Диагностика — от 5 000 тг, ремонт — после диагностики.", "l": ["/remont-variatora-almaty", "Ремонт вариатора"]}, {"k": ["пина", "пинок", "пинки", "толч", "удар", "дерга", "дёрга", "рывк", "рывок"], "t": "Пинки при переключении", "l": ["/adaptaciya-akpp-almaty", "Адаптация АКПП"], "a": "Возможные причины: старое масло, сбитая адаптация, износ фрикционов, проблемы гидроблока (соленоиды).\n\n🔍 Что проверить самому: Проверьте масло щупом на прогретой машине (если щуп есть): светлое или красноватое — норма, тёмное и пахнет гарью — признак износа. Стоя на тормозе, переключите P → R → N → D: сильный удар — износ гидроблока или коробки, задержка — проблемы с давлением.\n\n🛠 Начните с компьютерной диагностики — часто помогает замена масла и адаптация."}, {"k": ["прогрев", "горяч", "на горячую", "после прогрева", "прогреется", "прогреется"], "t": "Пинается после прогрева", "l": ["/uslugi-remont-akpp", "Диагностика АКПП"], "a": "Возможные причины: масло потеряло свойства, износ гидроблока, падение давления в горячей коробке.\n\n🔍 Что проверить самому: Запомните, когда именно пинает: с 1-й на 2-ю, при включении D или R, на малой скорости или при резком разгоне — так причину найти проще. Масло вслепую менять не спешите: сначала причина.\n\n🛠 Нужна диагностика на горячую: проверка давления и ошибок."}, {"k": ["буксу", "пробукс", "обороты раст", "не разгоня", "не едет", "не тянет", "вяло"], "t": "Пробуксовка", "l": ["/uslugi-remont-akpp", "Ремонт АКПП"], "a": "Обороты растут, а машина едет вяло. Возможные причины: низкий уровень масла, износ фрикционов (на вариаторе — ремня и конусов).\n\n🔍 Что проверить самому: Проверьте уровень масла щупом, если он есть. Если обороты растут, а машина не разгоняется — это пробуксовка.\n\n🛠 Лучше не ездить: пробуксовка быстро добивает коробку."}, {"k": ["вариатор", "cvt", "цвт", "рыв", "дёрг", "дерг"], "t": "Рывки на вариаторе", "l": ["/remont-variatora-almaty", "Ремонт вариатора"], "a": "Рывки при разгоне на CVT. Возможные причины: износ ремня и конусов, неисправность гидроблока вариатора, старое масло.\n\n🔍 Что проверить самому: Вспомните, когда меняли масло CVT и каким: вариатору нужно только предписанное масло и по регламенту производителя.\n\n🛠 Проверим вариатор и скажем, что именно менять."}, {"k": ["гул", "шум", "вибрац", "щелч", "гудит", "стук"], "t": "Гул или шум", "l": ["/uslugi-remont-akpp", "Диагностика АКПП"], "a": "Возможные причины: подшипники, гидротрансформатор, на вариаторе — подшипники валов.\n\n🔍 Что проверить самому: Заметьте, когда шумит: при включении D или R, на ходу или на скорости. Гул, вибрации и щелчки часто говорят о гидротрансформаторе или механике коробки.\n\n🛠 Шум сам не проходит — лучше приехать на диагностику раньше."}, {"k": ["ошибк", "check", "чек", "аварийн", "горит", "одной передач", "надпись at"], "t": "Ошибка на панели", "l": ["/uslugi-remont-akpp", "Компьютерная диагностика"], "a": "Коробка ушла в аварийный режим или горит ошибка. Возможные причины: датчики, проводка, блок управления.\n\n🔍 Что проверить самому: Горит Check Engine или AT, машина едет на одной передаче — коробка в аварийном режиме, не гоняйте её так. Что значит код и что проверить самому — в бесплатном помощнике водителя.\n\n🛠 Считаем ошибки сканером и найдём причину."}, {"k": ["вариатор", "cvt", "цвт", "рыв", "разгон", "дёрг"], "t": "Рывки при разгоне", "l": null, "a": "Рывки при разгоне на CVT. Возможные причины: износ ремня и конусов, неисправность гидроблока вариатора, старое масло.\n\n🔍 Что проверить самому: Вспомните, когда меняли масло CVT и каким: вариатору нужно только предписанное масло и по регламенту производителя.\n\n🛠 Проверим вариатор и скажем, что именно менять."}, {"k": ["вариатор", "cvt", "цвт", "букс", "пробукс", "не разгон", "не тян"], "t": "Пробуксовка при разгоне", "l": null, "a": "Обороты растут, а машина едет вяло. Возможные причины: низкий уровень масла, износ ремня и конусов.\n\n🔍 Что проверить самому: Если обороты растут, а машина не разгоняется — это пробуксовка. Не грейте вариатор долгой пробуксовкой в снегу, тяжёлым прицепом и резкими стартами.\n\n🛠 Лучше не ездить: пробуксовка быстро добивает коробку."}, {"k": ["вариатор", "cvt", "цвт", "гул", "шум", "гуд", "вибрац"], "t": "Шум или гул", "l": null, "a": "Возможные причины: на вариаторе — подшипники валов.\n\n🔍 Что проверить самому: Заметьте, когда гудит: на разгоне, на скорости или постоянно — и расскажите мастеру.\n\n🛠 Шум сам не проходит — лучше приехать на диагностику раньше."}, {"k": ["вариатор", "cvt", "цвт", "перегрев", "ошибк", "горяч"], "t": "Перегрев или ошибка CVT", "l": null, "a": "Перегрев трансмиссии, мигает или горит ошибка CVT. Возможные причины: старое масло, гидроблок и клапаны, датчики.\n\n🔍 Что проверить самому: Перегрев дают долгая пробуксовка в снегу, буксировка тяжёлого прицепа и резкие старты. Что значит код ошибки — в бесплатном помощнике водителя.\n\n🛠 Считаем ошибки сканером и найдём причину."}, {"k": ["марк", "toyota", "тойот", "nissan", "ниссан", "lexus", "лексус", "bmw", "бмв", "мерседес", "mercedes", "hyundai", "хендай", "хюндай", "kia", "киа", "mitsubishi", "мицубиси", "митсубиси", "honda", "хонда", "ford", "форд", "chevrolet", "шевроле", "opel", "опель", "mazda", "мазда", "audi", "ауди", "volkswagen", "фольксваген"], "t": "марки", "a": "Ремонтируем АКПП любых марок: Toyota, Nissan, Lexus, BMW, Mercedes-Benz, Volkswagen, Audi, Hyundai, Kia, Mitsubishi, Honda, Ford, Chevrolet, Opel, Mazda и другие. Расскажите, что происходит с коробкой и после чего началось — подскажем, с чего начать.", "l": null}, {"k": ["запис", "приехать", "когда можно", "график", "работаете", "во сколько"], "t": "запись", "a": "Позвоните или напишите в WhatsApp: +7 707 263 55 20 — договоримся о времени. Перед приездом обязательно позвоните.", "l": null}], "greet": "Здравствуйте! Подскажу по коробке. Напишите, что происходит с машиной и после чего началось — например, «пинается после прогрева» или «горит ошибка P0730». Или выберите:", "chips": ["Сколько стоит?", "Пинки при переключении", "Пробуксовка", "Ошибка на панели", "Вариатор", "Где вы находитесь?"], "fallback": "Понял. Расскажите, что происходит с коробкой и после чего началось (замена масла, ремонт, удар) — подскажу, с чего начать. Или отправьте вопрос сразу мастеру в WhatsApp.", "wa_btn": "📲 Отправить мастеру в WhatsApp", "wa_hello": "Здравствуйте! Пишу с сайта remont-akpp-almaty.kz.", "codes": "https://help.avtoelektrik-pro.kz/kody/{code}/?utm_source=remont-akpp-almaty.kz&utm_medium=referral&utm_campaign=sites&utm_content=remont-akpp-almaty.kz", "code_txt": "Расшифровка и что проверить самому — в бесплатном помощнике водителя. Код показывает направление поиска, а не всегда неисправную деталь — точную причину найдём на диагностике."};

  var openers=document.querySelectorAll('.pbot-open'), panel=document.getElementById('pbotPanel'),
      log=document.getElementById('pbotLog'), inp=document.getElementById('pbotInput'),
      sendBtn=document.getElementById('pbotSend'), mic=document.getElementById('pbotMic'),
      closeBtn=document.getElementById('pbotClose');
  if(!openers.length||!panel) return;
  var WA=(window.__SITE_WA||"77072635520"), started=false;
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

  /* код ошибки в тексте («P0730», «р0741», «U0101») → расшифровка в бесплатном помощнике водителя + заявка мастеру */
  function codeReply(t){
    var m=(t||'').toUpperCase().replace(/Р/g,'P').replace(/У/g,'U').match(/(?:^|[^A-Z0-9])([PUBC])\s?-?([0-9][0-9A-F]{3})(?![0-9A-Z])/);
    if(!m||!C.codes) return false; var code=m[1]+m[2];
    addBot('Код '+code+(/^P0[7-9]|^P1[7-9]|^P27/.test(code)?' — это по коробке передач.':' — код ошибки.')+' '+C.code_txt);
    linkBtn('🔎 '+code+' — расшифровка и что проверить самому',C.codes.replace('{code}',code.toLowerCase()));
    waBtn(t,'код '+code); return true;
  }
  function chips(items){var wrap=el('pbot-chips');items.forEach(function(it){var b=document.createElement('button');b.type='button';b.className='pbot-chip';b.textContent=it;b.addEventListener('click',function(){userSay(it);});wrap.appendChild(b);});log.appendChild(wrap);toBottom();}
  function respond(t){
    if(codeReply(t)) return;
    var m=match(t);
    if(m){addBot(m.a);if(m.l)linkBtn(m.l[1]+' →',m.l[0]);waBtn(t,m.t);}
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
