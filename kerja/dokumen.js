/* Pembuat, penampil, dan pengunduh PDF dokumen LPSE. Dipakai Tim Teknis (pengirim) dan Meja Kerja (admin penerima).
   Butuh cetak.js dan rumus.js. Template dibuka dengan kunci dari server. */
(function(){
'use strict';
const DASAR=new URL('./',document.currentScript.src).href,VCT='14c270e6';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
{const g=document.createElement('style');g.textContent=`#pdo{position:fixed;inset:0;z-index:2147483000;background:#0d1222;display:none;flex-direction:column}#pdo.on{display:flex}
#pdo .pvb{display:flex;align-items:center;gap:10px;padding:10px 12px;padding-top:max(10px,env(safe-area-inset-top));background:#18203a;color:#fff;border-bottom:3px solid #fcb717}#pdo .pvb b{flex:1;min-width:0;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#pdo .pvb button{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #ffffff40;background:#ffffff1a;color:#fff;font:inherit;font-weight:600;flex:none}#pdo .pvb button.pri{background:#fcb717;color:#223468;border-color:#fcb717}
#pdo .pdt{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;background:#141b31;scrollbar-width:none;flex:none}#pdo .pdt::-webkit-scrollbar{display:none}
#pdo .pdt button{flex:none;min-height:36px;padding:0 12px;border-radius:18px;border:1px solid #ffffff30;background:transparent;color:#cfd8f5;font:inherit;font-size:13px;font-weight:600;white-space:nowrap}#pdo .pdt button.on{background:#fff;color:#223468;border-color:#fff}
#pdo .pds{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px 12px 90px;touch-action:pan-x pan-y}#pdo .pdi{margin:0 auto}
#pdo .pdp{width:100%;background:#fff;box-shadow:0 4px 18px #0008;cursor:zoom-in}#pdo .pdp canvas{width:100%;height:100%;display:block}
#pdo .pdn{text-align:center;color:#9fb0d4;font-size:12px;margin:6px 0 14px}#pdo .pdm{color:#cfd8f5;text-align:center;margin-top:40px}
#pdo .pdz{position:absolute;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:4px;padding:4px;border-radius:26px;background:#18203aee;box-shadow:0 4px 16px #0009}
#pdo .pdz button{min-width:48px;min-height:44px;border-radius:22px;border:0;background:transparent;color:#fff;font:inherit;font-size:20px;font-weight:700}#pdo .pdz #pdZ{font-size:13px;min-width:64px}`;document.head.appendChild(g)}
/* Hasil ekspor langsung diunduh ke perangkat yang menekan tombol: 1 dokumen = PDF, lebih dari 1 = satu ZIP */
const diHP=()=>/iPhone|iPad|Android/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
const nmFile=x=>String(x).replace(/[\\/:*?"<>|]+/g,'-').replace(/\s+/g,' ').trim();
function simpanFile(b,nm){const u=URL.createObjectURL(b),x=document.createElement('a');x.href=u;x.download=nm;document.body.appendChild(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
let CRCT=null;function crc32(b){if(!CRCT){CRCT=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let q=0;q<8;q++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRCT[i]=c>>>0}}let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function buatZip(L){const T=new TextEncoder(),P=[],C=[],d=new Date(),jam=d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1,tg=(d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate();let o=0,cs=0;
 L.forEach(([nm,buf])=>{const n=T.encode(nm),b=new Uint8Array(buf),c=crc32(b),h=new DataView(new ArrayBuffer(30)),e=new DataView(new ArrayBuffer(46));
  h.setUint32(0,0x04034b50,true);e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);
  [[h,4],[e,6]].forEach(([w,q])=>{w.setUint16(q,20,true);w.setUint16(q+2,0x800,true);w.setUint16(q+6,jam,true);w.setUint16(q+8,tg,true);w.setUint32(q+10,c,true);w.setUint32(q+14,b.length,true);w.setUint32(q+18,b.length,true);w.setUint16(q+22,n.length,true)});
  e.setUint32(42,o,true);P.push(h.buffer,n,b);C.push(e.buffer,n);o+=30+n.length+b.length;cs+=46+n.length});
 const z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(8,L.length,true);z.setUint16(10,L.length,true);z.setUint32(12,cs,true);z.setUint32(16,o,true);
 return new Blob([...P,...C,z.buffer],{type:'application/zip'})}
const nmDok=(d,n)=>nmFile(d+' '+n)+'.pdf';
const CT={};let ctPdf=null,ctKunci=null;
function muatSkrip(u){return new Promise((r,j)=>{const x=document.createElement('script');x.src=u;x.onload=r;x.onerror=()=>j(new Error('Pembuat PDF gagal dimuat. Periksa koneksi.'));document.head.appendChild(x)})}
function muatJsPdf(){if(window.jspdf)return Promise.resolve();return ctPdf||(ctPdf=muatSkrip('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js').catch(e=>{ctPdf=null;throw e}))}
function muatTemplat(m,minta){return CT[m]||(CT[m]=(async()=>{
 const [kj,b]=await Promise.all([ctKunci||(ctKunci=Promise.resolve(minta()).catch(e=>{ctKunci=null;throw e})),fetch(DASAR+'cetak-'+m+'-3.bin?v='+VCT).then(r=>{if(!r.ok)throw new Error('Template dokumen gagal dimuat');return r.arrayBuffer()},()=>{throw new Error('Tidak ada koneksi internet')})]);
 const kk=await crypto.subtle.importKey('raw',Uint8Array.from(atob(kj),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);
 const z=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:new TextEncoder().encode(m)},kk,b.slice(12));
 return JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text())})().catch(e=>{delete CT[m];throw e}))}
/* isi = {r: isian, h: hasil hitungan, pejabat, nota: nomor dan tanggal nota dinas Jaringan} */
const TTK='………………………………',tglPjg=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?+m[3]+' '+['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][m[2]-1]+' '+m[1]:''};
async function cetak(m,{r,h,pejabat,nota},dok,minta){const NJ=window.NaskahJar,jr=NJ&&NJ.jar(r);if(!NJ&&/^1\.03\.0[3-6]\./.test(String(r.mak||'')))throw new Error('Naskah Jaringan belum termuat. Muat ulang halaman.');
 if(jr){if(/^kak$/i.test(dok)&&NJ.tanpaKak(r))throw new Error('Naskah KAK untuk jenis pekerjaan ini belum ada. Kosongkan pilihan KAK.')}
 if(NJ)({r,h}=NJ.siap(m,r,h));
 const [Q]=await Promise.all([muatTemplat(m,minta),muatJsPdf()]);
 const lb=LpseCetak.namaLembar(m,dok,r.pagu);let T=Q.T[lb];if(!T)throw new Error('Template '+dok+' belum ada');
 const vt={};T.X.forEach(c=>{if(c[3]&&c[3].f&&typeof c[3].v==='string')vt[c[3].f]=c[3].v});
 const isi=LpseCetak.susun(m,lb,r,h,{pejabat:pejabat||(jr?TTK:Q.pejabat),pengalaman:Q.pengalaman,tahun:window.MjTahun?MjTahun.t:2026,v:(a,x)=>(vt[a]||'').replace('{N}',x)},DppRumus);
 if(jr)T=NJ.terap(m,lb,T,isi,r,{...h,pejabat:pejabat||TTK,nota:nota&&{nomor:nota.nomor,tgl:tglPjg(nota.tanggal)},tahun:window.MjTahun?MjTahun.t:2026});else if(NJ)T=NJ.rapi(m,lb,T,isi,r,{...h,pejabat:pejabat||Q.pejabat});
 const doc=new window.jspdf.jsPDF({unit:'pt',format:'a4',compress:true});LpseCetak.pasangFont(doc,Q.F);doc.setProperties({title:dok+' '+r.nama});
 new LpseCetak.Mesin(doc).lembar(T,isi,{mt:.79,mb:.99,ml:1.19,mr:.79,pertama:true,nomor:/^MDP/.test(lb),satu:/^(URAIAN SINGKAT|NOTA DINAS|HPS|BOQ)$/.test(lb)});return doc.output('arraybuffer')}
/* beberapa dokumen menjadi satu unduhan */
async function kemas(dok,n,ambil,maju){const F=[];for(let i=0;i<dok.length;i++){maju&&maju(i+1,dok.length);await new Promise(z=>setTimeout(z,20));F.push([nmDok(dok[i],n),(await ambil(dok[i])).slice(0)])}
 const satu=F.length===1,nama=satu?F[0][0]:nmFile('DPP '+n).slice(0,120)+'.zip',blob=satu?new Blob([F[0][1]],{type:'application/pdf'}):buatZip(F),fs=F.map(([a,b])=>new File([b],a,{type:'application/pdf'}));
 return{n:F.length,nama,blob,unduh:()=>simpanFile(blob,nama),bagi:()=>navigator.canShare&&navigator.canShare({files:fs})?navigator.share({files:fs}).catch(()=>{}):simpanFile(blob,nama)}}
let pdfjsP=null;function muatPdfjs(){if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);if(pdfjsP)return pdfjsP;
 const V='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
 pdfjsP=new Promise((r,j)=>{const s=document.createElement('script');s.src=V+'pdf.min.js';s.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc=V+'pdf.worker.min.js';r(window.pdfjsLib)};s.onerror=()=>{pdfjsP=null;j(new Error('Penampil PDF gagal dimuat — periksa koneksi.'))};document.head.appendChild(s)});return pdfjsP}
function lihat(L,i0,ambil){
 let o=$('#pdo');if(!o){o=document.createElement('div');o.id='pdo';document.body.appendChild(o)}
 const V={i:i0,z:1,doc:null,tok:0,buf:null};
 o.innerHTML=`<div class="pvb"><button type="button" data-pd="x">✕ Tutup</button><b id="pdJ"></b><button type="button" class="pri" data-pd="dl">Unduh</button></div>
 <div class="pdt">${L.map((f,i)=>`<button type="button" data-pi="${i}">${esc(f.dok)}</button>`).join('')}</div>
 <div class="pds" id="pdS"><div class="pdi" id="pdI"></div></div>
 <div class="pdz"><button type="button" data-pd="-" aria-label="Perkecil">−</button><button type="button" data-pd="0" id="pdZ">100%</button><button type="button" data-pd="+" aria-label="Perbesar">+</button></div>`;
 o.classList.add('on');document.body.style.overflow='hidden';
 const sc=$('#pdS'),inn=$('#pdI');
 const lebar=()=>Math.min(sc.clientWidth-24,900);
 const tutup=()=>{o.classList.remove('on');document.body.style.overflow='';V.tok++;removeEventListener('resize',rs);if(V.doc)V.doc.destroy()};
 let tRen=0;const nanti=()=>{clearTimeout(tRen);tRen=setTimeout(gambar,220)};
 const setZ=(z,cx,cy)=>{z=Math.max(1,Math.min(4,z));const r=sc.getBoundingClientRect();cx=cx==null?r.width/2:cx-r.left;cy=cy==null?r.height/2:cy-r.top;
  const fx=(sc.scrollLeft+cx)/Math.max(1,inn.offsetWidth),fy=(sc.scrollTop+cy)/Math.max(1,inn.offsetHeight);
  V.z=z;inn.style.width=lebar()*z+'px';$('#pdZ').textContent=Math.round(z*100)+'%';
  sc.scrollLeft=fx*inn.offsetWidth-cx;sc.scrollTop=fy*inn.offsetHeight-cy;nanti()};
 const rs=()=>{inn.style.width=lebar()*V.z+'px';nanti()};addEventListener('resize',rs);
 async function gambar(){const d=V.doc;if(!d)return;const tk=V.tok,W=lebar()*V.z,dpr=Math.min(window.devicePixelRatio||1,2);
  for(let p=1;p<=d.numPages;p++){if(tk!==V.tok)return;const cv=inn.querySelector(`canvas[data-p="${p}"]`);if(!cv)continue;
   const pg=await d.getPage(p),v0=pg.getViewport({scale:1}),sk=Math.min(W*dpr/v0.width,4096/v0.width,4096/v0.height);
   if(+cv.dataset.sk===sk)continue;const vp=pg.getViewport({scale:sk});const tmp=document.createElement('canvas');tmp.width=Math.floor(vp.width);tmp.height=Math.floor(vp.height);
   await pg.render({canvasContext:tmp.getContext('2d'),viewport:vp}).promise;if(tk!==V.tok)return;
   cv.width=tmp.width;cv.height=tmp.height;cv.getContext('2d').drawImage(tmp,0,0);cv.dataset.sk=sk}}
 async function buka(i){V.i=i;V.tok++;const tk=V.tok,f=L[i];$('#pdJ').textContent=f.dok;
  o.querySelectorAll('[data-pi]').forEach(b=>b.classList.toggle('on',+b.dataset.pi===i));const ab=o.querySelector(`[data-pi="${i}"]`);ab&&ab.scrollIntoView({block:'nearest',inline:'center'});
  if(V.doc){V.doc.destroy();V.doc=null}V.z=1;inn.style.width=lebar()+'px';$('#pdZ').textContent='100%';sc.scrollTop=0;sc.scrollLeft=0;
  inn.innerHTML='<p class="pdm">Membuat dokumen…</p>';
  try{const [lib,buf]=await Promise.all([muatPdfjs(),ambil(f)]);if(tk!==V.tok)return;V.buf=buf;
   const d=await lib.getDocument({data:new Uint8Array(buf.slice(0))}).promise;if(tk!==V.tok){d.destroy();return}V.doc=d;
   let h='';for(let p=1;p<=d.numPages;p++){const pg=await d.getPage(p),v=pg.getViewport({scale:1});h+=`<div class="pdp" style="aspect-ratio:${v.width}/${v.height}"><canvas data-p="${p}"></canvas></div><div class="pdn">Halaman ${p} dari ${d.numPages}</div>`}
   inn.innerHTML=h;gambar()}
  catch(e){if(tk===V.tok)inn.innerHTML=`<p class="pdm">${esc(e.message)}</p>`}}
 // ketuk halaman = perbesar di titik itu / kembali pas layar
 let gerak=false;
 inn.onclick=e=>{if(gerak)return;const pg=e.target.closest('.pdp');if(!pg)return;setZ(V.z>1.05?1:2.5,e.clientX,e.clientY)};
 // cubit dua jari
 let pin=null;
 sc.addEventListener('touchstart',e=>{if(e.touches.length===2){const [a,b]=e.touches;pin={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:V.z,x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2};gerak=true}else gerak=false},{passive:true});
 sc.addEventListener('touchmove',e=>{if(pin&&e.touches.length===2){e.preventDefault();const [a,b]=e.touches;setZ(pin.z*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pin.d,pin.x,pin.y)}else gerak=true},{passive:false});
 sc.addEventListener('touchend',e=>{if(e.touches.length<2)pin=null;if(!e.touches.length)setTimeout(()=>{gerak=false},60)},{passive:true});
 o.onclick=e=>{const t=e.target.closest('[data-pi]');if(t){buka(+t.dataset.pi);return}
  const b=e.target.closest('[data-pd]');if(!b)return;const a=b.dataset.pd;
  if(a==='x')tutup();else if(a==='+')setZ(V.z+0.5);else if(a==='-')setZ(V.z-0.5);else if(a==='0')setZ(1);
  else if(a==='dl'&&V.buf){const nm=L[V.i].nama,f=new File([V.buf],nm,{type:'application/pdf'});
   if(navigator.canShare&&navigator.canShare({files:[f]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)){navigator.share({files:[f],title:nm}).catch(()=>{});return}
   const u=URL.createObjectURL(f),x=document.createElement('a');x.href=u;x.download=nm;document.body.appendChild(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}};
 buka(i0)}

window.LpseDok={diHP,nmFile,simpanFile,nmDok,cetak,kemas,lihat};
})();
