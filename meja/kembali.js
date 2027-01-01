/* Halaman disimpan di perangkat supaya terbuka seketika, dan perpindahan antar aplikasi halus */
(function(){
 var s=document.createElement('style');s.textContent='@view-transition{navigation:auto}::view-transition-old(root),::view-transition-new(root){animation-duration:.16s}button,a,select,label,summary{touch-action:manipulation;-webkit-tap-highlight-color:transparent}@media(prefers-reduced-motion:no-preference){button:not(:disabled):active{opacity:.75}}@media(prefers-reduced-motion:reduce){::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}}';document.head.appendChild(s);
 if(!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol))return;
 var u=new URL('../sw.js',document.currentScript.src).href,t0=Date.now(),sentuh=false;
 ['pointerdown','keydown'].forEach(function(n){addEventListener(n,function(){sentuh=true},{once:true,capture:true})});
 navigator.serviceWorker.register(u).catch(function(){});
 /* aplikasi yang punya pemeriksa versi sendiri memuat ulang sendiri */
 navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.t==='halaman-baru'&&!window.SPJ_BUILD&&!window.MON_BUILD&&!window.SN_BUILD&&!sentuh&&Date.now()-t0<8000)location.reload()});
})();
/* muat daftar pilihan bertema terang */
(function(){if(window.__ddTerang)return;var s=document.createElement('script');s.src=new URL('pilihan.js?v=2',document.currentScript.src).href;(document.head||document.documentElement).appendChild(s)})();
/* Isian uang: titik ribuan otomatis saat mengetik, berlaku di semua aplikasi Meja Kerja.
   Hanya untuk isian nominal yang dikenali (Rp); aplikasi tetap membaca angkanya tanpa titik. */
(function(){
 var SEL='.rp input,input[data-rp],input[data-nilai],input[data-uang],#iHps,#pPagu,#pHps,input[data-af="nilai"],input[data-k="nilai"]';
 function ok(x){return x instanceof HTMLInputElement&&x.type!=='password'&&x.type!=='number'&&x.type!=='date'&&x.matches(SEL)}
 function fm(d){return d?d.replace(/\B(?=(\d{3})+(?!\d))/g,'.'):''}
 document.addEventListener('input',function(e){var x=e.target;if(!ok(x))return;
  var v=x.value,pos=x.selectionStart==null?v.length:x.selectionStart,dl=v.slice(0,pos).replace(/\D/g,'').length;
  var f=fm(v.replace(/\D/g,'').replace(/^0+(?=\d)/,'').slice(0,15));if(f===v)return;x.value=f;
  var i=0,c=0;while(i<f.length&&c<dl){if(/\d/.test(f.charAt(i)))c++;i++}
  try{x.setSelectionRange(i,i)}catch(er){}},true);
 /* nilai awal yang masih tanpa titik ikut dirapikan */
 function rapi(r){var L=(r||document).querySelectorAll?(r||document).querySelectorAll(SEL):[];for(var k=0;k<L.length;k++){var x=L[k];if(ok(x)&&/^\d{4,}$/.test(x.value)&&x!==document.activeElement)x.value=fm(x.value)}}
 function mulai(){rapi();var t=0;new MutationObserver(function(){if(t)return;t=requestAnimationFrame(function(){t=0;rapi()})}).observe(document.body,{childList:true,subtree:true})}
 if(document.body)mulai();else document.addEventListener('DOMContentLoaded',mulai);
})();
/* Jalan kembali ke Meja Kerja dari tiap aplikasi. Tombol Keluar selalu menjadi Kembali ke Meja Kerja; bilah atas di aplikasi lain hanya bila masuk lewat Meja Kerja.
   - Aplikasi yang punya tombol Keluar: tombol itu menjadi "Kembali ke Meja Kerja"; bilah hanya tampil di layar masuk.
     Tombol Ganti PIN disembunyikan, karena PIN diatur dari Meja Kerja.
   - Aplikasi lain: bilah tipis di paling atas. */
