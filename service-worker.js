const CACHE='streettracker-v2';
const SHELL=new URL('./index.html',self.location).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);const fresh=await fetch(SHELL,{cache:'reload'});if(!fresh.ok)throw Error('App shell unavailable');await cache.put(SHELL,fresh);await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('streettracker-')&&name!==CACHE)await caches.delete(name);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||event.request.mode!=='navigate'||!event.request.url.startsWith(new URL('./',self.location).href))return;
  event.respondWith((async()=>{try{const response=await fetch(event.request,{cache:'no-cache'});if(response.ok){const cache=await caches.open(CACHE);await cache.put(SHELL,response.clone())}return response}catch(e){const cached=await caches.match(SHELL);if(cached)return cached;throw e}})());
});
