/* Kalender besar untuk isian tanggal: pilihan cepat di samping, minggu mulai Senin, akhir pekan dan hari libur merah.
   Isian <input type="date"> tetap ada dan tetap memegang nilainya (yyyy-mm-dd); yang diganti hanya tampilannya.
   Aplikasi boleh menambah pilihan cepat: window.KalCepat = function(isian){ return [['Nama','2026-12-04'], …] }, dan window.KalKemarin = true.
   Aplikasi yang punya tombol tanggal sendiri (data-manual pada tag skrip) memanggil Kalender.buka({el,nilai,judul,cepat,mulai,kosong,pilih}). */
(function(){
if(window.Kalender)return;
var MAN=!!(document.currentScript&&'manual' in document.currentScript.dataset),EMB=parent!==window,VD=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
var BL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],HR=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
var LIB={};try{LIB=(JSON.parse(localStorage.getItem('mj_libur'))||{}).d||{}}catch(e){}
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var k=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)},
 baca=function(s){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3],12):null},
 panjang=function(s){var d=baca(s);return d?HR[d.getDay()]+', '+d.getDate()+' '+BL[d.getMonth()]+' '+d.getFullYear():''},
 pendek=function(s){var d=baca(s);return d?d.getDate()+' '+BL[d.getMonth()]+' '+d.getFullYear():''},
 ringkas=function(s){var d=baca(s);return d.getDate()+' '+BL[d.getMonth()].slice(0,3)+(d.getFullYear()===new Date().getFullYear()?'':' '+d.getFullYear())},
 libur=function(s){return LIB[s]||baca(s).getDay()%6===0};
