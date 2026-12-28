/* Tahun anggaran yang dibuka, satu pilihan untuk semua aplikasi Meja Kerja. Dimuat paling awal di tiap halaman.
   2026 berjalan persis seperti biasa. Tahun lain: tiap permintaan ke server membawa penanda tahun, dan simpanan di perangkat dipisah per tahun. */
(function(){
 var L=[2026,2027],AWAL=2026,K='mj_tahun',SP=window.Storage&&Storage.prototype,G=SP&&SP.getItem,P=SP&&SP.setItem,H=SP&&SP.removeItem;
 function baca(){var t=NaN;try{t=+G.call(localStorage,K)}catch(e){}return L.indexOf(t)<0?AWAL:t}
 var T=baca();
 /* halaman yang tampil di dalam aplikasi lain mengikuti tahun aplikasi itu */
 try{if(parent!==window&&parent.MjTahun)T=parent.MjTahun.t}catch(e){}
 /* yang dipakai bersama semua tahun: sesi, nama, kop, dan aplikasi yang tidak per tahun */
 var BERSAMA=/^(mj_|mon_tok$|mon_nama$|mon_ingat$|spj-sesi-v1|nosurat|sipd|kop-dinas$|kj_as$|sppd|kelayakan|koreksi)/;
 function nk(s,k){return T!==AWAL&&s===localStorage&&!BERSAMA.test(k)?k+'@'+T:k}
 if(T!==AWAL&&SP){
  SP.getItem=function(k){return G.call(this,nk(this,String(k)))};
  SP.setItem=function(k,v){return P.call(this,nk(this,String(k)),v)};
  SP.removeItem=function(k){return H.call(this,nk(this,String(k)))}}
 var jalan=0,F=window.fetch;
 window.fetch=function(u,o){
  var a=typeof u==='string'?u:u&&u.url||'',srv=a.indexOf('.supabase.co/')>0;if(!srv)return F.apply(this,arguments);
  if(T!==AWAL){
   if(a.indexOf('/functions/v1/dpp')>0)return Promise.resolve(new Response(JSON.stringify({error:'File spreadsheet DPP hanya untuk tahun '+AWAL}),{status:200,headers:{'Content-Type':'application/json'}}));
   o=Object.assign({},o);var h=new Headers(o.headers||{});h.set('x-client-info','dpp-tahun/'+T);o.headers=h}
  jalan++;var s=function(){jalan--},r=F.call(this,u,o);r.then(s,s);return r};
 /* buka tahun lain: isian yang sedang diketik dikirim dulu, lalu halaman dimuat ulang */
 function pindah(t){if(t===T||L.indexOf(t)<0)return;
  try{document.activeElement&&document.activeElement.blur()}catch(e){}
  var m=Date.now();(function tunggu(){var d=Date.now()-m;if(d<1700||(jalan>0&&d<9000)){setTimeout(tunggu,120);return}
   try{P.call(localStorage,K,String(t))}catch(e){}
   var s=function(){location.reload()};
   if(window.caches)Promise.race([caches.delete('mk-halaman-1'),new Promise(function(r){setTimeout(r,800)})]).then(s,s);else s()})()}
 window.MjTahun={t:T,awal:AWAL,daftar:L,pindah:pindah,
  /* saat keluar atau ganti orang: simpanan semua tahun ikut dibuang */
  buang:function(k){try{H.call(localStorage,k);if(!BERSAMA.test(k))L.forEach(function(t){if(t!==AWAL)H.call(localStorage,k+'@'+t)})}catch(e){}}};
 addEventListener('pageshow',function(e){if(e.persisted&&parent===window&&baca()!==T)location.reload()});
 if(parent!==window)return;
 /* pilihan tahun di kepala halaman */
 var S=document.createElement('style');
 S.textContent='.mjth{position:relative;display:inline-flex;align-items:center;flex:none;margin:0}.mjth select{appearance:none;-webkit-appearance:none;min-height:40px;width:auto!important;min-width:0;margin:0;padding:0 28px 0 12px!important;border-radius:9px;border:1px solid #ffffff59;background:transparent none!important;color:#fff;font:700 16px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:none}'+
 '.mjth::after{content:"";position:absolute;right:12px;top:50%;width:7px;height:7px;border:solid #fff;border-width:0 2px 2px 0;transform:translateY(-70%) rotate(45deg);pointer-events:none}'+
 '.mjth.lain select{background:#fcb717 none!important;border-color:#fcb717;color:#182650}.mjth.lain::after{border-color:#182650}.mjth select:focus-visible{outline:3px solid #fcb717;outline-offset:2px}.mjth.lain select:focus-visible{outline-color:#fff}'+
 '.mjth select:disabled{opacity:.7}.brand>.mjth{margin-left:auto}@media(max-width:520px){.mjth select{padding:0 23px 0 9px!important}.mjth::after{right:9px}}@media print{.mjth{display:none}}';
 function pilihan(b,awal){if(b.querySelector('.mjth'))return;
  if(!S.parentNode)document.head.appendChild(S);
  var l=document.createElement('label'),s=document.createElement('select');l.className='mjth'+(T!==AWAL?' lain':'');s.setAttribute('aria-label','Tahun anggaran');
  L.forEach(function(t){var o=new Option(t,t);o.selected=t===T;s.add(o)});
  s.addEventListener('change',function(e){e.stopPropagation();var t=+s.value;[].forEach.call(document.querySelectorAll('.mjth select'),function(x){x.value=t;x.disabled=true});pindah(t)});
  l.appendChild(s);awal?b.insertBefore(l,b.firstChild):b.appendChild(l)}
 function pasang(){var w=document.querySelectorAll('.akx');if(!w.length)w=document.querySelectorAll('#who,header .savebox,#dash .dhb');
  if(w.length)[].forEach.call(w,function(b){pilihan(b,1)});else{var b=document.querySelector('header .brand');if(b)pilihan(b)}}
 function mulai(){pasang();new MutationObserver(pasang).observe(document.body,{childList:true,subtree:true})}
 if(document.body)mulai();else document.addEventListener('DOMContentLoaded',mulai);
})();
