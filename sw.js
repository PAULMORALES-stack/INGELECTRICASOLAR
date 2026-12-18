// Funcionamiento sin internet: la app se guarda en el dispositivo y se actualiza en segundo plano.
const VERSION="calcsolar-v3";   // subir al cambiar archivos de la app
const APP=["./","./index.html","./plataforma.js","./vendor/jspdf.umd.min.js","./manifest.webmanifest",
  "./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(VERSION).then(c=>c.addAll(APP)).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
// Responde desde el dispositivo y, si hay internet, trae la versión nueva para la próxima vez (también las fuentes de Google)
self.addEventListener("fetch",e=>{
  const req=e.request; if(req.method!=="GET") return;
  e.respondWith(caches.open(VERSION).then(async c=>{
    const guardado=await c.match(req,{ignoreSearch:req.mode==="navigate"});
    const red=fetch(req).then(r=>{ if(r&&(r.ok||r.type==="opaque")) c.put(req,r.clone()); return r; }).catch(()=>null);
    if(guardado){ e.waitUntil(red); return guardado; }
    const r=await red; if(r) return r;
    if(req.mode==="navigate") return c.match("./index.html");
    return new Response("",{status:504,statusText:"Sin conexión"});
  }));
});
