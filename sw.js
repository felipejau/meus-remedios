const C='remedios-v5',F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
const dn=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
function readData(){return new Promise(res=>{try{const r=indexedDB.open('remedios',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');
  r.onsuccess=()=>{const g=r.result.transaction('kv').objectStore('kv').get('data');g.onsuccess=()=>res(g.result);g.onerror=()=>res(null)};r.onerror=()=>res(null)}catch(e){res(null)}})}
self.addEventListener('periodicsync',e=>{if(e.tag==='check-meds')e.waitUntil((async()=>{
  const S=await readData();if(!S)return;const d=dn();
  for(const m of S.meds){if(m.active===false)continue;const daily=Math.max(.5,m.perDay*m.perDose),lim=m.alert||S.cfg.alert;
    const pills=Math.max(0,m.pills-Math.max(0,d-m.last)*daily),dl=Math.floor(pills/daily+1e-9);
    if(dl<=lim&&m.notified!==d)await self.registration.showNotification('💊 Hora de comprar: '+m.name,
      {body:dl<=0?'Acabou o estoque.':`Restam ${dl} dia${dl>1?'s':''} de remédio.`,icon:'icon-192.png',badge:'icon-192.png',tag:'med-'+m.id,vibrate:[500,200,500,200,500,200,900],requireInteraction:true,renotify:true})}})())});
self.addEventListener('notificationclick',e=>{e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./index.html')))});
