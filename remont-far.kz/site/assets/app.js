(function(){
var YM=null,EV={call:"phone",wa:"whatsapp",tg:"telegram",lead:"lead"};
function goal(n){try{if(typeof window.gtag==='function')window.gtag('event',n);if(YM&&typeof window.ym==='function')window.ym(YM,'reachGoal',n);if(window.dataLayer&&window.dataLayer.push)window.dataLayer.push({event:'mk_'+n});}catch(e){}}
var mb=document.querySelector('.mk-header__burger'),mm=document.getElementById('mk-menu'),ms=document.querySelector('.mk-header__scrim'),mc=document.querySelector('.mk-header__close'),root=document.documentElement;
function mopen(){if(!mm)return;root.style.setProperty('--mk-sbw',Math.max(0,window.innerWidth-root.clientWidth)+'px');mm.hidden=false;if(ms)ms.hidden=false;root.classList.add('has-modal-open');if(mb)mb.setAttribute('aria-expanded','true');}
function mclose(){if(mm)mm.hidden=true;if(ms)ms.hidden=true;root.classList.remove('has-modal-open');if(mb)mb.setAttribute('aria-expanded','false');}
if(mb)mb.addEventListener('click',mopen);if(mc)mc.addEventListener('click',mclose);if(ms)ms.addEventListener('click',mclose);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&mm&&!mm.hidden)mclose();});
if(mm)mm.addEventListener('click',function(e){if(e.target.closest('a'))mclose();});
var hdr=document.querySelector('.mk-header');
if(hdr){var osc=function(){hdr.classList.toggle('is-scrolled',window.scrollY>8);};window.addEventListener('scroll',osc,{passive:true});osc();}
var ov=null;
function zoom(src){if(!ov){ov=document.createElement('div');ov.className='mk-zoom';ov.innerHTML='<img alt="">';ov.addEventListener('click',function(){ov.classList.remove('is-open');});document.body.appendChild(ov);}ov.firstChild.src=src;ov.classList.add('is-open');}
document.addEventListener('click',function(e){
var a=e.target.closest&&e.target.closest('a[href]');
if(a){var h=a.getAttribute('href')||'';
if(/^\/img\/.+\.(webp|png|jpe?g)$/i.test(h)){e.preventDefault();zoom(h);return;}
if(h.indexOf('tel:')===0)goal(EV.call);else if(/wa\.me|whatsapp\.com/.test(h))goal(EV.wa);else if(/t\.me\//.test(h))goal(EV.tg);return;}
var img=e.target.closest&&e.target.closest('.mk-article__content img,.mk-hero__banner img,.mk-gallery img');
if(img&&!img.closest('a')&&img.getAttribute('src'))zoom(img.getAttribute('src'));
});
if(document.body.getAttribute('data-lead')==='1'&&location.search.indexOf('err=1')===-1)goal(EV.lead);
})();
