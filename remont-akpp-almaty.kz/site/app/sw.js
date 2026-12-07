/* remont-akpp-almaty.kz — лёгкое приложение: офлайн-кэш (область /app/). Версия меняется сама при каждой новой сборке приложения. */
var V='remont-akpp-almaty.kz-app-4dbb0b4a90', SHELL=["/app/", "/manifest.webmanifest", "/assets/icon-192.png", "/assets/icon-512.png", "/assets/icon-maskable.png", "/assets/fonts/manrope-cyrillic-wght-normal.woff2", "/assets/fonts/manrope-latin-wght-normal.woff2", "/assets/fonts/golos-text-400-cyrillic.woff2", "/assets/fonts/golos-text-400-latin.woff2"];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL.map(function(u){return new Request(u,{cache:'reload'});}));}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V&&k.indexOf('-app-')>0;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  var r=e.request; if(r.method!=='GET')return;
  var u=new URL(r.url); if(u.origin!==location.origin)return;               /* счётчики и WhatsApp — мимо кэша */
  var nav=r.mode==='navigate'&&u.pathname.indexOf('/app/')===0;
  if(!nav&&SHELL.indexOf(u.pathname)>=0){                                    /* значки и шрифты — сначала кэш */
    e.respondWith(caches.match(u.pathname).then(function(m){return m||fetch(r);}));return;}
  e.respondWith(fetch(r).then(function(res){
    if(res&&res.ok&&(nav||u.pathname.indexOf('/app/')===0)){var cp=res.clone();caches.open(V).then(function(c){c.put(nav?'/app/':r,cp);});}
    return res;
  }).catch(function(){return caches.match(nav?'/app/':r).then(function(m){return m||caches.match('/app/');});}));
});
