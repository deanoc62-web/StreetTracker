const CACHE='streettracker-v34-r2';
const ROOT=new URL('./',self.location).href;
const SHELL=new URL('index.html',ROOT).href;
const ASSETS=['manifest.webmanifest','icon-192.png','icon-512.png'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll([SHELL,...ASSETS].map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('streettracker-')&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(ROOT))return;
  const url=new URL(req.url);
  const asset=ASSETS.find(a=>new URL(a).pathname===url.pathname);
  if(req.mode==='navigate'){
    event.respondWith((async()=>{
      try{const r=await fetch(req,{cache:'no-cache'});if(r.ok){const c=await caches.open(CACHE);await c.put(SHELL,r.clone())}return r}
      catch(e){const r=await caches.match(SHELL);if(r)return r;throw e}
    })());
  }else if(asset){
    event.respondWith((async()=>{try{const r=await fetch(req,{cache:"no-cache"});if(r.ok){const c=await caches.open(CACHE);await c.put(asset,r.clone())}return r}catch(e){const r=await caches.match(asset);if(r)return r;throw e}})());
  }
});