(function(){
 var t=null;try{t=localStorage.getItem('mj_tok')}catch(e){}
 var punya=/\/(spj|kerja|monitoring|surat)\/(index\.html)?$/.test(location.pathname);
 /* aplikasi yang punya tombol Keluar selalu diarahkan ke Meja Kerja; aplikasi lain hanya bila masuk lewat Meja Kerja */
 if((!t&&!punya)||document.querySelector('.ke-meja'))return;
 var asal=new URL('./',document.currentScript.src).href;
 var s=document.createElement('style');
 s.textContent='header .brand b,header .brand h1{font-family:Inter,system-ui,sans-serif!important;font-weight:800;text-transform:uppercase;letter-spacing:.01em}.bilah-meja{position:relative;background:#182650;padding:0 max(16px,calc(50vw - 552px))}'+
 '.ke-meja{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 10px 0 0;color:#fff;font:600 15px/1.2 Inter,system-ui,sans-serif;text-decoration:none;letter-spacing:0;text-transform:none}'+
 '.ke-meja:hover{text-decoration:underline}.ke-meja:focus-visible{outline:3px solid #fcb717;outline-offset:-3px}.ke-meja svg{flex:none}'+
 '@media(max-width:520px){.punya-keluar .who>#aku{flex-basis:100%}}.punya-keluar :is(#ubPin,#bPin,#gPin){display:none!important}.punya-keluar .bilah-meja{display:none}body.punya-keluar:has(#fLogin,#masuk:not([hidden]),#login:not([hidden])) .bilah-meja{display:block;z-index:2147483000}@media print{.bilah-meja{display:none!important}}';
 document.head.appendChild(s);
 var n=document.createElement('div');n.className='bilah-meja';n.setAttribute('role','navigation');n.setAttribute('aria-label','Meja Kerja');
 n.innerHTML='<a class="ke-meja"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fcb717" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Kembali ke Meja Kerja</a>';
 n.firstChild.href=asal;
 /* tunggu simpan otomatis selesai sebelum pindah (Kontrak & SPJ) */
 var tunggu=false,K='Kembali ke Meja Kerja',T='#ubOut,#bOut,#out';
 function ganti(){var b=document.querySelector(T);if(b)b.textContent=K}
 if(/\/(spj|kerja|monitoring|surat)\/(index\.html)?$/.test(location.pathname)){
  document.body.classList.add('punya-keluar');document.addEventListener('DOMContentLoaded',ganti);
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest(T);if(!b)return;e.preventDefault();e.stopImmediatePropagation();pergi(b)},true)}
 n.firstChild.onclick=function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();pergi(this)};
 /* ke: alamat aplikasi lain (kosong = Meja Kerja); gerak: transisi sebelum halaman berganti */
 window.keMejaKerja=function(l,ke,gerak){pergi(l,ke,gerak)};
 function pergi(l,ke,gerak){if(tunggu)return;tunggu=true;
  var lab=l.nodeType===3?l:l.lastChild,teks=lab.nodeValue,x=document.activeElement;if(x&&x!==l&&x.blur)x.blur();
  var mulai=Date.now();
  (function cek(){setTimeout(function(){
   var st=document.getElementById('st'),s=st?st.textContent:'';
   if(/^Menyimpan/.test(s)&&Date.now()-mulai<6000){lab.nodeValue='Menyimpan dulu…';return cek()}
   if(/^(Menyimpan|Gagal menyimpan|Belum disimpan)/.test(s)&&!confirm('Isian terakhir belum tersimpan. '+(ke?'Tetap pindah aplikasi?':'Tetap kembali ke Meja Kerja?'))){tunggu=false;lab.nodeValue=teks;return}
   lab.nodeValue=teks;var go=function(){location.href=ke||asal};gerak?gerak(go):go()},120)})()}
 addEventListener('pageshow',function(e){if(e.persisted){tunggu=false;n.firstChild.lastChild.nodeValue=K;ganti()}});
 function atas(){if(document.body.firstElementChild!==n)document.body.insertBefore(n,document.body.firstChild)}
 atas();var o=new MutationObserver(atas);o.observe(document.body,{childList:true});setTimeout(function(){o.disconnect()},15000);
})();
/* Satu PIN: layar masuk Kontrak & SPJ, Tim Teknis, Monitoring, dan Nomor Surat diarahkan ke Meja Kerja (?ke=<aplikasi>),
   yang langsung membuka aplikasi itu lagi. Login lama hanya untuk yang belum aktif di Meja Kerja. */
(function(){
 var m=/\/(spj|kerja|monitoring|surat)\/(index\.html)?$/.exec(location.pathname);if(!m)return;
 var tuju=new URL('./?ke='+m[1],document.currentScript.src).href,F='#fLogin,#lgForm,#fM',J='mj_alih_'+m[1];
 var s=document.createElement('style');
 s.textContent='.mj-satu{font-family:Inter,system-ui,sans-serif}.mj-satu.lepas{background:#fff;border:1px solid #d5def0;border-radius:16px;padding:22px 18px;margin-bottom:14px}'+
 '.lgc>.mj-satu{padding:20px 22px 12px}'+
 '.mj-satu h2{margin:0 0 4px;font-size:20px;color:#0f1e3d}.mj-satu h2::before{display:none!important}.mj-satu p{margin:0 0 14px;font-size:14px;line-height:1.5;color:#55658a}'+
 '.mj-satu a{display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:10px;background:#fcb717;color:#182650;font-weight:700;font-size:16px;text-decoration:none}'+
 '.mj-satu button{display:block;width:100%;min-height:44px;margin-top:8px;border:0;background:none;box-shadow:none;color:#223468;font:500 14px Inter,system-ui,sans-serif;text-decoration:underline;cursor:pointer}'+
 '.mj-satu a:focus-visible,.mj-satu button:focus-visible{outline:3px solid #223468;outline-offset:2px}form.mj-tutup{display:none!important}';
 document.head.appendChild(s);
 ['mon_ingat','spj-sesi-v1-ingat'].forEach(function(k){try{localStorage.removeItem(k)}catch(e){}}); /* PIN yang dulu tersimpan */
 function cek(){var f=document.querySelector(F);if(!f||f.dataset.mj||f.closest('[hidden]'))return;f.dataset.mj=1;
  var t=null,a=0;try{t=localStorage.getItem('mj_tok');a=+sessionStorage.getItem(J)||0}catch(e){}
  if(t&&Date.now()-a>30000){try{sessionStorage.setItem(J,Date.now());f.classList.add('mj-tutup');location.replace(tuju);return}catch(e){}}
  var d=document.createElement('div');d.className='mj-satu'+(f.classList.contains('card')?' lepas':'');
  d.innerHTML='<h2>Masuk lewat Meja Kerja</h2><p>Cukup satu PIN untuk membuka semua aplikasi Anda.</p><a>Masuk dengan PIN Meja Kerja</a><button type="button" aria-expanded="false">Belum punya akses Meja Kerja?</button>';
  d.querySelector('a').href=tuju;f.classList.add('mj-tutup');f.parentNode.insertBefore(d,f);
  d.querySelector('button').onclick=function(){this.setAttribute('aria-expanded',f.classList.toggle('mj-tutup')?'false':'true')};
  /* judul "Masuk" bawaan kartu Nomor Surat tidak perlu dobel */
  if(f.id==='fM')[].forEach.call(f.parentNode.children,function(x){if(x!==d&&x!==f&&/^(H2|P)$/.test(x.tagName))x.style.display='none'})}
 function mulai(){cek();new MutationObserver(cek).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})}
 if(document.body)mulai();else document.addEventListener('DOMContentLoaded',mulai);
})();