function kerja(){var d=baca(k(new Date()));do{d.setDate(d.getDate()+1)}while(libur(k(d)));return k(d)}
var S=document.createElement('style');S.textContent=
'.kal-b{display:flex!important;align-items:center;justify-content:space-between!important;gap:8px;flex:1 1 auto;width:100%!important;min-width:0!important;height:var(--kal-tinggi,48px)!important;min-height:0!important;box-sizing:border-box;margin:0;padding:0 12px!important;border:1px solid var(--kal-tepi,#aebbd8);border-radius:var(--kal-sudut,12px)!important;background:var(--kal-latar,#fff);color:#0f1e3d!important;font:400 16px/1.3 Inter,system-ui,sans-serif!important;text-align:left!important;cursor:pointer}.kal-b[hidden]{display:none!important}.kal-b.salah{border-color:#b3261e!important}.kal-b span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kal-b.ks span{color:#5d6b88}.kal-b svg{flex:none;width:22px;height:22px}.kal-b:disabled{opacity:.65;cursor:default}input.kal-i{display:none!important}'+
'.kal{position:fixed;inset:auto;margin:0;padding:0;border:1px solid #c9d5ec;border-radius:18px;background:#fff;color:#223468;box-shadow:0 14px 40px #0f1e3d3d;width:min(764px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 16px);overflow:auto;font:16px/1.3 Inter,system-ui,sans-serif}.kal::backdrop{background:transparent}'+
'.kal *{box-sizing:border-box}.kal button{font:inherit;color:inherit;cursor:pointer;margin:0;box-shadow:none;letter-spacing:0;text-transform:none}.kal :focus-visible{outline:3px solid #fcb717!important;outline-offset:1px}'+
'.kal-w{display:grid;grid-template-columns:256px minmax(0,1fr)}.kal-c{background:#e9eff9;padding:18px;display:flex;flex-direction:column;gap:10px}.kal-c h3{margin:0 0 2px;font-size:17px;font-weight:800;color:#223468}'+
'.kal-c button{display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:2px;min-height:62px;padding:8px 14px;border:2px solid #c3cfe6;border-radius:12px;background:#fff;color:#223468;text-align:left}.kal-c button b{font-size:16px;font-weight:700}.kal-c button span{font-size:14.5px;font-weight:400}.kal-c [aria-pressed=true]{background:#223468;border-color:#223468;color:#fff}.kal-c .kal-x{margin-top:auto;min-height:48px;border-width:1px;background:none;align-items:center;font-weight:700}'+
'.kal-k{padding:16px 18px;display:flex;flex-direction:column;gap:10px;min-width:0}.kal-h{display:flex;align-items:center;justify-content:space-between;gap:8px}.kal-h button{height:50px;min-height:0;border:1px solid #aebbd8;border-radius:12px;background:#fff;color:#223468;padding:0}.kal-h .p{width:52px;font-size:26px;line-height:1;flex:none}.kal-h .j{flex:0 1 auto;border:0;padding:0 14px;font-size:22px;font-weight:800}.kal-h .j:hover{background:#eef3fb}.kal-h .j i{font-style:normal;font-size:14px;margin-left:8px}'+
'.kal-n,.kal-t{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center}.kal-n{font-size:15px;font-weight:700;color:#4c5b80}.kal-n .m{color:#a3211a}'+
'.kal-t button{height:54px;min-height:0;padding:0;border:2px solid transparent;border-radius:12px;background:#fff;font-size:20px;font-weight:600;color:#0f1e3d}.kal-t button:hover{background:#eef3fb}.kal-t .l{color:#a3211a}.kal-t .o{color:#6b7794;font-weight:400}.kal-t .h{background:#fff4d6;border-color:#fcb717;font-weight:800}.kal-t [aria-pressed=true]{background:#223468!important;border-color:#223468;color:#fff;font-weight:800}.kal-t button:disabled{opacity:.35;cursor:default}'+
'.kal-m{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.kal-m button{height:78px;min-height:0;padding:0 4px;border:1px solid #c3cfe6;border-radius:12px;background:#fff;font-size:17px;font-weight:600}.kal-m [aria-pressed=true]{background:#fcb717;border-color:#e9a40c;font-weight:800}'+
'.kal-l{margin:0;min-height:20px;font-size:14.5px;font-weight:600;color:#a3211a}'+
/* HP: kartu ringkas di bawah layar, isian di belakangnya tetap kelihatan */
'@media(max-width:700px){.kal{border-radius:20px}.kal:not(.e){left:0!important;right:0;top:auto!important;bottom:calc(12px + env(safe-area-inset-bottom));margin:0 auto;width:min(366px,calc(100vw - 20px));border-color:transparent;animation:kalnaik .2s ease-out}.kal:not(.e)::backdrop{background:#0f1e3d4d;animation:kalgelap .2s}.kal-w{grid-template-columns:1fr}.kal-c{background:none;padding:12px 12px 0;flex-flow:row wrap;gap:6px}.kal-c h3{display:none}.kal-c button{flex:1 1 auto;min-height:44px;padding:3px 9px;gap:0;border-width:1px;border-radius:11px;background:#eef3fb;text-align:center}.kal-c button b{font-size:14px;line-height:1.25;white-space:nowrap}.kal-c button span{font-size:12.5px;line-height:1.25;white-space:nowrap}.kal-c .kal-x{margin:0;min-height:44px;font-size:14px;background:#fff}.kal-k{padding:6px 12px 10px;gap:4px}.kal-h button{height:44px}.kal-h .p{width:44px;border:0;font-size:24px}.kal-h .j{font-size:17px;padding:0 10px}.kal-h .j i{font-size:12px;margin-left:6px}.kal-n{font-size:13px}.kal-n,.kal-t{gap:2px 4px}.kal-t button{height:39px;font-size:16.5px;border-radius:11px}.kal-l{min-height:17px;font-size:13px}.kal-m{gap:6px}.kal-m button{height:56px;font-size:15px}}'+
'@keyframes kalnaik{from{transform:translateY(24px);opacity:0}}@keyframes kalgelap{from{opacity:0}}@media(prefers-reduced-motion:reduce){.kal,.kal::backdrop{animation:none!important}}'+
'@media(max-height:620px) and (min-width:701px){.kal-t button{height:42px}.kal-c button{min-height:50px}}@media print{.kal{display:none}}';
document.head.appendChild(S);
var IK='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#223468" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
/* O: {el, nilai, min, max, cepat, kosong, pilih} untuk tanggal yang sedang dipilih */
var D=null,O=null,y=0,m=0,fk='',mb=false;
var nilai=function(i){return VD.get.call(i)};
function tulis(i,b){var v=nilai(i),t=v?pendek(v):'Pilih tanggal';if(b.hidden!==i.hidden)b.hidden=i.hidden;if(b._t!==t+i.disabled){b._t=t+i.disabled;b.classList.toggle('ks',!v);b.innerHTML='<span>'+t+'</span>'+IK;b.disabled=i.disabled}}
/* tiap isian tanggal diberi tombol besar; isian aslinya disembunyikan */
function pasang(r){if(MAN)return;var L=(r||document).querySelectorAll('input[type=date]:not(.kal-i)');for(var n=0;n<L.length;n++)(function(i){var b=document.createElement('button');b.type='button';b.className='kal-b';b.setAttribute('aria-haspopup','dialog');if(i.getAttribute('style'))b.style.cssText=i.getAttribute('style');
  if(i.id){var l=document.querySelector('label[for="'+CSS.escape(i.id)+'"]');if(l){b.id=i.id+'-kal';l.htmlFor=b.id}}if(i.getAttribute('aria-label'))b.setAttribute('aria-label',i.getAttribute('aria-label'));
  i.classList.add('kal-i');i.parentNode.insertBefore(b,i);i._kal=b;
  /* nilai yang diisi lewat program juga langsung tampil */
  Object.defineProperty(i,'value',{configurable:true,get:function(){return nilai(i)},set:function(x){VD.set.call(i,x);tulis(i,b)}});
  i.focus=function(o){b.focus(o)};i.showPicker=function(){isian(i,b)};tulis(i,b);
  i.addEventListener('invalid',function(e){e.preventDefault();b.classList.add('salah');b.focus()});
  i.addEventListener('input',function(){b.classList.remove('salah');tulis(i,b)});i.addEventListener('change',function(){tulis(i,b)});
  b.onclick=function(e){e.preventDefault();e.stopPropagation();isian(i,b)}})(L[n])}
