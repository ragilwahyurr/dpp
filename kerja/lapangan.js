/* Laporan dari lapangan untuk Tim Teknis: foto per minggu, antrean kirim saat tanpa internet, dan laporan mingguan satu halaman.
   Foto dikecilkan di perangkat, disimpan di Google Drive kantor lewat fungsi "arsip"; database hanya mencatat keterangannya.
   Dipakai kerja/index.html lewat LapBuat(ctx). */
window.LapBuat=function(C){
const {$,esc,S,SB,KEY,rpc,tarik,tahap,D,prog0,f2,pct,toast,render,ro}=C;
const HP=matchMedia('(pointer:coarse)').matches?'HP':'laptop',MAKS=6,TH=window.MjTahun?String(MjTahun.n||MjTahun.t):'2026',PUTUS='Tidak ada koneksi internet';
const PA={belum_sambung:'Google Drive kantor belum tersambung. Minta pengelola menyambungkannya di aplikasi Arsip.',izin_gagal:'Google Drive kantor belum memberi izin. Minta pengelola memeriksa sambungannya di aplikasi Arsip.',drive:'Google Drive tidak menjawab.',drive_penuh:'Google Drive kantor sudah penuh.',belum_lengkap:'Foto belum masuk lengkap.',file_salah:'Foto ini tidak bisa disimpan.',penuh:'Sudah ada 6 foto untuk minggu ini.',tidak_ada:'Paket ini belum ada di Daftar Paket.',hanya_lihat:'Akun ini hanya bisa melihat.',sesi_habis:'Sesi berakhir. Masuk lagi.',server:'Server tidak menjawab.'};
const st=document.createElement('style');st.textContent=`
#lpq{margin:0 0 12px;border-radius:12px;padding:11px 14px;font:500 14.5px/1.45 Inter,sans-serif;background:#fff6e2;border:1px solid #f0d28f;color:#5c3900;display:flex;gap:10px 14px;align-items:center;flex-wrap:wrap}#lpq[hidden]{display:none}#lpq span{flex:1 1 200px;min-width:0}#lpq b{font-weight:600}#lpq button{min-height:42px;padding:7px 14px;border-radius:9px;border:1px solid #d9b764;background:#fff;color:#223468;font:600 14px Inter,sans-serif;cursor:pointer}#lpq.jl{background:#eaf0fb;border-color:#c5d2ec;color:#223468}#lpq.bt{background:#fde8e6;border-color:#f0b9b3;color:#7c1d14}#lpq.bt button{border-color:#e0a39c}#lpq button:focus-visible,.ftk button:focus-visible,.ftk a:focus-visible{outline:2px solid #fcb717;outline-offset:2px}
.ftg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:start}.ftg figure{margin:0;position:relative;min-width:0}.ftg .gb{display:block;aspect-ratio:4/3;border-radius:9px;background:#e3e9f5;overflow:hidden}.ftg img{width:100%;height:100%;object-fit:cover;display:block}.ftg figcaption{font-size:13px;color:#55658a;line-height:1.35;margin-top:4px;overflow-wrap:anywhere}.ftg input.kt{width:100%;min-height:40px;margin-top:5px;font-size:16px;padding:6px 9px}.ftg .hx{position:absolute;top:4px;right:4px;width:44px;height:44px;border:0;background:none;padding:0;display:grid;place-items:center;cursor:pointer;min-height:0}.ftg .hx i{width:28px;height:28px;border-radius:50%;background:#0f1e3dd9;color:#fff;display:grid;place-items:center;font:600 17px/1 Inter,sans-serif}.ftg .tg{display:inline-block;border-radius:12px;padding:1px 8px;font:600 12px/1.5 Inter,sans-serif;background:#fff1cf;color:#6b4300}
.ftb{display:flex;gap:10px;flex-wrap:wrap}.ftg+.ftb{margin-top:12px}.ftb label,.ftb button{position:relative;flex:1 1 130px;min-height:46px;display:grid;place-items:center;text-align:center;border-radius:10px;border:1px solid #c5cfe6;background:#fff;color:#223468;font:600 15px Inter,sans-serif;cursor:pointer;padding:6px 12px;overflow:hidden}.ftb label.am,.ftb button.kr{background:#223468;border-color:#223468;color:#fff}.ftb input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;font-size:0}.ftb label:focus-within{outline:2px solid #fcb717;outline-offset:2px}.ftk .note{margin:10px 0 0}.ftk .note:empty{display:none}fieldset[disabled] .ftb{display:none}
.lmb{display:flex;margin:12px 0 0}.lmb button,.lmr{min-height:44px;padding:8px 16px;border-radius:10px;border:1px solid #c5cfe6;background:#fff;color:#223468;font:600 14.5px Inter,sans-serif;cursor:pointer}.tp .hs .lmr{display:block;width:auto;min-height:44px;margin-top:6px;background:#fff;font-weight:600;padding:8px 14px}
#pvo .pvb [data-pv=wa]{background:#0c7a43;border-color:#0c7a43;color:#fff}@media(max-width:600px){.ftg{grid-template-columns:repeat(2,minmax(0,1fr))}#pvo .pvb{flex-wrap:wrap}#pvo .pvb b{order:-1;flex-basis:100%}#pvo .pvb button{flex:1 1 auto}}
.pg .lmt{width:100%;border-collapse:collapse;text-align:center;margin:10px 0 14px}.pg .lmt td,.pg .lmt th{border:1px solid #000;padding:7px}.pg .lmf{display:grid;gap:12px;margin-top:6px}.pg .lmf div{min-width:0}.pg .lmf img{width:100%;aspect-ratio:4/3;object-fit:contain;background:#f1f3f7;display:block;border:1px solid #999}.pg .lmf small{display:block;text-align:center;font-size:13px;margin-top:3px}.pg .lmj{font-weight:700;margin:12px 0 4px}`;document.head.append(st);

/* ---------- simpanan di perangkat: laporan di localStorage, foto di IndexedDB ---------- */
const LSK='kj_antre',baca=()=>{try{return JSON.parse(localStorage.getItem(LSK))||[]}catch(e){return[]}};
const tulis=L=>{try{L.length?localStorage.setItem(LSK,JSON.stringify(L)):localStorage.removeItem(LSK);return true}catch(e){return false}};
const sy=()=>S.me&&S.me.nama,punya=x=>x.u===sy()&&x.th===TH,antre=id=>baca().filter(x=>punya(x)&&(!id||x.id===id));
let DBP=null;const db=()=>DBP||(DBP=new Promise((y,n)=>{const r=indexedDB.open('kj_foto',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'req'});r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)}).catch(e=>{DBP=null;throw e}));
const idb=async(m,f)=>{const d=await db();return new Promise((y,n)=>{const t=d.transaction('f',m),r=f(t.objectStore('f'));t.oncomplete=()=>y(r.result);t.onerror=t.onabort=()=>n(t.error)})};
let FL=[],siapF=null;const muatF=()=>siapF||(siapF=idb('readonly',o=>o.getAll()).then(L=>{FL=(L||[]).sort((a,b)=>a.at-b.at)}).catch(()=>{FL=[]}));
const simpanF=x=>idb('readwrite',o=>o.put(x)),buangF=rq=>{FL=FL.filter(x=>x.req!==rq);if(UR.has(rq)){URL.revokeObjectURL(UR.get(rq));UR.delete(rq)}return idb('readwrite',o=>o.delete(rq)).catch(()=>{})};
const lokal=(id,mg)=>FL.filter(x=>punya(x)&&(!id||x.id===id)&&(mg==null||x.mg===mg)),UR=new Map();
const urlF=x=>{if(!UR.has(x.req))UR.set(x.req,URL.createObjectURL(new Blob([x.buf],{type:'image/jpeg'})));return UR.get(x.req)};

