/* Kalender besar untuk isian tanggal: pilihan cepat di samping, minggu mulai Senin, akhir pekan dan hari libur merah.
   Isian <input type="date"> tetap ada dan tetap memegang nilainya (yyyy-mm-dd); yang diganti hanya tampilannya.
   Aplikasi boleh menambah pilihan cepat: window.KalCepat = function(isian){ return [['Nama','2026-12-04'], …] } */
(function(){
if(window.Kalender)return;
var BL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],HR=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
var LIB={};try{LIB=(JSON.parse(localStorage.getItem('mj_libur'))||{}).d||{}}catch(e){}
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var k=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)},
 baca=function(s){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3],12):null},
 panjang=function(s){var d=baca(s);return d?HR[d.getDay()]+', '+d.getDate()+' '+BL[d.getMonth()]+' '+d.getFullYear():''},
 pendek=function(s){var d=baca(s);return d?d.getDate()+' '+BL[d.getMonth()]+' '+d.getFullYear():''},
 ringkas=function(s){var d=baca(s);return HR[d.getDay()].slice(0,3)+', '+d.getDate()+' '+BL[d.getMonth()].slice(0,3)+' '+d.getFullYear()},
 libur=function(s){return LIB[s]||baca(s).getDay()%6===0};
function kerja(){var d=baca(k(new Date()));do{d.setDate(d.getDate()+1)}while(libur(k(d)));return k(d)}
var S=document.createElement('style');S.textContent=
'.kal-b{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-width:0;height:48px;min-height:46px;box-sizing:border-box;margin:0;padding:0 12px;border:1px solid #aebbd8;border-radius:12px;background:#fff;color:#0f1e3d;font:inherit;font-size:16px;font-weight:400;text-align:left;cursor:pointer}.kal-b span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kal-b.ks span{color:#5d6b88}.kal-b svg{flex:none}.kal-b:disabled{opacity:.65;cursor:default}input.kal-i{display:none!important}'+
'.kal{position:fixed;inset:auto;margin:0;padding:0;border:1px solid #c9d5ec;border-radius:18px;background:#fff;color:#223468;box-shadow:0 14px 40px #0f1e3d3d;width:min(764px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 16px);overflow:auto;font:16px/1.3 Inter,system-ui,sans-serif}.kal::backdrop{background:transparent}'+
'.kal *{box-sizing:border-box}.kal button{font:inherit;color:inherit;cursor:pointer;margin:0;box-shadow:none}.kal :focus-visible{outline:3px solid #fcb717!important;outline-offset:1px}'+
'.kal-w{display:grid;grid-template-columns:256px minmax(0,1fr)}.kal-c{background:#e9eff9;padding:18px;display:flex;flex-direction:column;gap:10px}.kal-c h3{margin:0 0 2px;font-size:17px;font-weight:800;color:#223468}'+
'.kal-c button{display:flex;flex-direction:column;justify-content:center;gap:2px;min-height:62px;padding:8px 14px;border:2px solid #c3cfe6;border-radius:12px;background:#fff;color:#223468;text-align:left}.kal-c button b{font-size:16px;font-weight:700}.kal-c button span{font-size:14.5px;font-weight:400}.kal-c [aria-pressed=true]{background:#223468;border-color:#223468;color:#fff}.kal-c .kal-x{margin-top:auto;min-height:48px;border-width:1px;background:none;align-items:center;font-weight:700}'+
'.kal-k{padding:16px 18px;display:flex;flex-direction:column;gap:10px;min-width:0}.kal-h{display:flex;align-items:center;justify-content:space-between;gap:8px}.kal-h button{height:50px;min-height:0;border:1px solid #aebbd8;border-radius:12px;background:#fff;color:#223468;padding:0}.kal-h .p{width:52px;font-size:26px;line-height:1;flex:none}.kal-h .j{flex:0 1 auto;border:0;padding:0 14px;font-size:22px;font-weight:800}.kal-h .j:hover{background:#eef3fb}.kal-h .j i{font-style:normal;font-size:14px;margin-left:8px}'+
'.kal-n,.kal-t{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center}.kal-n{font-size:15px;font-weight:700;color:#4c5b80}.kal-n .m{color:#a3211a}'+
'.kal-t button{height:54px;min-height:0;padding:0;border:2px solid transparent;border-radius:12px;background:#fff;font-size:20px;font-weight:600;color:#0f1e3d}.kal-t button:hover{background:#eef3fb}.kal-t .l{color:#a3211a}.kal-t .o{color:#6b7794;font-weight:400}.kal-t .h{background:#fff4d6;border-color:#fcb717;font-weight:800}.kal-t [aria-pressed=true]{background:#223468!important;border-color:#223468;color:#fff;font-weight:800}.kal-t button:disabled{opacity:.35;cursor:default}'+
'.kal-m{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.kal-m button{height:78px;min-height:0;padding:0 4px;border:1px solid #c3cfe6;border-radius:12px;background:#fff;font-size:17px;font-weight:600}.kal-m [aria-pressed=true]{background:#fcb717;border-color:#e9a40c;font-weight:800}'+
'.kal-l{margin:0;min-height:20px;font-size:14.5px;font-weight:600;color:#a3211a}'+
'@media(max-width:700px){.kal{left:0!important;right:0;top:auto!important;bottom:0;width:100vw;border-radius:18px 18px 0 0;border-width:1px 0 0;padding-bottom:env(safe-area-inset-bottom)}.kal::backdrop{background:#0f1e3d73}.kal-w{grid-template-columns:1fr}.kal-c{padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:8px}.kal-c h3{display:none}.kal-c button{min-height:56px;padding:6px 10px}.kal-c button b{font-size:14.5px;line-height:1.2}.kal-c button span{font-size:13px}.kal-c .kal-x{grid-column:1/-1;min-height:44px;order:9}.kal-k{padding:12px 14px 14px;gap:8px}.kal-t button{height:48px}.kal-m button{height:62px;font-size:16px}}'+
'@media(max-height:620px){.kal-t button{height:42px}.kal-c button{min-height:50px}}@media print{.kal{display:none}}';
document.head.appendChild(S);
var IK='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#223468" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
var D=null,I=null,B=null,y=0,m=0,fk='',mb=false;
function tulis(i,b){var v=i.value,t=v?pendek(v):'Pilih tanggal';if(b._t!==t+i.disabled){b._t=t+i.disabled;b.className='kal-b'+(v?'':' ks');b.innerHTML='<span>'+t+'</span>'+IK;b.disabled=i.disabled}}
/* tiap isian tanggal diberi tombol besar; isian aslinya disembunyikan */
function pasang(r){var L=(r||document).querySelectorAll('input[type=date]:not(.kal-i)');for(var n=0;n<L.length;n++)(function(i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-haspopup','dialog');
  if(i.id){var l=document.querySelector('label[for="'+CSS.escape(i.id)+'"]');if(l){b.id=i.id+'-kal';l.htmlFor=b.id}}else if(i.getAttribute('aria-label'))b.setAttribute('aria-label',i.getAttribute('aria-label'));
  i.classList.add('kal-i');i.parentNode.insertBefore(b,i);i._kal=b;tulis(i,b);b.onclick=function(e){e.preventDefault();buka(i,b)};i.addEventListener('input',function(){tulis(i,b)});i.addEventListener('change',function(){tulis(i,b)})})(L[n])}
