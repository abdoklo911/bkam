var CACHE="bkam-v2";
var SHELL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener("fetch",function(e){
  var r=e.request;
  if(r.method!=="GET") return;
  var u=new URL(r.url);
  if(u.origin!==self.location.origin) return;
  if(r.mode==="navigate"){
    e.respondWith(fetch(r).then(function(res){
      var copy=res.clone();
      caches.open(CACHE).then(function(c){c.put("./index.html",copy)});
      return res;
    }).catch(function(){ return caches.match("./index.html").then(function(m){ return m||caches.match("./"); }); }));
    return;
  }
  e.respondWith(caches.match(r).then(function(m){ return m || fetch(r); }));
});