/* laporan yang belum terkirim ikut tampil di perangkat ini */
const entri=(d,w)=>({id:d.id||w.toString(36),minggu:d.wk,tgl:d.tgl,tahap:(t=>d.pho?(t||'Sudah PHO'):t)(C.thpArr(d.tahap).join('; ')),rencana:pct(d.ren),realisasi:pct(d.real),catatan:String(d.cat||'').trim(),oleh:S.me.nama});
const gabung=(id,e)=>{const A=antre(id);if(!A.length)return e;return e.filter(x=>!A.some(a=>a.d.wk===+x.minggu)).concat(A.map(a=>({...entri(a.d,a.at),_antre:1})))};
const inti=e=>e?JSON.stringify([+e.minggu,e.tgl||'',C.thpArr(e.tahap).join('; '),+e.rencana,+e.realisasi,(e.catatan||'').trim()]):'';
function nilaiPrg(k,d,w){const s0=D(k.id).prg||{},v=JSON.parse(JSON.stringify(s0));v.entri=(v.entri||[]).filter(x=>+x.minggu!==d.wk);v.entri.push(entri(d,w||Date.now()));
 v.pwBeda=!!d.pwBeda;v.pengawas=(d.pwBeda?(d.pengawas||''):((D(k.id).ver||{}).orang||'')).trim();const p=v.pho||{};
 /* PHO yang sudah dicatat orang lain tidak dibatalkan oleh laporan lama dari HP */
 v.pho=d.pho?{...p,ok:true,tgl:d.tglPho,no_ba:d.noBa,minggu:(p.ok&&p.minggu)||d.wk}:w&&p.ok&&!d.pho0?p:{...p,ok:false};return v}
