/* mir-auto.kz — лёгкие интерактивы сайта услуг: симптомы, калькулятор, помощник, формы → WhatsApp (движок site_new + site_shop). */
(function(){
'use strict';
var WA=(window.__SITE_WA||"77011311163"), TEL=(window.__SITE_TEL||"+77011311163");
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
    toast("\u041e\u0442\u043a\u0440\u044b\u0432\u0430\u044e WhatsApp \u2014 \u043e\u043f\u0438\u0448\u0438\u0442\u0435, \u0447\u0442\u043e \u0441\u043b\u0443\u0447\u0438\u043b\u043e\u0441\u044c, \u0438 \u0430\u0434\u0440\u0435\u0441, \u043e\u0442\u0432\u0435\u0442\u0438\u043c");
    f.reset();
  });
});
function toast(m){var t=$('#toast'); if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t);} t.textContent=m;t.classList.add('on');setTimeout(function(){t.classList.remove('on');},3200);}

/* внешние ссылки (другой домен) — открывать в новой вкладке, чтобы не терять сайт (совет Сергея, 24.11) */
document.querySelectorAll('a[href]').forEach(function(a){try{var u=new URL(a.href,location.href);if((u.protocol==='http:'||u.protocol==='https:')&&u.host!==location.host){a.target='_blank';a.rel='noopener noreferrer';}}catch(e){}});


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
var C={"kb": [{"k": ["цен", "стоим", "сколько стоит", "почем", "прайс"], "t": "цена", "a": "Вскрытие авто — от 7 000 ₸, замена замков — от 5 000 ₸. Точная цена зависит от марки и года авто, типа замка, что открываем, сложности и времени вызова. Сообщите марку — назовём стоимость до начала работы.", "l": null}, {"k": ["замерз замок", "замок замерз", "примерз", "не открывается на мороз", "замерзла двер", "дверь замерз", "личинка замерз"], "t": "замёрз замок", "a": "Зимой часто замерзают личинка замка, механизм двери и уплотнители. Не лейте горячую воду и не дёргайте дверь с силой. Приедем и откроем аккуратно. Если дело в севшем аккумуляторе — откроем и поможем завести.\n\n📞 Мастер — Альмахан: +7 701 911 69 11", "l": ["/vskrytie-avto-zimoj-astana", "Вскрытие зимой"], "w": "77019116911"}, {"k": ["ключи в", "ключ в салон", "ключ в машин", "оставил ключ", "забыл ключ", "ключи остал", "захлопн", "закрыл", "не могу попасть", "открыть машин", "открыть авто", "вскры", "медвежат", "багажник", "не открывается двер", "дверь не открыва"], "t": "Ключи в машине", "l": ["/vskrytie-avto-astana", "Вскрытие авто"], "a": "Дверь захлопнулась, а ключ остался в салоне или багажнике. Бывает, машина закрывается сама — от центрального замка или севшего аккумулятора.\n\n🔍 Что проверить самому: Проверьте все двери и багажник, вспомните про запасной ключ. Если в машине ребёнок или животное и им плохо — сразу звоните 112.\n\n🛠 Откроем замок инструментом, без повреждений, после того как вы подтвердите право на машину. Вскрытие — от 7 000 ₸.\n\n📞 Мастер — Альмахан: +7 701 911 69 11", "w": "77019116911"}, {"k": ["сел акк", "сел батар", "акб сел", "сел акб", "аккумулятор сел", "разрядил", "разряжен", "прикур", "не крутит", "щелкает", "щелчк", "дохлый акк", "слабый акк"], "t": "Сел аккумулятор", "l": ["/prikurit-i-zavesti-avto-astana", "Прикурить авто"], "a": "Ночь на морозе, забытые фары или регистратор — и стартер молчит или только щёлкает, панель тускнеет.\n\n🔍 Что проверить самому: Выключите всё лишнее и проверьте, держатся ли клеммы. Если есть мультиметр: меньше 12 В — батарее не хватит на пуск.\n\n🛠 Прикурим от пускового устройства, 12 и 24 В, — от 5 000 ₸. Если батарея садится снова, найдём, куда уходит заряд.\n\n📞 Мастер — Альмахан: +7 701 911 69 11", "w": "77019116911"}, {"k": ["мороз", "холод", "загуст", "солярк", "отогр", "замерз дизел", "парафин", "застыл"], "t": "Не заводится в мороз", "l": ["/otogrev-gruzovyh-avto-astana", "Отогрев авто"], "a": "При −25…−35 °C густеет масло, у дизеля — топливо, а аккумулятор отдаёт меньше тока.\n\n🔍 Что проверить самому: Не крутите стартер дольше 10 секунд, делайте паузы. Если у дизеля в баке летнее топливо, поможет только отогрев.\n\n🛠 Отогреем двигатель, топливную систему и аккумулятор с выездом, затем запустим.\n\n📞 Мастер — Альмахан: +7 701 911 69 11", "w": "77019116911"}, {"k": ["иммобил", "иммо", "не видит ключ", "ключ не видит", "чип ключ", "чипа", "метк", "сразу глохн", "глохнет сразу", "стартер крутит", "значок ключ", "мигает ключ"], "t": "Не видит ключ", "l": ["/remont-immobilaizera", "Ремонт иммобилайзера"], "a": "Стартер крутит, а мотор не схватывает, или заводится и сразу глохнет; мигает значок ключа — машина не узнала чип.\n\n🔍 Что проверить самому: Попробуйте запасной ключ, замените батарейку брелока, приложите ключ вплотную к кнопке Start.\n\n🛠 Проверим ключ, антенну и блок, восстановим запуск. Отключаем, только если восстановить нельзя.\n\n📞 Мастер — Макс: +7 701 131 11 63", "w": "77011311163"}, {"k": ["check", "чек", "ошибк", "сканер", "диагност", "значок двигат", "горит двигат", "энджин"], "t": "Горит Check", "l": ["/kompyuternaya-diagnostika-astana", "Компьютерная диагностика"], "a": "Блок управления записал ошибку: датчик, подсос воздуха, зажигание или проводка.\n\n🔍 Что проверить самому: Горит ровно, а машина едет как обычно, — не откладывайте надолго. Мигает или пропала тяга — далеко не уезжайте.\n\n🛠 Прочитаем ошибки всех блоков, посмотрим живые параметры и найдём причину, а не просто сотрём код.\n\n📞 Мастер — Макс: +7 701 131 11 63", "w": "77011311163"}, {"k": ["электрик", "проводк", "утечк", "садится", "предохранит", "не горит", "не горят", "стеклоподъем", "поворотник", "фары не", "печка не", "замыкан", "обрыв", "магнитол"], "t": "Не работает электрика", "l": ["/avtoelektrik-astana", "Автоэлектрик"], "a": "Не горят фары или поворотники, молчит печка или стеклоподъёмник, аккумулятор садится на стоянке.\n\n🔍 Что проверить самому: Проверьте предохранитель этой цепи по схеме на крышке блока и не осталось ли что-то включённым.\n\n🛠 Найдём обрыв, замыкание или утечку тока замерами и починим проводку.\n\n📞 Мастер — Макс: +7 701 131 11 63", "w": "77011311163"}, {"k": ["генератор", "не заряжа", "значок аккум", "лампа аккум", "значок батар", "лампа батар", "горит аккум", "горит батар", "стартер", "бендикс", "ремень генер"], "t": "Горит значок батареи", "l": ["/remont-startera-i-generatora-astana", "Стартер и генератор"], "a": "Генератор не заряжает (ремень, щётки, регулятор напряжения) или стартер щёлкает при заряженной батарее.\n\n🔍 Что проверить самому: На работающем моторе на клеммах должно быть 13,8–14,5 В. Меньше — зарядки нет, машина едет на запасе батареи.\n\n🛠 Проверим стартер и генератор под нагрузкой и отремонтируем.\n\n📞 Мастер — Макс: +7 701 131 11 63", "w": "77011311163"}, {"k": ["эбу", "блок управлен", "мозги", "нет связи", "компьютер машин", "прошив", "заглох", "блок двигат"], "t": "Заглох, нет связи с ЭБУ", "l": ["/remont-ebu-astana", "Ремонт ЭБУ"], "a": "Двигатель заглох и не заводится, сканер не видит блок, или ошибки посыпались разом — после прикуривания, сварки, мойки мотора.\n\n🔍 Что проверить самому: Проверьте предохранители питания ЭБУ и «массу» двигателя. Блок не вскрывайте и не сушите феном.\n\n🛠 Проверим питание и проводку блока, затем отремонтируем плату или заменим блок с адаптацией.\n\n📞 Мастер — Макс: +7 701 131 11 63", "w": "77011311163"}, {"k": ["автономк", "автономн", "webasto", "вебаст", "eberspacher", "эберш", "планар", "отопител", "гидроник", "hydronic", "airtronic"], "t": "Не греет автономка", "l": ["/autonomyrepair-astana", "Ремонт автономки"], "a": "Автономный отопитель не запускается, дымит или выключается с ошибкой.\n\n🔍 Что проверить самому: Проверьте заряд аккумулятора и топливо в баке: при низком напряжении отопитель не стартует.\n\n🛠 Найдём причину, почистим и отремонтируем Webasto, Eberspächer, Планар — от 50 000 ₸.\n\n📞 Мастер — Макс: +7 701 131 11 63", "w": "77011311163"}, {"k": ["замена замк", "заменить замок", "поменять замок", "личинк", "сломал замок", "сломался замок", "замок сломал", "заклин", "ключ не поворач", "ключ сломал", "замок двер", "дверной замок", "потерял ключ", "потеря ключ", "ручка двер", "ручку двер"], "t": "замена замка", "a": "Заменим или отремонтируем замок и личинку: ключ не поворачивается, заедает, сломался в замке, потеряны ключи или нужно повысить безопасность. Замена замков — от 5 000 ₸, срочный выезд.\n\n📞 Мастер — Альмахан: +7 701 911 69 11", "l": ["/zamena-zamka", "Замена замков"], "w": "77019116911"}, {"k": ["не завод", "не запуска", "не схватыва"], "t": "не заводится", "a": "Сначала поймите, что происходит, когда поворачиваете ключ. Стартер не крутит или щёлкает — чаще всего сел аккумулятор, его можно прикурить. Стартер крутит, а мотор не схватывает — иммобилайзер, топливо или мороз. В сильный мороз густеют масло и солярка — тогда нужен отогрев. По шагам — на странице «Машина не заводится».", "l": ["/ne-zavoditsya-mashina-astana", "Машина не заводится"]}, {"k": ["грузов", "тягач", "спецтехник", "камаз", "фура", "фуры", "автобус"], "t": "грузовой автоэлектрик", "a": "Грузовой автоэлектрик с выездом: диагностика, проводка, ЭБУ, стартер и генератор, системы зажигания и подогрева, автономки. Работаем с грузовиками, автобусами, тягачами и спецтехникой. Опишите технику и неисправность.\n\n📞 Мастер — Макс: +7 701 131 11 63", "l": ["/avtoelektrik-po-gruzovym", "Грузовой автоэлектрик"], "w": "77011311163"}, {"k": ["круглосут", "ночью", "срочно", "сегодня", "как быстро", "успеете", "сколько ехать", "24/7", "быстро приед"], "t": "срочность", "a": "Работаем круглосуточно, 24/7, выезжаем по всей Астане и пригородам, обычно приезжаем за 15–30 минут. Напишите адрес и что случилось — выедем.", "l": null}, {"k": ["район", "пригород", "левый берег", "правый берег", "куда выезж", "выезжаете"], "t": "районы", "a": "Выезжаем во все районы Астаны и пригороды: Есильский, Алматинский, Байконурский, Сарыаркинский и другие. Напишите адрес — приедем.", "l": null}], "greet": "Здравствуйте! Подскажу по вашей ситуации с авто. Напишите, что случилось — например, «ключи в машине», «не заводится в мороз» или «горит Check». Или выберите:", "chips": ["Ключи в машине", "Не заводится", "Горит Check", "Иммобилайзер", "Ремонт ЭБУ", "Сколько стоит?"], "fallback": "Понял. Напишите, что случилось, марку авто и адрес — приедем за 15–30 минут. Или отправьте заявку сразу в WhatsApp.", "wa_btn": "📲 Отправить в WhatsApp", "wa_hello": "Здравствуйте! Пишу с сайта mir-auto.kz.", "codes": "", "code_txt": ""};

  var openers=document.querySelectorAll('.pbot-open'), panel=document.getElementById('pbotPanel'),
      log=document.getElementById('pbotLog'), inp=document.getElementById('pbotInput'),
      sendBtn=document.getElementById('pbotSend'), mic=document.getElementById('pbotMic'),
      closeBtn=document.getElementById('pbotClose');
  if(!openers.length||!panel) return;
  var WA=(window.__SITE_WA||"77011311163"), started=false;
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
    if(m){addBot(m.a);if(m.l)linkBtn(m.l[1]+' →',m.l[0]);var _w=WA;if(m.w)WA=m.w;waBtn(t,m.t);WA=_w;}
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
