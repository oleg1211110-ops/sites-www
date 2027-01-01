window.PBOT_YAZ=function(log,ver){
  'use strict';
  var L='',J={},T={},SAID={};
  function otp(s){for(var x=5381,i=0;i<s.length;i++)x=(x*33^s.charCodeAt(i))>>>0;return x;}
  function get(f){
    if(!J[f])J[f]=Promise.race([fetch('/assets/znaniya/l/'+f+'.json?v='+ver).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){for(var k in d)T[f.slice(0,2)+k]=d[k];}).catch(function(){}),
      new Promise(function(ok){setTimeout(ok,4000);})]).then(function(){J[f].ok=1;});
    return J[f];
  }
  function n(s){return T[L+otp(s).toString(36)];}
  function ln(s){
    var p=/^[^0-9A-Za-zА-Яа-яЁё«"(]*/.exec(s)[0],x=s.slice(p.length).replace(/\s+$/,''),m,r;if(!/[А-Яа-яЁё]/.test(x))return s;
    if((m=/^(Совет автоэлектрика|Грузовик): /.exec(x))){r=ln(x.slice(m[0].length));return r==null?null:p+n(m[1])+': '+r;}
    r=n(x);if(r==null&&/:$/.test(x)){r=n(x.slice(0,-1));if(r!=null)r+=':';}if(r==null)r=n(x.charAt(0).toUpperCase()+x.slice(1));
    return r==null?null:p+r;
  }
  function tx(s){var o=String(s).split('\n').map(ln);return o.indexOf(null)<0?o.join('\n'):null;}
  function obr(){
    if(!L||!J[L]||!J[L].ok)return;var a=log.children,k=a.length,g=[],b=[],x=[];
    while(k--){g.unshift(a[k]);if(/pbot-u/.test(a[k].className))break;}
    if(!g.length||g[0].yzn||!/pbot-u/.test(g[0].className))return;
    g.forEach(function(e){if(/pbot-b/.test(e.className)){if(!e.yz)b.push([e,tx(e.textContent)]);}else if(/pbot-(u|wa|lnk)/.test(e.className))x.push(e);else x.push.apply(x,e.querySelectorAll('.pbot-chip,.pbot-ps-q'));});
    if(b.some(function(y){return y[1]==null;})){
      g[0].yzn=1;if(SAID[L]||!g[1])return;SAID[L]=1;
      var d=document.createElement('div'),l=document.createElement('a'),en=L==='en';d.className='pbot-msg pbot-b';d.yz=1;
      d.textContent=en?'This answer is in Russian. The same assistant speaks English in our app:':'Бұл жауап орысша. Қазақша көмекші — қолданбада:';
      l.className='pbot-lnk';l.target='_blank';l.rel='noopener';l.href='https://help.avtoelektrik-pro.kz/'+L+'.html';l.textContent=en?'Open the assistant in English':'Көмекшіні қазақша ашу';
      log.insertBefore(d,g[1]);log.insertBefore(l,g[1]);return;
    }
    b.forEach(function(y){y[0].textContent=y[1];y[0].yz=1;});
    x.forEach(function(e){if(e.yz)return;var s=tx(e.textContent);if(s!=null&&s!==e.textContent)e.textContent=s;e.yz=1;});
  }
  new MutationObserver(obr).observe(log,{childList:true,subtree:true});
  return {
    yaz:function(l,t,nb){if(!l){if(L&&/[а-яё]/i.test(t)&&(L==='en'||t.trim().split(/\s+/).length>2||nb&&/(^|[^а-яё])(не\s+[а-яё]+т(ся)?|[а-яё]{2,}(ит|ает|еет|ует|ют|[хс]нет|[еи]тся))(?![а-яё])/i.test(t))&&(nb||tx(t)==null))L='';return Promise.resolve();}L=l;return get(l).then(obr);},
    zhdi:function(id,f){if(!L)return 0;var s=L+'/'+otp(id)%64,p=get(s);if(p.ok)return 0;p.then(f);return 1;}
  };
};
