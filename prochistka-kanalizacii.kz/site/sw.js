/* prochistka-kanalizacii.kz — простой офлайн-кэш оболочки */
var V='proch-ast-v1';
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(V).then(function(c){return c.addAll(['/','/assets/app.js','/manifest.webmanifest']);}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V;}).map(function(k){return caches.delete(k);}));}));self.clients.claim();});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET'||e.request.headers.has('range')||e.request.destination==='audio'||e.request.destination==='video')return; /* видео и звук — мимо кэша: Safari просит их кусками (206) */
  e.respondWith(fetch(e.request).then(function(r){var cp=r.clone();caches.open(V).then(function(c){c.put(e.request,cp);});return r;}).catch(function(){return caches.match(e.request).then(function(m){return m||caches.match('/');});}));
});
