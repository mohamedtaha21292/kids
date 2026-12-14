/* عالمي الصغير — service worker */
var SHELL_CACHE='kids-shell-v1';
var AUDIO_CACHE='kids-audio-v1';
var SHELL_FILES=['./','./index.html'];

self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL_CACHE).then(function(c){
    return c.addAll(SHELL_FILES);
  }).catch(function(){}));
});

self.addEventListener('activate',function(e){
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET'){return;}
  var url;
  try{url=new URL(req.url);}catch(err){return;}
  if(url.origin!==self.location.origin){
    /* تلاوات القرآن من الشبكة الخارجية */
    e.respondWith(
      caches.open(AUDIO_CACHE).then(function(c){
        return c.match(req,{ignoreVary:true}).then(function(hit){
          return hit||fetch(req);
        });
      }).catch(function(){return fetch(req);})
    );
    return;
  }
  /* نفس الموقع: من الكاش الأول، وبعدين الشبكة */
  e.respondWith(
    caches.match(req,{ignoreSearch:true}).then(function(hit){
      if(hit){return hit;}
      return fetch(req).then(function(resp){
        if(resp&&resp.ok&&resp.type==='basic'){
          var copy=resp.clone();
          caches.open(SHELL_CACHE).then(function(c){c.put(req,copy);});
        }
        return resp;
      }).catch(function(){
        return caches.match('./index.html').then(function(r){return r||caches.match('./');});
      });
    })
  );
});
