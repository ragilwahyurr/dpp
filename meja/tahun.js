/* Tahun anggaran yang dibuka, satu pilihan untuk semua aplikasi Meja Kerja. Dimuat paling awal di tiap halaman.
   2026 berjalan persis seperti biasa. Tahun lain: tiap permintaan ke server membawa penanda tahun, dan simpanan di perangkat dipisah per tahun.
   Kelompok paket (Gedung atau Jaringan) memakai cara yang sama: Jaringan 2026 = 12026, Jaringan 2027 = 12027. */
(function(){
 var L=[2026,2027],AWAL=2026,K='mj_tahun',SP=window.Storage&&Storage.prototype,G=SP&&SP.getItem,P=SP&&SP.setItem,H=SP&&SP.removeItem;
 function baca(){var t=NaN;try{t=+G.call(localStorage,K)}catch(e){}return L.indexOf(t)<0?AWAL:t}
 function bacaK(){try{return G.call(localStorage,'mj_kel')==='jaringan'?'jaringan':'gedung'}catch(e){return'gedung'}}
 var T=baca(),KEL=bacaK();
 /* halaman yang tampil di dalam aplikasi lain mengikuti tahun aplikasi itu */
 try{if(parent!==window&&parent.MjTahun){T=parent.MjTahun.t;KEL=parent.MjTahun.kel||'gedung'}}catch(e){}
 var N=(KEL==='jaringan'?10000:0)+T;
 /* yang dipakai bersama semua tahun: sesi, nama, kop, dan aplikasi yang tidak per tahun */
 var BERSAMA=/^(mj_|mon_tok$|mon_nama$|mon_ingat$|spj-sesi-v1|nosurat|sipd|kop-dinas$|kj_as$|sppd|kelayakan|koreksi)/;
 function nk(s,k){return N!==AWAL&&s===localStorage&&!BERSAMA.test(k)?k+'@'+N:k}
 /* simpanan yang hanya salinan dari server: aman dibuang kapan saja karena diambil lagi saat dibutuhkan */
 var SALINAN=/^(mon_cache|spj-bawaan-v1|spj-konsultan-v1-src|paket_cache|nosurat-buku|dpp_(?:murni|perencanaan|fisik|pengawasan))(@\d+)?$/,ISIAN=/^spj-konsultan-v1(@\d+)?$/;
 /* penyimpanan perangkat penuh (di iPhone hanya 5 MB untuk semua aplikasi): buang salinan, mulai dari tahun lain, sampai muat */
 function simpan(s,k,v){try{return P.call(s,k,v)}catch(e){if(s!==localStorage)throw e;
  var A=[],i,x,sini=N!==AWAL?'@'+N:'';for(i=0;i<s.length;i++){x=s.key(i);if(x!==k&&(SALINAN.test(x)||ISIAN.test(x)))A.push(x)}
  function lain(x){return(x.split('@')[1]||'')!==sini.slice(1)?0:1}
  A.sort(function(a,b){return lain(a)-lain(b)||ISIAN.test(a)-ISIAN.test(b)});
  for(i=0;i<A.length;i++){x=A[i];if(ISIAN.test(x)){/* isian SPJ tetap disimpan, hanya daftar paketnya yang dibuang */
    try{var d=JSON.parse(G.call(s,x));if(!d||!d.src)continue;delete d.src;d=JSON.stringify(d);H.call(s,x);P.call(s,x,d)}catch(y){continue}}else H.call(s,x);
   try{return P.call(s,k,v)}catch(y){e=y}}
  throw e}}
 if(SP){SP.setItem=function(k,v){return simpan(this,nk(this,String(k)),String(v))};
  if(N!==AWAL){SP.getItem=function(k){return G.call(this,nk(this,String(k)))};
  SP.removeItem=function(k){return H.call(this,nk(this,String(k)))}}}
 if(/[?&]pd=/.test(location.search))try{var u0=new URL(location.href);u0.searchParams.delete('pd');history.replaceState(history.state,'',u0.href)}catch(e){}
 var jalan=0,ubah=0,F=window.fetch;
 /* permintaan yang hanya membaca tidak perlu ditunggu saat pindah; mengambil nomor surat dan menyimpan tetap ditunggu */
 var BACA=/\/rpc\/(?!\w*nomor_ambil)(?!\w*_set_)\w+_(ambil|tarik|buka|lihat|daftar|daftar_nama|semua|progres|ringkas|kontrak|rup|tahap|inti|sskk|bawaan|tugas|durasi|pptk|pejabat|kinerja|riwayat|status|tabel|cek|akun|dok|paket_lpse)$/;
 /* kapan terakhir ada isian yang diubah atau tombol ditekan: simpan otomatis berjalan sampai 1,5 detik sesudahnya */
 function sentuh(e){var t=e.target;if(!t||!t.closest||t.closest('.mjth,.mjkl')||t.type==='search')return;if(e.type!=='click'||t.closest('button,label,[role=button]'))ubah=Date.now()}
 ['input','change','click'].forEach(function(n){addEventListener(n,sentuh,true)});
 window.fetch=function(u,o){
  var a=typeof u==='string'?u:u&&u.url||'',srv=a.indexOf('.supabase.co/')>0;if(!srv)return F.apply(this,arguments);
  if(N!==AWAL){
   if(a.indexOf('/functions/v1/dpp')>0)return Promise.resolve(new Response(JSON.stringify({error:'File spreadsheet DPP hanya untuk paket Gedung '+AWAL}),{status:200,headers:{'Content-Type':'application/json'}}));
   o=Object.assign({},o);var h=new Headers(o.headers||{});h.set('x-client-info','dpp-tahun/'+N);o.headers=h}
  var tulis=!BACA.test(a.split('?')[0]);if(tulis)jalan++;var s=function(){if(tulis)jalan--},r=F.call(this,u,o);r.then(s,s);r.then(kelLain,function(){});return r};
 /* akun ini tidak memegang kelompok yang sedang dibuka: pindah ke kelompok satunya, atau kembali ke Meja Kerja */
 function kelLain(r){if(r.status!==400||parent!==window)return;r.clone().json().then(function(j){if(!j||j.message!=='kelompok_lain'||kelLain.x)return;kelLain.x=1;
  var u=0;try{u=+sessionStorage.getItem('mj_klp')||0;sessionStorage.setItem('mj_klp',Date.now())}catch(e){}
  if(Date.now()-u<20000)return location.replace('../meja/');
  try{P.call(localStorage,'mj_kel',KEL==='jaringan'?'gedung':'jaringan')}catch(e){}location.reload()}).catch(function(){})}
 /* buka tahun lain: isian yang sedang diketik dikirim dulu, lalu halaman dimuat ulang */
 function pindah(t,k){k=k||KEL;if((t===T&&k===KEL)||L.indexOf(t)<0)return;
  try{document.activeElement&&document.activeElement.blur()}catch(e){}
  /* tidak ada yang baru diubah: langsung pindah. Kalau ada, simpan otomatisnya ditunggu dulu */
  var m=Date.now();(function tunggu(){if(Date.now()-ubah<1700||(jalan>0&&Date.now()-m<9000)){setTimeout(tunggu,60);return}
   try{P.call(localStorage,K,String(t));P.call(localStorage,'mj_kel',k)}catch(e){}
   /* navigasi biasa, bukan muat ulang, supaya halaman diambil dari perangkat (Safari mengunduh lagi saat reload) */
   var u=new URL(location.href);u.searchParams.delete('v');u.searchParams.set('pd',Date.now().toString(36));location.replace(u.href)})()}
 window.MjTahun={t:T,kel:KEL,n:N,awal:AWAL,daftar:L,pindah:pindah,
  /* saat keluar atau ganti orang: simpanan semua tahun ikut dibuang */
  buang:function(k){try{H.call(localStorage,k);if(!BERSAMA.test(k))L.forEach(function(t){if(t!==AWAL)H.call(localStorage,k+'@'+t);H.call(localStorage,k+'@'+(10000+t))})}catch(e){}}};
 addEventListener('pageshow',function(e){if(e.persisted&&parent===window&&(baca()!==T||bacaK()!==KEL))location.reload()});
 if(parent!==window)return;
 /* pilihan tahun di kepala halaman */
 var S=document.createElement('style');
 S.textContent='.mjth{position:relative;display:inline-flex;align-items:center;flex:none;margin:0}.mjth select{appearance:none;-webkit-appearance:none;min-height:40px;width:auto!important;min-width:0;margin:0;padding:0 28px 0 12px!important;border-radius:9px;border:1px solid #ffffff59;background:transparent none!important;color:#fff;font:700 16px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:none}'+
 '.mjth::after{content:"";position:absolute;right:12px;top:50%;width:7px;height:7px;border:solid #fff;border-width:0 2px 2px 0;transform:translateY(-70%) rotate(45deg);pointer-events:none}'+
 '.mjth.lain select{background:#fcb717 none!important;border-color:#fcb717;color:#182650}.mjth.lain::after{border-color:#182650}.mjth select:focus-visible{outline:3px solid #fcb717;outline-offset:2px}.mjth.lain select:focus-visible{outline-color:#fff}'+
 '.mjth select:disabled{opacity:.7}.brand>.mjth{margin-left:auto}@media(max-width:520px){.mjth select{padding:0 23px 0 9px!important}.mjth::after{right:9px}}@media print{.mjth,.mjkl{display:none!important}}'+
 '.mjkl{display:flex;gap:4px;background:#e6ebf7;border-radius:12px;padding:4px;box-sizing:border-box}.mjkl button{flex:1;min-width:0;min-height:42px!important;margin:0;border:0!important;border-radius:9px;background:transparent!important;color:#223468!important;font:600 15px Inter,system-ui,sans-serif;padding:4px 14px;cursor:pointer;box-shadow:none}.mjkl button[aria-pressed=true]{background:#223468!important;color:#fff!important}.mjkl button:disabled{opacity:.7}.mjkl button:focus-visible{outline:3px solid #fcb717;outline-offset:2px}'+
 '.mjkb{background:#fff;border-bottom:1px solid #d3dbec;padding:8px 16px}.mjkb .mjkl{max-width:360px;margin:0 auto}';
 function pilihan(b,awal){if(b.querySelector('.mjth'))return;
  if(!S.parentNode)document.head.appendChild(S);
  var l=document.createElement('label'),s=document.createElement('select');l.className='mjth'+(T!==AWAL?' lain':'');s.setAttribute('aria-label','Tahun anggaran');
  L.forEach(function(t){var o=new Option(t,t);o.selected=t===T;s.add(o)});
  s.addEventListener('change',function(e){e.stopPropagation();var t=+s.value;[].forEach.call(document.querySelectorAll('.mjth select'),function(x){x.value=t;x.disabled=true});pindah(t)});
  l.appendChild(s);awal?b.insertBefore(l,b.firstChild):b.appendChild(l)}
 /* pilihan Gedung atau Jaringan, hanya untuk yang memegang keduanya */
 function kelompok(){var k='';try{k=G.call(localStorage,'mj_kels')||''}catch(e){}if(k.indexOf('gedung')<0||k.indexOf('jaringan')<0||document.querySelector('.mjkl'))return;
  var w=document.querySelector('[data-mjkel]'),h,d=document.createElement('div');if(!w&&/\/meja\/(index\.html)?$/.test(location.pathname))return;
  if(!w){h=document.querySelector('header.top,header.hd,body>header');if(!h||!h.parentNode)return;w=document.createElement('div');w.className='mjkb';h.nextSibling?h.parentNode.insertBefore(w,h.nextSibling):h.parentNode.appendChild(w)}
  if(!S.parentNode)document.head.appendChild(S);d.className='mjkl';d.setAttribute('role','group');d.setAttribute('aria-label','Kelompok paket');
  [['gedung','Gedung'],['jaringan','Jaringan']].forEach(function(x){var b=document.createElement('button');b.type='button';b.textContent=x[1];b.setAttribute('aria-pressed',String(x[0]===KEL));
   b.addEventListener('click',function(e){e.stopPropagation();if(x[0]===KEL)return;[].forEach.call(d.children,function(y){y.disabled=true;y.setAttribute('aria-pressed',String(y===b))});pindah(T,x[0])});d.appendChild(b)});w.appendChild(d)}
 function pasang(){kelompok();var w=document.querySelectorAll('.akx');if(!w.length)w=document.querySelectorAll('#who,header .savebox,#dash .dhb');
  if(w.length)[].forEach.call(w,function(b){pilihan(b,1)});else{var b=document.querySelector('header .brand');if(b)pilihan(b)}}
 function mulai(){pasang();new MutationObserver(pasang).observe(document.body,{childList:true,subtree:true})}
 if(document.body)mulai();else document.addEventListener('DOMContentLoaded',mulai);
})();
