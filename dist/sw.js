self.addEventListener("install",e=>e.waitUntil(caches.open("lorien-v1").then(c=>c.addAll(["/","/index.html"]))));
self.addEventListener("fetch",e=>{if(e.request.method==="GET")e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{const c=x.clone();caches.open("lorien-v1").then(z=>z.put(e.request,c));return x}).catch(()=>caches.match("/"))))});