function segar(){document.querySelectorAll('input.kal-i').forEach(function(i){if(i._kal)tulis(i,i._kal)})}
/* alamat isian, supaya tetap ketemu bila aplikasi menggambar ulang halamannya saat kalender terbuka */
function alamat(i){if(i.id){var q='#'+CSS.escape(i.id);return function(){return document.querySelector(q)}}var s='input[type=date]'+[].filter.call(i.attributes,function(a){return a.name.indexOf('data-')===0}).map(function(a){return'['+a.name+'="'+CSS.escape(a.value)+'"]'}).join(''),n=[].indexOf.call(document.querySelectorAll(s),i);return function(){return document.querySelectorAll(s)[n]}}
function isian(i,b){if(i.disabled||i.readOnly)return;tulis(i,b);var cari=alamat(i),l=b.closest('label'),sp=l&&l.querySelector('span:not(.kal-b span)'),x=[];try{x=window.KalCepat&&window.KalCepat(i)||[]}catch(e){}
 buka({el:b,nilai:nilai(i),min:i.min,max:i.max,judul:sp?sp.textContent:b.getAttribute('aria-label'),cepat:x,kosong:i.required?'':'Kosongkan',cari:function(){var z=cari();pasang();return z&&z._kal},pilih:function(s){if(!i.isConnected){i=cari()||i}if(nilai(i)===s)return;i.value=s;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}})}
var pas=function(s){return(!O.min||s>=O.min)&&(!O.max||s<=O.max)};
function buka(o){O=o;var d=baca(o.nilai)||baca(o.mulai)||new Date();y=d.getFullYear();m=d.getMonth();fk=k(d);mb=false;
 if(!D){D=document.createElement('dialog');D.className='kal'+(EMB?' e':'');D.addEventListener('click',klik);D.addEventListener('keydown',tekan);['input','change','keyup'].forEach(function(n){D.addEventListener(n,function(e){e.stopPropagation()})});D.addEventListener('mousedown',function(e){if(e.target!==D)return;var r=D.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)D.close()});document.body.appendChild(D)}
 D.setAttribute('aria-label','Kalender, '+(o.judul||'Tanggal').trim());
 gambar();if(!D.open)D.showModal();letak();var f=D.querySelector('.kal-t [data-d="'+fk+'"]');if(f)f.focus({preventScroll:true})}
function letak(){if(!D||!D.open||innerWidth<=700&&!EMB)return;var r=O.el.getBoundingClientRect(),w=D.offsetWidth,h=D.offsetHeight,t=r.bottom+6;if(t+h>innerHeight-8)t=r.top-6-h>=8?r.top-6-h:Math.max(8,innerHeight-8-h);D.style.left=Math.max(12,Math.min(r.left,innerWidth-w-12))+'px';D.style.top=t+'px'}
function cepat(){var t=new Date(),A=[['Hari ini',k(t)]];if(window.KalKemarin){t.setDate(t.getDate()-1);A.push(['Kemarin',k(t)])}else A.push(['Hari kerja berikutnya',kerja()]);return A.concat(O.cepat||[]).filter(function(c){return c&&baca(c[1])&&pas(c[1])}).slice(0,5)}
function gambar(){var v=O.nilai,hi=k(new Date()),a=new Date(y,m,1,12),mu=1-(a.getDay()+6)%7,h='',s,d,c;
 if(mb)h='<div class="kal-m">'+BL.map(function(n,x){return'<button type="button" data-m="'+x+'" aria-pressed="'+(x===m)+'">'+n+'</button>'}).join('')+'</div>';
 else{h='<div class="kal-n" aria-hidden="true"><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span class="m">Sab</span><span class="m">Min</span></div><div class="kal-t">';
  for(var n=0;n<42;n++){d=new Date(y,m,mu+n,12);s=k(d);c=[d.getMonth()!==m?'o':libur(s)?'l':'',s===hi?'h':''].join(' ').trim();h+='<button type="button" data-d="'+s+'" class="'+c+'" aria-pressed="'+(s===v)+'" aria-label="'+esc(panjang(s)+(LIB[s]?', '+LIB[s]:''))+'" tabindex="'+(s===fk?0:-1)+'"'+(pas(s)?'':' disabled')+'>'+d.getDate()+'</button>'}
  var p=y+'-'+('0'+(m+1)).slice(-2),L=Object.keys(LIB).filter(function(s){return s.indexOf(p)===0}).sort().map(function(s){return+s.slice(8)+' '+LIB[s]});h+='</div><p class="kal-l">'+(L.length?'Libur: '+esc(L.join(', ')):'')+'</p>'}
 D.innerHTML='<div class="kal-w"><div class="kal-c"><h3>Pilih cepat</h3>'+cepat().map(function(c){return'<button type="button" data-d="'+c[1]+'" aria-pressed="'+(c[1]===v)+'"><b>'+esc(innerWidth<=700&&c[0]==='Hari kerja berikutnya'?'Hari kerja':c[0])+'</b><span>'+(innerWidth<=700?ringkas(c[1]):panjang(c[1]))+'</span></button>'}).join('')+(v&&O.kosong?'<button type="button" class="kal-x" data-x>'+esc(O.kosong)+'</button>':'')+'</div><div class="kal-k"><div class="kal-h"><button type="button" class="p" data-g="-1" aria-label="'+(mb?'Tahun':'Bulan')+' sebelumnya">‹</button><button type="button" class="j" data-j aria-expanded="'+mb+'" aria-label="'+BL[m]+' '+y+', ganti bulan">'+(mb?y:BL[m]+' '+y)+'<i aria-hidden="true">'+(mb?'▴':'▾')+'</i></button><button type="button" class="p" data-g="1" aria-label="'+(mb?'Tahun':'Bulan')+' berikutnya">›</button></div>'+h+'</div></div>'}