function simpanHp(k,d){const x={u:sy(),th:TH,id:k.id,nama:k.nama,at:Date.now(),dasar:d.ex&&!d.ex._antre?inti(d.ex):(antre(k.id).find(a=>a.d.wk===d.wk)||{}).dasar||'',d:{wk:d.wk,id:d.id,tgl:d.tgl,ren:d.ren,real:d.real,tahap:C.thpArr(d.tahap),cat:d.cat,pho:d.pho,pho0:!!((D(k.id).prg||{}).pho||{}).ok,tglPho:d.tglPho,noBa:d.noBa,pengawas:d.pengawas,pwBeda:d.pwBeda}};
 return tulis(baca().filter(a=>!(punya(a)&&a.id===k.id&&a.d.wk===d.wk)).concat(x))}
/* simpan: langsung ke server bila ada internet, bila tidak masuk antrean di HP */
async function simpan(k,d,kirimLangsung){const wk=d.wk;let r='';
 if(navigator.onLine===false||antre(k.id).some(a=>a.d.wk===wk))r='putus';
 else{S.galat='';const janji=kirimLangsung(nilaiPrg(k,d)),ok=await Promise.race([janji,new Promise(y=>setTimeout(()=>y('lama'),15000))]);r=ok===true?'ok':ok==='lama'||S.galat===PUTUS?'putus':'gagal'}
 if(r==='putus'){if(!simpanHp(k,d)){toast(`Penyimpanan ${HP} penuh. Laporan belum tersimpan.`,1);return false}toast(`Disimpan di ${HP}. Terkirim saat ada internet.`)}
 if(r==='gagal')return false;
 await muatF();for(const x of lokal(k.id,wk))if(x.st==='draf'){x.st='antre';await simpanF(x).catch(()=>{})}
 kirim();return true}

/* ---------- pengiriman ---------- */
let jalan=false,ket='',gagalF='';
const beres=x=>tulis(baca().filter(a=>!(a.at===x.at&&a.id===x.id&&a.u===x.u)));
async function kirimLap(){const A=antre().filter(x=>!x.bentrok);if(!A.length)return;await tarik();
 for(const x of A){const k=S.byId[x.id];if(!k)continue;const sv=((D(k.id).prg||{}).entri||[]).find(e=>+e.minggu===x.d.wk),kini=inti(entri(x.d,x.at));
  if(sv&&inti(sv)===kini&&!x.d.pho){beres(x);continue}
  if(sv&&inti(sv)!==x.dasar&&inti(sv)!==kini&&!x.paksa){tulis(baca().map(a=>a.at===x.at&&a.id===x.id?{...a,bentrok:{oleh:sv.oleh||'orang lain',real:sv.realisasi}}:a));continue}
  ket=`Mengirim laporan minggu ke-${x.d.wk}…`;gambar();const v=nilaiPrg(k,x.d,x.at),o=S.DB[k.id],nd={...D(k.id),prg:v};S.DB[k.id]={...(o||{}),data:nd};const th=tahap(k);S.DB[k.id]=o;
  const r=await rpc('mon_simpan',{p_token:S.tok,p_id:k.id,p_bagian:'prg',p_nilai:v,p_tahap:th,p_info:'minggu '+x.d.wk+': '+x.d.real+'% (dari HP)'});
  S.DB[k.id]={data:nd,tahap:th,at:r.at,oleh:S.me.nama};if(S.cur===k.id)S.openAt=r.at;beres(x);segar(k.id)}}
