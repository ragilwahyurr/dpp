/* Menu akun (lingkaran inisial) yang sama di semua aplikasi Meja Kerja: nama, tombol khusus aplikasi, Ganti PIN, dan Keluar.
   Ganti PIN dan Keluar dikerjakan Meja Kerja, supaya berlaku untuk semua aplikasi sekaligus. */
(function(){
 var S=document.createElement('style');
 S.textContent='.akx{position:relative;display:inline-flex;gap:8px;align-items:center;margin-left:auto;flex:none}.akx[hidden],.akx .akn[hidden]{display:none!important}'+
 '.akx .mk{display:inline-flex;align-items:center;justify-content:center;width:auto;min-width:0;height:auto;min-height:42px;margin:0;padding:0 13px;border-radius:10px;border:1px solid #ffffff55;background:#ffffff14;color:#fff;font:600 14px/1.2 Inter,system-ui,sans-serif;text-decoration:none;text-transform:none;letter-spacing:0;white-space:nowrap;cursor:pointer;box-shadow:none}.akx .mk:hover{background:#ffffff26}.akx .mk.pri{background:#fcb717;border-color:#fcb717;color:#182650}'+
 '.akx .akb{position:relative;width:42px;min-width:42px;height:42px;min-height:42px;margin:0;padding:0;border-radius:50%;border:1px solid #ffffff55;background:#3b4f8a;color:#fff;font:700 14px/1 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:none}.akx .akb.putus::after{content:"";position:absolute;right:0;top:0;width:11px;height:11px;border-radius:50%;background:#e5484d;border:2px solid #223468}'+
 '.akx :is(.mk,.akb):focus-visible{outline:3px solid #fcb717;outline-offset:2px}'+
 '.akx .akn{position:absolute;right:0;top:calc(100% + 10px);z-index:9000;width:min(290px,calc(100vw - 24px));background:#fff;border:1px solid #d3dbec;border-radius:14px;box-shadow:0 14px 40px #0f1e3d44;padding:14px;display:grid;gap:8px;text-align:left;font-family:Inter,system-ui,sans-serif;letter-spacing:0;text-transform:none}'+
 '.akx .akn>div{padding:0 2px 4px}.akx .akn>div b{display:block!important;font:700 15.5px/1.35 Inter,system-ui,sans-serif!important;color:#1b2a4e;text-transform:none!important;letter-spacing:0!important}.akx .akn>div small{display:block!important;font:400 13px/1.4 Inter,system-ui,sans-serif;color:#55658a;margin-top:1px;opacity:1}.akx .akn>div small.b{color:#b3261e;font-weight:600}'+
 '.akx .akn button,.akl.keluar{display:flex;align-items:center;justify-content:flex-start;width:100%;min-height:46px;height:auto;margin:0;padding:0 14px;border:1px solid #d3dbec;border-radius:10px;background:#fff;color:#223468;font:600 15px/1.25 Inter,system-ui,sans-serif;text-align:left;cursor:pointer;box-shadow:none}.akx .akn button:hover{background:#f4f6fb}.akx .akn button.keluar,.akl.keluar{color:#b3261e!important}.akx .akn button:focus-visible{outline:3px solid #223468;outline-offset:1px}.akx .akn button[hidden]{display:none}'+
 'header .brand:has(.akx) img{flex:none}.akx .mjth{margin:0!important}body.ada-akun .bilah-meja:not(:has(#mn)){display:none!important}@media(max-width:759px){.bilah-meja .akx{order:1}.bilah-meja:has(.akx) #jd{order:2}}@media(max-width:560px){header:has(.akx) :is(.brand p,.brand small,.in>div>small):not(.akx *),header:has(>.akx)>div>p{display:none!important}header:has(.akx) :is(.brand h1,.brand b,.in>div>b):not(.akx *),header:has(>.akx)>div>h1{font-size:15px!important;line-height:1.2!important;margin:0!important;letter-spacing:0!important}header:has(.akx) :is(.brand,.in){gap:9px!important}header:has(.akx) :is(.brand img,img.mark,#hlogo){width:38px!important;height:38px!important}header.top .row1:has(>.akx){flex-wrap:nowrap}'+
 'header.top:has(.savebox .akx) .brand b{font-size:0!important}header.top:has(.savebox .akx) .brand b::after{content:"Kontrak & SPJ";font-size:15px}header.top .savebox:has(.akx){flex-wrap:wrap;justify-content:flex-end;gap:4px 8px}header.top .savebox:has(.akx) #st{order:3;flex:1 0 100%;text-align:right;position:static}body.st-ok header.top .savebox:has(.akx) #st{display:none}.akx{gap:6px}.akx .mk{padding:0 10px}.akx .hlebar{display:none}}@media(min-width:561px){.akx .hhp{display:none!important}}@media print{.akx{display:none!important}}';
 document.head.appendChild(S);
 function inisial(n){return String(n||'').replace(/,.*/,'').replace(/^(\s*(Ir|H|Hj|Drs?|Dra)\.\s*)+/i,'').trim().split(/\s+/).slice(0,2).map(function(x){return x[0]||''}).join('').toUpperCase()||'–'}
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.appendChild(document.createTextNode(x));return e}
 /* o: {nama, jabatan, meja: fungsi ke Meja Kerja (kosong di Meja Kerja), luar/isi: [{t,f,ada,hp}], pin, keluar, status} */
 function buat(o){
  var d=el('span','akx'),b=el('button','akb',inisial(o.nama)),n=el('div','akn'),k=el('div');b.type='button';b.setAttribute('aria-label','Menu akun '+o.nama);b.setAttribute('aria-haspopup','true');b.setAttribute('aria-expanded','false');n.hidden=true;
  k.appendChild(el('b','',o.nama));if(o.jabatan)k.appendChild(el('small','',o.jabatan));var st=el('small','b','');k.appendChild(st);n.appendChild(k);
  var P=[];
  function tb(x,w,c){var e=el('button',c||'',x.t);e.type='button';e.onclick=function(){buka(false);x.f(e)};w.appendChild(e);P.push([e,x]);return e}
  (o.luar||[]).forEach(function(x){tb(x,d,'mk'+(x.pri?' pri':'')+(x.hp?' hlebar':''));if(x.hp)tb(x,n,'hhp')});
  if(o.meja){var m=el('a','mk');m.href=o.asal;m.setAttribute('aria-label','Kembali ke Meja Kerja');m.appendChild(document.createTextNode('‹ Meja'));var l=el('span','hlebar','\u00a0Kerja');m.appendChild(l);m.onclick=function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();o.meja(m)};d.appendChild(m)}
  (o.isi||[]).forEach(function(x){tb(x,n)});if(o.pin)tb({t:'Ganti PIN',f:o.pin},n);if(o.keluar)tb({t:'Keluar',f:o.keluar},n,'keluar');
  d.appendChild(b);d.appendChild(n);
  function buka(v){if(v){P.forEach(function(p){if(p[1].ada)p[0].hidden=!p[1].ada()});var s=o.status&&o.status();st.textContent=s||'';st.hidden=!s}n.hidden=!v;b.setAttribute('aria-expanded',String(v))}
  b.onclick=function(e){e.stopPropagation();buka(n.hidden)};
  document.addEventListener('click',function(e){if(!n.hidden&&!n.contains(e.target))buka(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!n.hidden){buka(false);b.focus()}});
  d.segar=function(){P.forEach(function(p){if(p[1].ada&&p[0].parentNode===d){var h=!p[1].ada();if(p[0].hidden!==h)p[0].hidden=h}});b.classList.toggle('putus',!!(o.status&&o.status()))};d.segar();return d}
 window.AkunMenu={buat:buat,inisial:inisial};
 var A=location.pathname.match(/\/(spj|kerja|monitoring|surat|kontrak|sskk|paket|koreksi|sppd|kelayakan|sipd|arsip)\/(index\.html|jaringan\.html)?$/);if(!A||parent!==window)return;A=A[1];
 function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
 if(!ls('mj_tok'))return;var aku=null;try{aku=JSON.parse(ls('mj_aku')).a}catch(e){}if(!aku||!aku.nama)return;
 var asal=new URL('./',document.currentScript.src).href,q=function(s){return document.querySelector(s)};
 function tampil(s){var e=q(s);return !!e&&!e.hidden}
 function klik(s){return function(){var e=q(s);if(e)e.click()}}
 /* pindah lewat kembali.js supaya isian terakhir tersimpan dulu */
 function pergi(l){window.keMejaKerja?window.keMejaKerja(l):location.href=asal}
 function aksi(a){return function(l){try{sessionStorage.setItem('mj_aksi',a)}catch(e){}pergi(l)}}
 var C={spj:{di:['header.top .savebox','#dash .dhb'],bila:'#spjbar',buang:'#spjbar,#dash .dmj',status:function(){var e=q('#ubNet');return e&&e.className==='bad'?e.textContent:''},isi:[{t:'Unduh rekap SPJ (Excel)',f:klik('#ubEx'),ada:function(){return tampil('#ubEx')}}]},
  monitoring:{di:['header.top .row1'],bila:'#who',buang:'header.top #who',isi:[{t:'Buka Tim Teknis',f:function(){location.href='../kerja/'},ada:function(){var e=q('#who .kj');return !!e&&!e.hidden&&e.style.display!=='none'}},{t:'Muat ulang data',f:klik('#bRef')}]},
  surat:{di:['header .brand'],bila:'#who',buang:'header #who'},kontrak:{di:['header .brand']},sskk:{di:['header .brand']},paket:{di:['header .brand']},arsip:{di:['header .brand'],isi:[{t:'Sambungan Google Drive',f:function(){window.arsSambung()},ada:function(){return !!window.arsPengelola&&window.arsPengelola()}}]},koreksi:{di:['header .in']},sppd:{di:['header']},kelayakan:{di:['header .brand']},sipd:{di:['.bilah-meja'],tetap:1},kerja:{sendiri:1}}[A];
 function mulai(){
  if(C.sendiri){var m=q('#akm');if(!m)return;[['Ganti PIN','pin','akl'],['Keluar','keluar','akl keluar']].forEach(function(x){var e=el('button',x[2],x[0]);e.type='button';e.onclick=function(){aksi(x[1])(e)};m.appendChild(e)});return}
  if(!C.tetap)document.body.classList.add('ada-akun');
  if(C.buang){var s=el('style');s.textContent=C.buang.split(',').map(function(x){return'body.ada-akun '+x}).join(',')+'{display:none!important}';document.head.appendChild(s)}
  function pasang(){if(A==='spj'){var st=q('header.top #st'),ok=!st||!/gagal|belum|menyimpan|offline/i.test(st.textContent);if(document.body.classList.contains('st-ok')!==ok)document.body.classList.toggle('st-ok',ok)}C.di.forEach(function(x){var w=q(x);if(!w)return;var d=w.querySelector('.akx');
    if(!d){var dash=x.indexOf('#dash')===0;d=buat({nama:aku.nama,jabatan:aku.jabatan,asal:asal,meja:C.tetap?null:pergi,status:C.status,isi:C.isi,pin:aksi('pin'),keluar:aksi('keluar'),
      luar:A==='spj'&&!dash?[{t:'Dashboard',f:klik('#ubDash'),ada:function(){return tampil('#ubDash')},hp:1}]:[]});
     var th=w.querySelector('.mjth')||(C.buang&&q(C.buang.split(',')[0]+' .mjth'));if(th)d.insertBefore(th,d.querySelector('a.mk')||d.firstChild);w.appendChild(d)}
    if(C.bila){var h=!tampil(C.bila);if(d.hidden!==h)d.hidden=h}d.segar()})}
  pasang();var t=0;new MutationObserver(function(){if(t)return;t=setTimeout(function(){t=0;pasang()},30)}).observe(document.body,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden','class']})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mulai);else mulai();
})();