function segar(){document.querySelectorAll('input.kal-i').forEach(function(i){if(i._kal)tulis(i,i._kal)})}
var pas=function(s){return(!I.min||s>=I.min)&&(!I.max||s<=I.max)};
function buka(i,b){if(i.disabled||i.readOnly)return;I=i;B=b;var d=baca(i.value)||new Date();y=d.getFullYear();m=d.getMonth();fk=i.value||k(new Date());mb=false;
 if(!D){D=document.createElement('dialog');D.className='kal';D.addEventListener('click',klik);D.addEventListener('keydown',tekan);D.addEventListener('mousedown',function(e){if(e.target!==D)return;var r=D.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)D.close()});document.body.appendChild(D)}
 var l=b.closest('label'),nm=l&&l.querySelector('span')?l.querySelector('span').textContent:b.getAttribute('aria-label')||'Tanggal';D.setAttribute('aria-label','Kalender, '+nm);
 gambar();D.showModal();letak();var f=D.querySelector('.kal-t [data-d="'+fk+'"]');if(f)f.focus({preventScroll:true})}
function letak(){if(!D||!D.open||innerWidth<=700)return;var r=B.getBoundingClientRect(),w=D.offsetWidth,h=D.offsetHeight,t=r.bottom+6;if(t+h>innerHeight-8)t=r.top-6-h>=8?r.top-6-h:Math.max(8,innerHeight-8-h);D.style.left=Math.max(12,Math.min(r.left,innerWidth-w-12))+'px';D.style.top=t+'px'}
function cepat(){var A=[['Hari ini',k(new Date())],['Hari kerja berikutnya',kerja()]],x=[];try{x=window.KalCepat&&window.KalCepat(I)||[]}catch(e){}return A.concat(x).filter(function(c){return baca(c[1])&&pas(c[1])}).slice(0,5)}
function gambar(){var v=I.value,hi=k(new Date()),a=new Date(y,m,1,12),mu=1-(a.getDay()+6)%7,h='',s,d,c;
 if(mb)h='<div class="kal-m">'+BL.map(function(n,x){return'<button type="button" data-m="'+x+'" aria-pressed="'+(x===m)+'">'+n+'</button>'}).join('')+'</div>';
 else{h='<div class="kal-n" aria-hidden="true"><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span class="m">Sab</span><span class="m">Min</span></div><div class="kal-t">';
  for(var n=0;n<42;n++){d=new Date(y,m,mu+n,12);s=k(d);c=[d.getMonth()!==m?'o':libur(s)?'l':'',s===hi?'h':''].join(' ').trim();h+='<button type="button" data-d="'+s+'" class="'+c+'" aria-pressed="'+(s===v)+'" aria-label="'+esc(panjang(s)+(LIB[s]?', '+LIB[s]:''))+'" tabindex="'+(s===fk?0:-1)+'"'+(pas(s)?'':' disabled')+'>'+d.getDate()+'</button>'}
  var p=y+'-'+('0'+(m+1)).slice(-2),L=Object.keys(LIB).filter(function(s){return s.indexOf(p)===0}).sort().map(function(s){return+s.slice(8)+' '+LIB[s]});h+='</div><p class="kal-l">'+(L.length?'Libur: '+esc(L.join(', ')):'')+'</p>'}
 D.innerHTML='<div class="kal-w"><div class="kal-c"><h3>Pilih cepat</h3>'+cepat().map(function(c){return'<button type="button" data-d="'+c[1]+'" aria-pressed="'+(c[1]===v)+'"><b>'+esc(c[0])+'</b><span>'+(innerWidth<=700?ringkas(c[1]):panjang(c[1]))+'</span></button>'}).join('')+(v&&!I.required?'<button type="button" class="kal-x" data-x>Kosongkan</button>':'')+'</div><div class="kal-k"><div class="kal-h"><button type="button" class="p" data-g="-1" aria-label="'+(mb?'Tahun':'Bulan')+' sebelumnya">‹</button><button type="button" class="j" data-j aria-expanded="'+mb+'" aria-label="'+BL[m]+' '+y+', ganti bulan">'+(mb?y:BL[m]+' '+y)+'<i aria-hidden="true">'+(mb?'▴':'▾')+'</i></button><button type="button" class="p" data-g="1" aria-label="'+(mb?'Tahun':'Bulan')+' berikutnya">›</button></div>'+h+'</div></div>'}