const drv=async(aksi,a)=>{let j;try{const r=await fetch(SB+'/functions/v1/arsip',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({aksi,token:S.tok,...a})});j=await r.json()}catch(e){throw Error(PUTUS)}if(j&&j.error)throw Object.assign(Error(PA[j.error]||PA.server),{k:j.error});return j};
const put=(u,b,h,pg)=>new Promise((y,n)=>{const x=new XMLHttpRequest();x.open('PUT',u);for(const k in h)x.setRequestHeader(k,h[k]);if(pg)x.upload.onprogress=e=>pg(e.loaded);x.onload=()=>y(x);x.onerror=x.ontimeout=()=>n(Error('putus'));x.send(b)}),idDari=x=>{try{return JSON.parse(x.responseText).id||''}catch(e){return''}},PT=8*1048576;
async function kirimDrive(u,f,pg){let o=0,g=0;for(;;){try{const s=Math.min(o+PT,f.size),x=await put(u,f.slice(o,s),{'Content-Range':`bytes ${o}-${s-1}/${f.size}`},v=>pg(Math.min(1,(o+v)/f.size)));
   if(x.status===200||x.status===201)return idDari(x);if(x.status===308){const r=/-(\d+)/.exec(x.getResponseHeader('Range')||'');o=r?+r[1]+1:s;g=0;continue}if([403,404,410].includes(x.status))throw Object.assign(Error(PA.drive),{stop:1});throw Error('putus')}
  catch(e){if(e.stop||++g>5)throw Error(e.stop?e.message:PUTUS);await new Promise(r=>setTimeout(r,Math.min(12000,1000*2**g)));try{const x=await put(u,null,{'Content-Range':`bytes */${f.size}`});if(x.status===200||x.status===201)return idDari(x);if(x.status===308){const r=/-(\d+)/.exec(x.getResponseHeader('Range')||'');if(r)o=+r[1]+1;else if(o<=PT)o=0}}catch(y){}}}}


async function kirimFoto(){await muatF();const A=()=>lokal().filter(x=>x.st==='antre');let n=0,t=A().length;gagalF='';
 for(const x of A()){n++;const um=p=>{ket=`Mengirim foto ${n} dari ${t}${p?', '+p+'%':''}`;gambar()};um(0);
  try{const r=await rpc('mon_foto_mulai',{p_token:S.tok,p_id:x.id,p_mg:x.mg,p_ukuran:x.buf.byteLength,p_data:{req:x.req,ket:x.ket||'',tgl:x.tgl||'',lat:x.lat??null,lng:x.lng??null}});if(r.error)throw Object.assign(Error(PA[r.error]||PA.server),{k:r.error});
   if(!r.siap){const b=new Blob([x.buf],{type:'image/jpeg'}),{url}=await drv('unggah',{file:r.id}),id=await kirimDrive(url,b,v=>um(Math.round(v*100)));await drv('selesai',{file:r.id,drive:id||''})}
   await buangF(x.req);delete SF[x.id];if(S.cur===x.id)isi()}
  catch(e){if(e.message===PUTUS)throw e;gagalF=e.message;if(['belum_sambung','izin_gagal','drive_penuh','sesi_habis'].includes(e.k))break}}}
async function kirim(){if(jalan||!S.tok||!S.me||ro()||S.me.wajib_ganti||navigator.onLine===false)return gambar();await muatF();if(!antre().some(x=>!x.bentrok)&&!lokal().some(x=>x.st==='antre'))return gambar();
 jalan=true;gambar();try{await kirimLap();await kirimFoto()}catch(e){if(e.message!==PUTUS)gagalF=PA[e.message]||e.message}jalan=false;ket='';gambar();isi()}
const sibukIsi=()=>{const a=document.activeElement;return a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)};
function segar(id){const p=S.pd;if(S.cur===id&&S.tab==='prog'&&!sibukIsi()&&(!p||p.k!==id||p.ex&&p.ex._antre&&inti(entri(p,1))===inti(p.ex))){if(p&&p.k===id)S.pd=C.draftProg(S.byId[id],p.wk);const y=scrollY;render();scrollTo(0,y)}}
/* keterangan antrean di atas isi halaman */
const jm=(n,a)=>n?n+' '+a:'';
function gambar(){let e=$('#lpq');const w=$('#wadah');if(!e){if(!w)return;e=document.createElement('div');e.id='lpq';e.hidden=true;e.setAttribute('role','status');const v=$('#view');v.before(e);e.onclick=klik}
 if(!S.me||!S.tok||ro()){e.hidden=true;return}const A=antre(),B=A.find(x=>x.bentrok),nl=A.filter(x=>!x.bentrok).length,nf=lokal().filter(x=>x.st==='antre').length,off=navigator.onLine===false;let h='',c='';
 if(jalan){c='jl';h=`<span>${esc(ket||'Mengirim…')}<br>Jangan tutup aplikasi sampai selesai.</span>`}
 else if(B){c='bt';h=`<span><b>${esc(B.nama)}, minggu ke-${B.d.wk}</b><br>Sudah diisi ${esc(String(B.bentrok.oleh).split(',')[0])} dengan realisasi ${f2(+B.bentrok.real)}%. Isian di ${HP} ini ${f2(pct(B.d.real))}%.</span><button type="button" data-bp="${B.at}">Pakai isian ${HP} ini</button><button type="button" data-bb="${B.at}">Buang isian ${HP} ini</button>`}
 else if(nl||nf)h=`<span><b>${[jm(nl,'laporan'),jm(nf,'foto')].filter(Boolean).join(' dan ')} belum terkirim.</b> ${off?'Terkirim saat aplikasi dibuka dengan internet.':gagalF?esc(gagalF):''}</span>${off?'':'<button type="button" data-kr>Kirim sekarang</button>'}`;
 else if(off)h=`<span><b>Tidak ada internet.</b> Laporan dan foto tetap bisa disimpan di ${HP} ini.</span>`;
 const s=c+h;if(e._h===s)return;e._h=s;e.className=c;e.innerHTML=h;e.hidden=!h}
