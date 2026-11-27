/* mk-freeze — универсальное бургер-меню (строит своё из пунктов меню), фон-картинки, скролл вверх */
(function(){
  'use strict';
  window.t389_scrollToTop=function(){try{window.scrollTo({top:0,behavior:'smooth'});}catch(e){window.scrollTo(0,0);}};
  function closeAll(){
    var p=document.querySelectorAll('.mk-mobile-menu.mk-open');
    for(var i=0;i<p.length;i++){p[i].classList.remove('mk-open');}
    var b=document.querySelectorAll('.t-menuburger-opened');
    for(var j=0;j<b.length;j++){b[j].classList.remove('t-menuburger-opened');}
    document.documentElement.classList.remove('mk-lock');
    if(document.body)document.body.classList.remove('mk-lock');
  }
  function collect(nav){
    var sel='a.t-menu__link-item,a[class*="menu__link-item"]';
    var links=nav?nav.querySelectorAll(sel):null;
    if(!links||!links.length)links=document.querySelectorAll(sel);
    if((!links||!links.length)&&nav)links=nav.querySelectorAll('a[href]');
    var out=[],seen={};
    for(var i=0;i<links.length;i++){
      var a=links[i],href=a.getAttribute('href'),txt=(a.textContent||'').replace(/\s+/g,' ').trim();
      if(!txt||!href)continue;var k=href+'|'+txt;if(seen[k])continue;seen[k]=1;out.push(a);
    }
    return out;
  }
  function panelFor(burger){
    if(burger._mkpanel)return burger._mkpanel;
    var nav=burger.closest('[data-menu="yes"]')||burger.closest('[id^="nav"]')||document;
    var panel=document.createElement('div');panel.className='mk-mobile-menu';
    var close=document.createElement('button');close.type='button';close.className='mk-mobile-menu__close';
    close.setAttribute('aria-label','Закрыть меню');close.innerHTML='&times;';
    close.addEventListener('click',function(e){e.preventDefault();closeAll();});
    panel.appendChild(close);
    var navEl=document.createElement('nav');navEl.className='mk-mobile-menu__nav';
    var links=collect(nav);
    for(var i=0;i<links.length;i++){
      var a=document.createElement('a');a.className='mk-mobile-menu__link';
      a.setAttribute('href',links[i].getAttribute('href'));
      a.textContent=(links[i].textContent||'').replace(/\s+/g,' ').trim();
      a.addEventListener('click',function(){closeAll();});
      navEl.appendChild(a);
    }
    panel.appendChild(navEl);document.body.appendChild(panel);burger._mkpanel=panel;return panel;
  }
  function wire(burger){
    burger.addEventListener('click',function(ev){
      ev.preventDefault();
      var willOpen=!burger.classList.contains('t-menuburger-opened');
      closeAll();
      if(willOpen){
        burger.classList.add('t-menuburger-opened');
        panelFor(burger).classList.add('mk-open');
        document.documentElement.classList.add('mk-lock');
        if(document.body)document.body.classList.add('mk-lock');
      }
    });
  }
  function ready(fn){if(document.readyState!=='loading'){fn();}else{document.addEventListener('DOMContentLoaded',fn);}}
  ready(function(){
    var burgers=document.querySelectorAll('.t-menuburger');
    for(var i=0;i<burgers.length;i++){wire(burgers[i]);}
    var els=document.querySelectorAll('[data-original]');
    for(var k=0;k<els.length;k++){var el=els[k],u=el.getAttribute('data-original');if(!u)continue;
      if(el.tagName==='IMG'){if(!el.getAttribute('src')||el.getAttribute('src').indexOf('data:')===0){el.setAttribute('src',u);}}
      else{el.style.backgroundImage="url('"+u+"')";if(!el.style.backgroundSize)el.style.backgroundSize='cover';}}
  });
})();