function pilih(s){var i=I,key=i.id?'#'+CSS.escape(i.id):i.dataset.k?'[data-k="'+CSS.escape(i.dataset.k)+'"]':'';D.close();if(i.value===s)return B.focus({preventScroll:true});i.value=s;tulis(i,B);
 i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));
 /* aplikasi bisa menggambar ulang isiannya setelah berubah */
 setTimeout(function(){pasang();var z=i.isConnected?i:key&&document.querySelector(key);if(z&&z._kal&&(document.activeElement===document.body||!document.activeElement))z._kal.focus({preventScroll:true})},60)}
function geser(n){if(mb)y+=n;else{var d=new Date(y,m+n,1,12);y=d.getFullYear();m=d.getMonth()}fk=k(new Date(y,m,1,12))}
function klik(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.d)return pilih(b.dataset.d);if('x' in b.dataset)return pilih('');
 if(b.dataset.g){var g=b.dataset.g;geser(+g);gambar();letak();D.querySelector('[data-g="'+g+'"]').focus({preventScroll:true})}
 else if('j' in b.dataset){mb=!mb;gambar();letak();D.querySelector('[data-j]').focus({preventScroll:true})}
 else if(b.dataset.m){m=+b.dataset.m;mb=false;fk=k(new Date(y,m,1,12));gambar();letak();D.querySelector('.kal-t [tabindex="0"]').focus({preventScroll:true})}}
function tekan(e){if(!e.target.closest('.kal-t'))return;var n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key],d=baca(e.target.dataset.d);if(n)d.setDate(d.getDate()+n);else if(e.key==='PageUp')d=new Date(d.getFullYear(),d.getMonth()-1,Math.min(28,d.getDate()),12);else if(e.key==='PageDown')d=new Date(d.getFullYear(),d.getMonth()+1,Math.min(28,d.getDate()),12);else return;
 e.preventDefault();fk=k(d);y=d.getFullYear();m=d.getMonth();gambar();var f=D.querySelector('.kal-t [data-d="'+fk+'"]');if(f)f.focus({preventScroll:true})}
addEventListener('resize',letak);
window.Kalender={pasang:pasang,segar:segar};
function mulai(){pasang();var t=0;new MutationObserver(function(){if(!t)t=requestAnimationFrame(function(){t=0;pasang();segar()})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
 var c=null;try{c=JSON.parse(localStorage.getItem('mj_libur'))}catch(e){}if(c&&Date.now()-c.at<864e5)return;
 var A='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1tY3l1cGV3ZW1lbmVwZWRpdWZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NDcwNDcsImV4cCI6MjExMjIyMzA0N30.ktuHCUqapJAu5UCXThKXe8gJ8OA-DQfU8L0mGn14B28';
 fetch('https://mmcyupewemenepediuft.supabase.co/rest/v1/rpc/kal_ambil',{method:'POST',headers:{apikey:A,Authorization:'Bearer '+A,'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||typeof j!=='object'||Array.isArray(j))return;LIB=j;try{localStorage.setItem('mj_libur',JSON.stringify({d:j,at:Date.now()}))}catch(e){}if(D&&D.open)gambar()}).catch(function(){})}
if(document.body)mulai();else document.addEventListener('DOMContentLoaded',mulai);
})();
