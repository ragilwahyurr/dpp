/* Bilah "Meja Kerja" di atas tiap aplikasi. Hanya muncul bila pengguna masuk lewat Meja Kerja. */
(function(){
 var t=null;try{t=localStorage.getItem('mj_tok')}catch(e){}
 if(!t||document.querySelector('.ke-meja'))return;
 var asal=new URL('./',document.currentScript.src).href;
 var s=document.createElement('style');
 s.textContent='.bilah-meja{position:relative;background:#182650;padding:0 max(16px,calc(50vw - 552px))}'+
 '.ke-meja{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 10px 0 0;color:#fff;font:600 15px/1.2 Inter,system-ui,sans-serif;text-decoration:none;letter-spacing:0;text-transform:none}'+
 '.ke-meja:hover{text-decoration:underline}.ke-meja:focus-visible{outline:3px solid #fcb717;outline-offset:-3px}.ke-meja svg{flex:none}'+
 'body:has(#login:not([hidden])) .bilah-meja{z-index:2147483000}@media print{.bilah-meja{display:none!important}}';
 document.head.appendChild(s);
 var n=document.createElement('div');n.className='bilah-meja';n.setAttribute('role','navigation');n.setAttribute('aria-label','Meja Kerja');
 n.innerHTML='<a class="ke-meja"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fcb717" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Kembali ke Meja Kerja</a>';
 n.firstChild.href=asal;
 /* tunggu simpan otomatis selesai sebelum pindah (Kontrak & SPJ) */
 var tunggu=false;
 n.firstChild.onclick=function(e){
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();if(tunggu)return;tunggu=true;
  var l=this,lab=l.lastChild,teks=lab.nodeValue,x=document.activeElement;if(x&&x!==l&&x.blur)x.blur();
  var mulai=Date.now();
  (function cek(){setTimeout(function(){
   var st=document.getElementById('st'),s=st?st.textContent:'';
   if(/^Menyimpan/.test(s)&&Date.now()-mulai<6000){lab.nodeValue='Menyimpan dulu…';return cek()}
   if(/^(Menyimpan|Gagal menyimpan|Belum disimpan)/.test(s)&&!confirm('Isian terakhir belum tersimpan. Tetap kembali ke Meja Kerja?')){tunggu=false;lab.nodeValue=teks;return}
   location.href=asal},120)})()};
 addEventListener('pageshow',function(e){if(e.persisted){tunggu=false;n.firstChild.lastChild.nodeValue='Kembali ke Meja Kerja'}});
 function atas(){if(document.body.firstElementChild!==n)document.body.insertBefore(n,document.body.firstChild)}
 atas();var o=new MutationObserver(atas);o.observe(document.body,{childList:true});setTimeout(function(){o.disconnect()},15000);
})();
