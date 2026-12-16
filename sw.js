// Casts : fonctionnement hors connexion de la version web / installée (PWA)
const C="casts-v1";
const SHELL=["./","cover-radio.svg","manifest.webmanifest","icon-192.png","icon-512.png","icon-light-192.png","icon-light-512.png","logo-vgr.png","logo-shp.png","cover-paradox.jpg","cover-paradox-shp.jpg","cover-paradox-thumb.jpg"];
const EXT=/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|images\.unsplash\.com|www\.gstatic\.com\/firebasejs)/;
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("casts-")&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
const put=(k,r)=>{if(r.status===200){const x=r.clone();caches.open(C).then(c=>c.put(k,x)).catch(()=>{})}return r};
const ext=u=>caches.match(u,{ignoreVary:true}).then(h=>h||fetch(u,{mode:"cors",credentials:"omit"}).then(r=>put(u,r)));
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET")return;
 if(EXT.test(q.url))return e.respondWith(ext(q.url));
 const u=new URL(q.url);if(u.origin!==location.origin||!u.href.startsWith(registration.scope)||u.searchParams.has("t")||/\/textes\//.test(u.pathname))return; // textes : gérés par IndexedDB
 const nav=q.mode==="navigate",key=nav?"./":q;
 // réseau d'abord (toujours à jour), copie locale si pas de réseau ou réseau trop lent
 const net=fetch(q).then(r=>put(key,r)),loc=()=>caches.match(key,{ignoreSearch:true});
 e.respondWith(new Promise((ok,ko)=>{const t=setTimeout(()=>loc().then(h=>h&&ok(h)),4000);
  net.then(r=>{clearTimeout(t);ok(r)},err=>{clearTimeout(t);loc().then(h=>h?ok(h):ko(err))})}))});
self.addEventListener("message",e=>{const l=e.data&&e.data.cache;if(l)e.waitUntil(Promise.all(l.filter(u=>EXT.test(u)).map(u=>ext(u).catch(()=>{}))))});
