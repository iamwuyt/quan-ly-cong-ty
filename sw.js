/* Service worker tối giản: luôn lấy trang mới nhất từ mạng (bỏ qua bộ nhớ đệm của trình duyệt), chỉ giữ bản trang để mở khi mất mạng. */
var C="qlct-shell-v3";
self.addEventListener("install",function(e){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
  var r=e.request;
  if(r.method!=="GET"||r.mode!=="navigate")return;
  e.respondWith(fetch(r.url,{cache:"no-store",credentials:"same-origin"}).then(function(x){var c=x.clone();caches.open(C).then(function(h){h.put("/",c)});return x}).catch(function(){return caches.match("/")}));
});
self.addEventListener("notificationclick",function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(l){
    for(var i=0;i<l.length;i++){if("focus" in l[i])return l[i].focus()}
    if(self.clients.openWindow)return self.clients.openWindow("/");
  }));
});