function pilih(s){var o=O;D.close();o.pilih(s);
 /* aplikasi bisa menggambar ulang isiannya setelah berubah */
 setTimeout(function(){var z=o.el.isConnected?o.el:o.cari?o.cari():o.el.id&&document.getElementById(o.el.id);if(z&&(document.activeElement===document.body||!document.activeElement))z.focus({preventScroll:true})},60)}
function geser(n){if(mb)y+=n;else{var d=new Date(y,m+n,1,12);y=d.getFullYear();m=d.getMonth()}fk=k(new Date(y,m,1,12))}
function klik(e){e.stopPropagation();var b=e.target.closest('button');if(!b)return;if(b.dataset.d)return pilih(b.dataset.d);if('x' in b.dataset)return pilih('');
 if(b.dataset.g){var g=b.dataset.g;geser(+g);gambar();letak();D.querySelector('[data-g="'+g+'"]').focus({preventScroll:true})}
 else if('j' in b.dataset){mb=!mb;gambar();letak();D.querySelector('[data-j]').focus({preventScroll:true})}
 else if(b.dataset.m){m=+b.dataset.m;mb=false;fk=k(new Date(y,m,1,12));gambar();letak();D.querySelector('.kal-t [tabindex="0"]').focus({preventScroll:true})}}
function tekan(e){e.stopPropagation();if(!e.target.closest('.kal-t'))return;var n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key],d=baca(e.target.dataset.d);if(n)d.setDate(d.getDate()+n);else if(e.key==='PageUp')d=new Date(d.getFullYear(),d.getMonth()-1,Math.min(28,d.getDate()),12);else if(e.key==='PageDown')d=new Date(d.getFullYear(),d.getMonth()+1,Math.min(28,d.getDate()),12);else return;
 e.preventDefault();fk=k(d);y=d.getFullYear();m=d.getMonth();gambar();var f=D.querySelector('.kal-t [data-d="'+fk+'"]');if(f)f.focus({preventScroll:true})}
addEventListener('resize',letak);
window.Kalender={pasang:pasang,segar:segar,buka:buka,terbuka:function(){return!!D&&D.open}};
function mulai(){pasang();var t=0;if(!MAN)new MutationObserver(function(){if(!t)t=requestAnimationFrame(function(){t=0;pasang();segar()})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','hidden']});
 var c=null;try{c=JSON.parse(localStorage.getItem('mj_libur'))}catch(e){}if(c&&Date.now()-c.at<864e5)return;
 var A='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1tY3l1cGV3ZW1lbmVwZWRpdWZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NDcwNDcsImV4cCI6MjExMjIyMzA0N30.ktuHCUqapJAu5UCXThKXe8gJ8OA-DQfU8L0mGn14B28';
 fetch('https://mmcyupewemenepediuft.supabase.co/rest/v1/rpc/kal_ambil',{method:'POST',headers:{apikey:A,Authorization:'Bearer '+A,'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||typeof j!=='object'||Array.isArray(j))return;LIB=j;try{localStorage.setItem('mj_libur',JSON.stringify({d:j,at:Date.now()}))}catch(e){}if(D&&D.open)gambar()}).catch(function(){})}
if(document.body)mulai();else document.addEventListener('DOMContentLoaded',mulai);
})();
