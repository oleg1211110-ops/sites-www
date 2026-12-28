/* avtoelektrik-pro.kz — «Поделиться» в подвале: свои ссылки, без чужих скриптов; делится текущей страницей */
(function(){
  var box=document.querySelector('footer .share'); if(!box)return;
  var btn=box.querySelector('.share-btn'), pnl=box.querySelector('.share-panel');
  var c=document.querySelector('link[rel="canonical"]'), url=(c&&c.href)||location.href.split('#')[0];
  var og=document.querySelector('meta[property="og:title"]'), ttl=((og&&og.content)||document.title||'').trim();
  var E=encodeURIComponent, u=E(url), t=E(ttl);
  /* в сообщении только ссылка (21.12.2026): заголовок и описание мессенджер строит сам по og-тегам — раньше заголовок шёл текстом и ещё раз в карточке.
     Заголовок остаётся только в теме письма (у почты карточки нет). */
  var L={whatsapp:'https://wa.me/?text='+u, telegram:'https://t.me/share/url?url='+u,
    facebook:'https://www.facebook.com/sharer/sharer.php?u='+u, vk:'https://vk.com/share.php?url='+u,
    max:'https://max.ru/:share?text='+u, ok:'https://connect.ok.ru/offer?url='+u, email:'mailto:?subject='+t+'&body='+u};
  var as=box.querySelectorAll('a[data-m]');
  for(var i=0;i<as.length;i++){ var h=L[as[i].getAttribute('data-m')]; if(h)as[i].href=h; }
  if(navigator.share){ var mo=box.querySelector('[data-m="more"]'); if(mo)mo.hidden=false; }
  function ga(m){ try{ if(typeof gtag==='function')gtag('event','share',{method:m,content_type:'page',item_id:location.pathname}); }catch(e){} }
  function isOpen(){ return box.classList.contains('open'); }
  /* набор под страну читателя: в России WhatsApp и Facebook закрыты, вместо них MAX и ОК; смотрим только при первом открытии */
  var kto=0;
  function strana(){ if(kto)return; kto=1; var z=''; try{ z=Intl.DateTimeFormat().resolvedOptions().timeZone||''; }catch(e){}
    if(/^(Europe\/(Moscow|Kaliningrad|Samara|Saratov|Volgograd|Ulyanovsk|Astrakhan|Kirov|Simferopol)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Novokuznetsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Khandyga|Vladivostok|Ust-Nera|Magadan|Sakhalin|Srednekolymsk|Kamchatka|Anadyr))$/.test(z))[['max',0],['ok',0],['whatsapp',1],['facebook',1]].forEach(function(x){ var a=box.querySelector('[data-m="'+x[0]+'"]'); if(a)a.hidden=!!x[1]; }); }
  function set(o){
    if(o)strana();
    box.classList.toggle('open',o); btn.setAttribute('aria-expanded',o?'true':'false');
    if(o)setTimeout(function(){ var r=pnl.getBoundingClientRect(), d=r.bottom-(innerHeight-(innerWidth<768?128:16)); if(d>0)scrollBy({top:d,behavior:'smooth'}); },320);
  }
  btn.addEventListener('click',function(){ set(!isOpen()); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&isOpen()){ set(false); btn.focus(); } });
  document.addEventListener('click',function(e){ if(isOpen()&&!box.contains(e.target))set(false); });
  function copy(a){
    var lb=a.querySelector('.l'), old=lb.textContent;
    function ok(){ a.classList.add('done'); lb.textContent='Скопировано'; setTimeout(function(){ a.classList.remove('done'); lb.textContent=old; },2000); }
    function fb(){ var ta=document.createElement('textarea'); ta.value=url; ta.setAttribute('readonly',''); ta.style.cssText='position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta); ta.select(); try{ if(document.execCommand('copy'))ok(); }catch(e){} document.body.removeChild(ta); }
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(url).then(ok,fb); else fb();
  }
  box.addEventListener('click',function(e){
    var a=e.target.closest?e.target.closest('a[data-m]'):null; if(!a)return;
    var m=a.getAttribute('data-m');
    if(m==='copy'){ e.preventDefault(); copy(a); ga('copy_link'); }
    else if(m==='more'){ e.preventDefault(); if(navigator.share)navigator.share({url:url}).then(function(){ ga('system'); },function(){}); }
    else ga(m);
  });
})();