function klik(e){const b=e.target.closest('button');if(!b)return;if('kr'in b.dataset)return kirim();const at=+(b.dataset.bp||b.dataset.bb);
 if(b.dataset.bp)tulis(baca().map(a=>a.at===at?{...a,bentrok:null,paksa:1}:a));else{if(!confirm(`Buang isian laporan yang tersimpan di ${HP} ini?`))return;tulis(baca().filter(a=>a.at!==at))}if(S.pd&&S.byId[S.pd.k])S.pd=C.draftProg(S.byId[S.pd.k],S.pd.wk);render();gambar();kirim()}

/* ---------- foto ---------- */
const SF={},TK={};
async function daftarF(id){if(SF[id])return SF[id];const L=await rpc('mon_foto',{p_token:S.tok,p_id:id});return SF[id]=L||[]}
async function tiket(L){const B=L.filter(x=>!TK[x.id]||Date.now()-TK[x.id].at>3e6);for(let i=0;i<B.length;i+=12){const t=await rpc('mon_foto_tiket',{p_token:S.tok,p_file:B.slice(i,i+12).map(x=>x.id)});for(const a in t)TK[a]={t:t[a],at:Date.now()}}}
const urlS=(id,kc)=>TK[id]?SB+'/functions/v1/arsip?t='+TK[id].t+(kc?'&k=1':''):'';
const jam=s=>{if(!s)return'';const[a,b]=s.split('T'),[y,m,d]=a.split('-').map(Number);return d+' '+['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][m-1]+' '+y+(b?' '+b.slice(0,5).replace(':','.'):'')};
const isoL=d=>{const z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'T'+z(d.getHours())+':'+z(d.getMinutes())};
const kartu=()=>'<div class="card ftk"><h2>Foto lapangan<span class="r muted" id="ftN"></span></h2><div id="ftI"><p class="note" style="margin:0">Memuat foto…</p></div></div>';
let seri=0;
async function isi(){const w=$('#ftI');if(!w||!S.pd)return;const id=S.pd.k,mg=S.pd.wk,no=++seri;await muatF();let R=SF[id]||null,ol='';
 const g=()=>{if(no!==seri||!w.isConnected)return;const a=document.activeElement;if(a&&a.classList.contains('kt')&&w.contains(a))return;
  const P=lokal(id,mg),Q=(R||[]).filter(x=>x.mg===mg&&!P.some(p=>p.req===x.req)),n=P.length+Q.length,dr=P.filter(x=>x.st==='draf').length;$('#ftN').textContent=n?n+' dari '+MAKS:'';
  const fig=(src,isiK,x,l)=>`<figure>${l?`<a class="gb" href="${esc(l)}" target="_blank" rel="noopener" aria-label="Buka foto ${esc(x.ket||'')}">`:'<span class="gb">'}${src?`<img src="${esc(src)}" alt="${esc(x.ket||'Foto lapangan')}" loading="lazy">`:''}${l?'</a>':'</span>'}${isiK}</figure>`;
  const hx=a=>ro()?'':`<button type="button" class="hx" ${a} aria-label="Hapus foto"><i>×</i></button>`;
  w.innerHTML=(n?`<div class="ftg">${Q.map(x=>fig(urlS(x.id,1),`<figcaption>${esc([x.ket,jam(x.tgl)].filter(Boolean).join(', '))}</figcaption>${x.hapus?hx(`data-hs="${x.id}"`):''}`,x,urlS(x.id))).join('')}${P.map(x=>fig(urlF(x),`${x.st==='draf'?`<input class="kt in" data-kf="${x.req}" value="${esc(x.ket||'')}" maxlength="120" placeholder="Keterangan" aria-label="Keterangan foto">`:`<figcaption><span class="tg">Belum terkirim</span>${x.ket?' '+esc(x.ket):''}</figcaption>`}${jalan&&x.st==='antre'?'':hx(`data-hl="${x.req}"`)}`,x)).join('')}</div>`:ro()?`<p class="note" style="margin:0">${ol||'Belum ada foto minggu ini.'}</p>`:'')
  +(ro()||n>=MAKS?'':`<div class="ftb">${matchMedia('(pointer:coarse)').matches?'<label class="am">Ambil foto<input type="file" accept="image/*" capture="environment" data-ft="1" aria-label="Ambil foto"></label>':''}<label>${matchMedia('(pointer:coarse)').matches?'Dari galeri':'Pilih foto'}<input type="file" accept="image/*" multiple data-ft="0" aria-label="Pilih foto"></label></div>`)
  +(dr&&S.pd.saved?`<div class="ftb" style="margin-top:10px"><button type="button" class="kr" data-kf1>Kirim ${dr} foto</button></div>`:'')+`<p class="note" id="ftM" role="status">${esc(ro()?'':ol||ingat(R,mg,n))}</p>`};
 if(R)try{await tiket(R.filter(x=>x.mg===mg))}catch(e){}else if(navigator.onLine===false){ol='Foto yang sudah terkirim tampil saat ada internet.'}
 if(R||ol)return g();g();
 try{R=await daftarF(id);await tiket(R.filter(x=>x.mg===mg))}catch(e){ol=e.message===PUTUS?'Foto yang sudah terkirim tampil saat ada internet.':'Foto belum bisa dimuat.'}g()}
/* foto 0, 50, dan 100 persen dipakai untuk lampiran SPJ */
function ingat(R,mg,n){if(n||!S.pd)return'';const r=pct(S.pd.real),e=C.prog({id:S.pd.k}).filter(x=>+x.minggu<mg).pop(),l=e?+e.realisasi:0;if(mg===1)return'Ambil juga foto 0% sebelum pekerjaan dimulai, untuk lampiran SPJ.';if(r>=100&&l<100)return'Ambil foto 100% untuk lampiran SPJ.';if(r>=50&&l<50)return'Ambil foto 50% untuk lampiran SPJ.';return''}
/* tanggal dan lokasi asli dari foto galeri; bila tidak ada, tidak ditulis */
function exif(b){const o={};try{const v=new DataView(b);if(v.getUint16(0)!==0xFFD8)return o;let p=2;while(p<v.byteLength-4){const m=v.getUint16(p),l=v.getUint16(p+2);if(m===0xFFE1&&v.getUint32(p+4)===0x45786966){const t=p+10,le=v.getUint16(t)===0x4949,u2=q=>v.getUint16(q,le),u4=q=>v.getUint32(q,le),
   ifd=q=>{const r={},n=u2(q);for(let i=0;i<n;i++){const e=q+2+i*12;r[u2(e)]={n:u4(e+4),e,o:t+u4(e+8)}}return r},tx=x=>{let s='';for(let i=0;i<x.n-1;i++)s+=String.fromCharCode(v.getUint8(x.o+i));return s},rs=x=>[0,1,2].map(i=>u4(x.o+i*8)/(u4(x.o+i*8+4)||1)),A=ifd(t+u4(t+4));
   if(A[0x8769]){const E=ifd(A[0x8769].o),d=E[0x9003]&&tx(E[0x9003]),m=/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(d||'');if(m&&+m[1]>2000)o.tgl=`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}`}
   if(A[0x8825]){const G=ifd(A[0x8825].o);if(G[2]&&G[4]){const a=rs(G[2]),c=rs(G[4]),k=x=>x[0]+x[1]/60+x[2]/3600,s=x=>String.fromCharCode(v.getUint8(x.e+8));const la=k(a)*(s(G[1])==='S'?-1:1),lo=k(c)*(s(G[3])==='W'?-1:1);if(isFinite(la)&&isFinite(lo)&&(la||lo)){o.lat=la;o.lng=lo}}}return o}
   if((m&0xFF00)!==0xFF00)break;p+=2+l}}catch(e){}return o}
const lokasi=()=>new Promise(y=>{if(!navigator.geolocation)return y(null);let s=0;const z=v=>{if(!s){s=1;y(v)}};setTimeout(()=>z(null),9000);navigator.geolocation.getCurrentPosition(p=>z({lat:+p.coords.latitude.toFixed(5),lng:+p.coords.longitude.toFixed(5)}),()=>z(null),{enableHighAccuracy:true,timeout:8500,maximumAge:120000})});
async function kecil(f,cap){const u=URL.createObjectURL(f),i=new Image();try{await new Promise((a,b)=>{i.onload=a;i.onerror=()=>b(Error('Foto ini tidak bisa dibuka. Pakai JPG atau PNG.'));i.src=u});const s=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);
  if(cap){let z=Math.max(16,Math.round(Math.min(c.width,c.height)/24));x.font=`600 ${z}px Inter,Arial,sans-serif`;while(z>11&&x.measureText(cap).width>c.width-z*1.4){z--;x.font=`600 ${z}px Inter,Arial,sans-serif`}const h=Math.round(z*1.9);x.fillStyle='rgba(15,30,61,.78)';x.fillRect(0,c.height-h,c.width,h);x.fillStyle='#fff';x.textBaseline='middle';x.fillText(cap,Math.round(z*.7),c.height-h/2)}
  const bl=await new Promise(y=>c.toBlob(y,'image/jpeg',.74));c.width=c.height=0;if(!bl)throw Error('Foto gagal disiapkan.');return bl.arrayBuffer()}finally{URL.revokeObjectURL(u)}}
const lokT=(a,b)=>a==null?'':`${Math.abs(a).toFixed(5)} ${a<0?'LS':'LU'} ${Math.abs(b).toFixed(5)} ${b<0?'BB':'BT'}`;
let olah=false;
async function tambah(L,kam){if(olah||!L.length||!S.pd)return;olah=true;const id=S.pd.k,mg=S.pd.wk,k=S.byId[id],um=t=>{const e=$('#ftM');if(e&&S.pd&&S.pd.k===id&&S.pd.wk===mg)e.textContent=t};let er='';
 try{await muatF();const ad=lokal(id,mg).length+(SF[id]||[]).filter(x=>x.mg===mg).length,sisa=MAKS-ad;if(L.length>sisa)er=`Paling banyak ${MAKS} foto per minggu. ${sisa} foto pertama yang dipakai.`;
  const wk=isoL(new Date());let lk=null;if(kam){um('Mencari lokasi…');lk=await lokasi()}let n=0;
  for(const f of L.slice(0,sisa)){um(`Menyiapkan foto ${++n} dari ${Math.min(sisa,L.length)}…`);if(!/^image\//.test(f.type)&&!/\.(jpe?g|png|heic|webp)$/i.test(f.name)){er='Pilih file foto.';continue}
   const q=exif(await f.slice(0,262144).arrayBuffer()),m=kam?{tgl:wk,...(lk||(q.lat!=null?{lat:+q.lat.toFixed(5),lng:+q.lng.toFixed(5)}:{}))}:{tgl:q.tgl||'',...(q.lat!=null?{lat:+q.lat.toFixed(5),lng:+q.lng.toFixed(5)}:{})};
   const x={req:crypto.randomUUID(),u:sy(),th:TH,id,mg,ket:'',st:'draf',at:Date.now()*10+n,...m,buf:await kecil(f,[jam(m.tgl),lokT(m.lat,m.lng)].filter(Boolean).join('   '))};
   try{await simpanF(x)}catch(e){throw Error(`Penyimpanan ${HP} penuh. Kosongkan sedikit, lalu coba lagi.`)}FL.push(x)}
  if(kam&&!lk&&!er)er='Foto tersimpan tanpa lokasi. Izinkan akses lokasi di HP supaya lokasinya tercantum.'}catch(e){er=e.message||'Foto gagal disiapkan.'}
 olah=false;await isi();if(er)um(er)}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.ft){const L=[...t.files];t.value='';tambah(L,t.dataset.ft==='1')}});
