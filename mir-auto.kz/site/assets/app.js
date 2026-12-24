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
    toast("\u041e\u0442\u043a\u0440\u044b\u0432\u0430\u044e WhatsApp \u2014 \u043e\u043f\u0438\u0448\u0438\u0442\u0435, \u0447\u0442\u043e \u0441\u043b\u0443\u0447\u0438\u043b\u043e\u0441\u044c, \u0438 \u0430\u0434\u0440\u0435\u0441, \u043e\u0442\u0432\u0435\u0442\u0438\u043c");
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
  var WA=(window.__SITE_WA||"77011311163"), D=null, wait=null, started=false, shown={}, X={what:'',after:'',it:null,ask:false};
  function norm(s){return (s||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();}
  function match(t){var n=norm(t),b=n.replace(/(?:^|\s)после\s.+$/,'').trim();return (b&&b!==n?match0(b):null)||match0(n);}
  function match0(n){var best=null,bs=0,bl=0;for(var i=0;i<D.items.length;i++){var it=D.items[i],sc=0,ln=0;for(var j=0;j<it.keys.length;j++){if(n.indexOf(it.keys[j])>=0){sc++;ln+=it.keys[j].length;}}if(sc>bs||(sc===bs&&sc>0&&ln>bl)){best=it;bs=sc;bl=ln;}}return best;}
  function byId(id){for(var i=0;i<D.items.length;i++)if(D.items[i].id===id)return D.items[i];return null;}
  function el(cls,txt){var d=document.createElement('div');d.className=cls;if(txt!=null)d.textContent=txt;return d;}
  function toBottom(){log.scrollTop=log.scrollHeight;}
  function addUser(t){log.appendChild(el('pbot-msg pbot-u',t));toBottom();}
  function addBot(t){if(t){var d=el('pbot-msg pbot-b',t);d.style.whiteSpace='pre-line';log.appendChild(d);toBottom();}}
  function waText(){var L=[D.wa.hello+(location.pathname!=='/'?' (стр. '+location.pathname+')':'')],R=X.r;
    if(R){var P=D.plugins.route,f=P.f,b=P.blank,nt=[X.typed?X.what:'',R.extra||''].filter(Boolean).join('; ');
      L.push(f.from+': '+(R.from||b));L.push(f.to+': '+(R.to||b));L.push(f.when+': '+(R.when||b));L.push(f.people+': '+(R.people||b));
      if(nt)L.push(f.note+': '+nt);return L.join('\n');}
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
    if(it.type==='faq'){addBot((hd?hd+'\n\n':'')+it.a+(it.m?'\n\n'+mLine(it):''));if(it.l)linkBtn(it.l[1]+' →',it.l[0]);waBtn();return;}
    var t=[];if(hd)t.push(hd);if(!hd||P.ids.indexOf(it.id)<0)t.push(D.ui.like+': '+it.title+'.');if(it.why)t.push(it.why);
    var ex=X.after&&it.after?(it.after[norm(X.after)]||''):'';if(ex)t.push(ex);
    t.push(D.ui.self+':\n'+it.self.map(function(s){return '• '+s;}).join('\n'));
    if(it.do)t.push('🛠 '+it.do);if(it.stop)t.push('🛑 '+it.stop);if(it.m)t.push(mLine(it));if(R&&P.note)t.push(P.note);
    addBot(t.join('\n\n'));if(it.svc)linkBtn('→ '+it.svc[1],it.svc[0]);waBtn();
  }
  function start(text,it,typed,R){var P=D.plugins.route;if(!R&&P&&it.type==='sym')R=routeParse(text)||{from:'',to:'',when:'',people:''};
    X={what:text,after:R?'':afterIn(text),it:it,ask:false,r:R||null,typed:!!typed};if(it.type==='sym'&&!(R?R.when:X.after))askAfter();else answer(it);}
  function setAfter(t){X.after=t;X.ask=false;if(X.it)answer(X.it);else{addBot(D.after.next);chips(D.chips);waBtn();}}
  /* плагины ниши: код ошибки (только по индексу help), этаж/метры → вышка */
  function codeReply(t){var P=D.plugins.codes;if(!P)return false;
    var m=(t||'').toUpperCase().replace(/Р/g,'P').replace(/У/g,'U').match(/(?:^|[^A-Z0-9])([PUBC])\s?-?([0-9][0-9A-F]{3})(?![0-9A-Z])/);if(!m)return false;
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
  function respond(t){
    if(X.ask){var m2=match(t);if(!m2||m2===X.it||/^после\s/.test(norm(t))){setAfter(t);return;}}
    if(codeReply(t)||heightReply(t)||routeReply(t))return;
    var it=match(t);if(it){start(t,it,1);return;}
    X={what:t,after:afterIn(t),it:null,ask:false};
    if(brand(t)){addBot(D.brand_ask);chips(D.chips);return;}
    addBot(D.fallback);waBtn();
  }
  function act(label,ref){
    if(ref==='@after'){setAfter(label);return;}
    if(ref==='after'){X={what:'',after:'',it:null,ask:false};askAfter();return;}
    var m=/^(sym|faq):(.+)$/.exec(ref||'');var it=m&&byId(m[2]);
    if(it){start(label,it);return;}respond(label);
  }
  function pick(label,ref){addUser(label);setTimeout(function(){act(label,ref);},260);}
  function userSay(t){t=(t||'').trim();if(!t||!D)return;addUser(t);inp.value='';setTimeout(function(){respond(t);},260);}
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
