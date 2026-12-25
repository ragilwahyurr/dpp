/* Penyimpan halaman Meja Kerja: aplikasi terbuka dari perangkat, lalu diperbarui di latar.
   Hanya berkas halaman (HTML, JS, ikon, huruf). Data dari server tidak pernah disimpan di sini. */
const C='mk-halaman-1',LUAR=/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)\//,DASAR=new URL('./',self.location).href;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('mk-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
const bersih=u=>{const x=new URL(u);x.search='';x.hash='';if(x.pathname.endsWith('/index.html'))x.pathname=x.pathname.slice(0,-10);return x.href};
const layak=r=>r&&r.ok&&!r.redirected&&r.type!=='opaque';
async function simpan(kunci,r){const c=await caches.open(C);
 if(kunci.includes('?')&&kunci.startsWith(DASAR)){const p=new URL(kunci).pathname;for(const q of await c.keys()){const u=new URL(q.url);if(u.pathname===p&&q.url!==kunci&&u.search)await c.delete(q)}}
 await c.put(kunci,r)}
/* ambil versi terbaru di latar; beri tahu halaman bila isinya berubah */
async function segarkan(kunci,lama){const r=await fetch(kunci,{cache:'no-cache',credentials:'same-origin'});if(!layak(r))return r;
 const tanda=x=>x.headers.get('etag')||x.headers.get('last-modified')||'',beda=lama&&tanda(lama)&&tanda(r)&&tanda(lama).replace(/^W\//,'')!==tanda(r).replace(/^W\//,'');
 await simpan(kunci,r.clone());if(beda)for(const c of await self.clients.matchAll({type:'window'}))if(bersih(c.url)===kunci)c.postMessage({t:'halaman-baru'});return r}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=q.url;
 if(LUAR.test(u)){e.respondWith((async()=>{const c=await caches.open(C),a=await c.match(u);if(a)return a;
  try{const r=await fetch(u,{mode:'cors',credentials:'omit'});if(layak(r))await c.put(u,r.clone());return r}catch(x){return fetch(q)}})());return}
 if(!u.startsWith(DASAR)||u.endsWith('/sw.js'))return;const s=new URL(u).searchParams;
 const hal=q.mode==='navigate'||s.has('cek');
 if(hal){const k=bersih(u);
  /* pemeriksa versi dan "Muat ulang" selalu meminta ke jaringan dulu */
  if(s.has('cek')||s.has('v')||q.cache==='reload'){e.respondWith((async()=>{try{const r=await fetch(q);if(layak(r))e.waitUntil(simpan(k,r.clone()));return r}catch(x){if(s.has('cek'))throw x;return(await caches.match(k))||Response.error()}})());return}
  e.respondWith((async()=>{const a=await caches.match(k);if(a){e.waitUntil(segarkan(k,a.clone()).catch(()=>{}));return a}
   const r=await fetch(q);if(layak(r))e.waitUntil(simpan(k,r.clone()));return r})());return}
 e.respondWith((async()=>{const a=await caches.match(u);if(a){if(!s.has('v'))e.waitUntil(segarkan(u,null).catch(()=>{}));return a}
  const r=await fetch(q);if(layak(r))e.waitUntil(simpan(u,r.clone()));return r})())});