document.addEventListener('input',e=>{const r=e.target.dataset&&e.target.dataset.kf;if(!r)return;const x=FL.find(y=>y.req===r);if(x){x.ket=e.target.value;clearTimeout(x._t);const{_t,...z}=x;const t=setTimeout(()=>simpanF(z).catch(()=>{}),400);Object.defineProperty(x,'_t',{value:t,writable:true,configurable:true,enumerable:false})}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-hs],[data-hl],[data-kf1],[data-lm]');if(!b)return;
 if(b.dataset.lm){e.preventDefault();e.stopPropagation();return laporan(S.byId[S.cur],+b.dataset.lm,b)}
 if('kf1'in b.dataset){b.disabled=true;for(const x of lokal(S.pd.k,S.pd.wk))if(x.st==='draf'){x.st='antre';await simpanF(x).catch(()=>{})}await isi();return kirim()}
 if(!confirm('Hapus foto ini?'))return;
 if(b.dataset.hl){await buangF(b.dataset.hl);gambar();return isi()}
 b.disabled=true;try{await drv('buang',{file:b.dataset.hs});const id=S.pd.k;if(SF[id])SF[id]=SF[id].filter(x=>x.id!==b.dataset.hs);isi()}catch(x){b.disabled=false;toast(x.message,1)}},true);

