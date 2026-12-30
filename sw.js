const C='michinori-app',F=['./','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),base=new URL(self.registration.scope);
  if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
  if(e.request.method==='POST'&&u.pathname.endsWith('/share')){e.respondWith((async()=>{try{const d=await e.request.formData(),c=await caches.open('michinori-share');let i=0;for(const f of d.getAll('files'))if(f&&f.size!=null)await c.put(new URL('shared-'+Date.now()+'-'+(i++),base).href,new Response(f,{headers:{'content-type':f.type||'','x-name':encodeURIComponent(f.name||'photo.jpg')}}))}catch(x){}return Response.redirect(new URL('./?shared=1',base).href,303)})());return}
  if(e.request.method!=='GET')return;
  const key=e.request.mode==='navigate'?base.href:e.request;
  // まず保存済みの版で開き、裏で新しい版を取りに行く
  e.respondWith((async()=>{const c=await caches.open(C),hit=await c.match(key),net=fetch(e.request.mode==='navigate'?base.href:e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net})())});
