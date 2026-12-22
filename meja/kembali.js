/* muat daftar pilihan bertema terang */
(function(){if(window.__ddTerang)return;var s=document.createElement('script');s.src=new URL('pilihan.js?v=1',document.currentScript.src).href;(document.head||document.documentElement).appendChild(s)})();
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
 s.textContent='.bilah-meja{position:relative;background:#182650;padding:0 max(16px,calc(50vw - 552px))}'+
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
 function pergi(l){if(tunggu)return;tunggu=true;
  var lab=l.lastChild,teks=lab.nodeValue,x=document.activeElement;if(x&&x!==l&&x.blur)x.blur();
  var mulai=Date.now();
  (function cek(){setTimeout(function(){
   var st=document.getElementById('st'),s=st?st.textContent:'';
   if(/^Menyimpan/.test(s)&&Date.now()-mulai<6000){lab.nodeValue='Menyimpan dulu…';return cek()}
   if(/^(Menyimpan|Gagal menyimpan|Belum disimpan)/.test(s)&&!confirm('Isian terakhir belum tersimpan. Tetap kembali ke Meja Kerja?')){tunggu=false;lab.nodeValue=teks;return}
   location.href=asal},120)})()}
 addEventListener('pageshow',function(e){if(e.persisted){tunggu=false;n.firstChild.lastChild.nodeValue=K;ganti()}});
 function atas(){if(document.body.firstElementChild!==n)document.body.insertBefore(n,document.body.firstChild)}
 atas();var o=new MutationObserver(atas);o.observe(document.body,{childList:true});setTimeout(function(){o.disconnect()},15000);
})();