/* ---------- laporan mingguan satu halaman ---------- */
let FW=null;
async function laporan(k,mg,btn){const r=C.prog(k).find(x=>+x.minggu===mg);if(!r)return;const t0=btn.textContent;btn.disabled=true;btn.textContent='Menyiapkan…';
 try{await muatF();let R=[],ol='';try{R=(await daftarF(k.id)).filter(x=>x.mg===mg);await tiket(R)}catch(e){ol='Foto yang sudah terkirim belum bisa dimuat tanpa internet.'}
  const P=lokal(k.id,mg),F=[];for(const x of R.filter(x=>!P.some(p=>p.req===x.req)))try{const q=await fetch(urlS(x.id));if(!q.ok)throw 0;F.push({src:URL.createObjectURL(await q.blob()),ket:x.ket})}catch(e){ol='Sebagian foto belum bisa dimuat. Coba lagi saat internet lancar.'}
  P.forEach(x=>F.push({src:urlF(x),ket:x.ket}));if(ol)toast(ol,1);
  const sp=C.spjOf(k,'fsk')||{},w=C.waktuPaket(k),dv=pct(r.rencana)!=null?+r.realisasi-+r.rencana:null,nk=F.length>4?3:F.length===1?1:2,an=a=>a==null?'–':f2(+a)+'%';
  const B=[C.kop()+`<div class="ttl">LAPORAN MINGGUAN KE-${mg}</div><div style="text-align:center;margin-bottom:12px">${esc(C.hariTgl(r.tgl))}</div>`+C.kvt([['Pekerjaan','<b>'+esc(k.nama)+'</b>'],['Penyedia',esc(sp.penyedia||C.penyedia(k,'fsk')||'–')],...(sp.noSPK?[['Nomor kontrak',esc(sp.noSPK)]]:[]),...(w.akhir?[['Akhir kontrak',esc(C.tgl(w.akhir))]]:[])])
   +`<table class="lmt"><tr><th>Rencana</th><th>Realisasi</th><th>Deviasi</th></tr><tr><td>${an(pct(r.rencana))}</td><td><b>${an(r.realisasi)}</b></td><td>${dv==null?'–':(dv>0?'+':dv<0?'−':'')+f2(Math.abs(dv))+'%'}</td></tr></table>`+C.kvt([['Tahap pekerjaan',esc(C.thpArr(r.tahap).join(', ')||'–')],['Catatan lapangan',esc(r.catatan||'–').replace(/\n/g,'<br>')]])];
  if(F.length)B.push(`<div class="lmj">Foto lapangan</div><div class="lmf" style="grid-template-columns:repeat(${nk},1fr);${nk===1?'max-width:440px;margin-left:auto;margin-right:auto':''}">${F.map(x=>`<div><img src="${x.src}"><small>${esc(x.ket||'')}</small></div>`).join('')}</div>`);
  B.push(`<div style="display:flex;justify-content:flex-end;margin-top:18px">${C.ttd('Tim Teknis,',r.oleh||'')}</div>`);
  const doc={judul:`Laporan minggu ${mg} ${k.nama}`,B};await C.pratinjau(doc);const o=$('#pvo'),wa=document.createElement('button');wa.type='button';wa.dataset.pv='wa';wa.disabled=true;wa.textContent='Menyiapkan WA…';o.querySelector('.pvb').append(wa);FW=null;
  const tk=`Laporan mingguan ke-${mg}\n${k.nama}\nRencana ${an(pct(r.rencana))}, realisasi ${an(r.realisasi)}${dv==null?'':', deviasi '+(dv>0?'+':dv<0?'-':'')+f2(Math.abs(dv))+'%'}`;
  /* PDF disiapkan lebih dulu supaya menu berbagi langsung terbuka saat tombol ditekan */
  C.berkasPdf(doc).then(f=>{if(!wa.isConnected)return;FW=f;wa.disabled=false;wa.textContent='Kirim WA'}).catch(()=>{wa.disabled=false;wa.textContent='Kirim WA'});
  wa.onclick=async e=>{e.stopPropagation();if(FW&&navigator.canShare&&navigator.canShare({files:[FW]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[FW],text:tk});return}catch(x){if(x.name==='AbortError')return}}
   if(FW){const a=document.createElement('a');a.href=URL.createObjectURL(FW);a.download=FW.name;document.body.append(a);a.click();a.remove();toast('PDF diunduh. Lampirkan di WhatsApp yang terbuka.')}open('https://wa.me/?text='+encodeURIComponent(tk),'_blank','noopener')}}
 catch(e){toast(e.message||'Laporan gagal disusun.',1)}finally{btn.disabled=false;btn.textContent=t0}}

addEventListener('online',()=>{gambar();kirim();isi()});addEventListener('offline',gambar);
addEventListener('beforeunload',e=>{if(jalan)e.preventDefault()});setInterval(()=>{if(!document.hidden&&!gagalF)kirim()},30000);
return{gabung,simpan,kartu,isi,gambar,kirim,laporan,drv,kirimDrive};
};