/* Paket yang dipilih di daftar "Perlu tindakan" dititipkan di sini, lalu aplikasi tujuan langsung membukanya (berlaku 60 detik, sekali pakai) */
(function(){var sudah=false;
 /* halaman kadang memuat ulang dirinya sesaat setelah terbuka (ada versi baru); titipannya dipakai sekali lagi supaya tetap sampai di paketnya */
 try{var n=performance.getEntriesByType('navigation')[0],u=JSON.parse(sessionStorage.getItem('mj_ulang')||'null');sessionStorage.removeItem('mj_ulang');
  if(u&&Date.now()-u.at<15000&&!sessionStorage.getItem('mj_buka')&&u.h===location.pathname&&(n&&n.type==='reload'||/[?&]v=/.test(location.search)))sessionStorage.setItem('mj_buka',JSON.stringify(Object.assign(u.t,{at:Date.now(),lagi:1})))}catch(e){}
 window.mjTitip=function(app,ambil){try{if(sudah)return null;var t=JSON.parse(sessionStorage.getItem('mj_buka')||'null');if(!t||t.app!==app||Date.now()-t.at>60000)return null;
  if(ambil){sudah=true;sessionStorage.removeItem('mj_buka');if(!t.lagi)sessionStorage.setItem('mj_ulang',JSON.stringify({h:location.pathname,at:Date.now(),t:t}))}return t}catch(e){return null}}})();
/* Pindah aplikasi membawa paket: nama paket disamakan dulu (tanpa kata perencanaan/pengawasan, tanda baca, dan nol di RT/RW) */
window.mjKunci=function(s){return String(s||'').toLowerCase().replace(/pengawsan/g,'pengawasan').replace(/\b(rt|rw)[.\s]*0*(\d)/g,'$1$2').replace(/[^a-z0-9]/g,'').replace(/^(perencanaan|pengawasan)+/,'')};
/* paket yang terakhir dibuka orang ini, supaya tetap bisa dibawa dari halaman yang tidak sedang membuka paket (berlaku 1 jam, per tahun dan kelompok) */
window.mjIngat=function(nama,mode){try{/* aplikasi yang tidak membedakan jenis: jenis semula dipertahankan untuk paket yang sama */if(nama&&!mode){var o=JSON.parse(sessionStorage.getItem('mj_paket')||'null');if(o&&mjKunci(o.nama)===mjKunci(nama))mode=o.mode}if(nama)sessionStorage.setItem('mj_paket',JSON.stringify({nama:String(nama),mode:mode||'fsk',at:Date.now(),th:window.MjTahun?MjTahun.n:2026}));else sessionStorage.removeItem('mj_paket')}catch(e){}};
window.mjBawaan=function(){try{var h=window.mjPaket&&mjPaket();if(h&&h.nama)mjIngat(h.nama,h.mode)}catch(e){}try{var p=JSON.parse(sessionStorage.getItem('mj_paket')||'null');return p&&Date.now()-p.at<36e5&&p.th===(window.MjTahun?MjTahun.n:2026)?p:null}catch(e){return null}};
window.mjKabar=function(t){var e=document.createElement('div');e.setAttribute('role','status');e.textContent=t;e.style.cssText='position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483500;width:max-content;max-width:calc(100vw - 32px);background:#182650;color:#fff;border-radius:12px;padding:12px 16px;font:500 14.5px/1.45 Inter,system-ui,sans-serif;box-shadow:0 10px 30px #0f1e3d55';document.body.appendChild(e);setTimeout(function(){e.remove()},5000)};
window.mjTakAda=function(t){if(t&&t.nama)mjKabar('Paket “'+t.nama+'” belum ada di aplikasi ini.')};
