/* Sambungan ke aplikasi Nomor Surat (dpp/surat).
   Tombol "Ambil nomor" di samping isian No. BA dan nomor kontrak (SPPBJ, SPK, SPL, SPMK, rapat persiapan, MC-0). Nomor dibagikan database (spj_nomor_ambil) dan langsung tercatat di buku nomor.
   Dipakai oleh index.html lewat: window.NOMOR.tombol(k), window.SPJNO (rpc), window.SPJ.P/setVal/view. */
{
const J={noUnd:['UND','Undangan pemeriksaan'],noBAV:['BAV','BA Verifikasi'],noBAPP:['BAPP','BA Pemeriksaan'],noBAST:['BAST','BA Serah Terima'],noBAP:['BAP','BA Pembayaran'],
 /* bagian Kontrak; unsur ke-3 = awalan uraian untuk surat yang tidak punya jenis sendiri */
 noSPPBJ:['SPPBJ','SPPBJ'],noSPK:['SPK','SPK'],noSPL:['SPL','Penyerahan Lapangan'],noSPMK:['SPMK','SPMK'],noPCM:['LAIN','BA Rapat Persiapan','BA Rapat Persiapan Pelaksanaan'],noMC0:['LAIN','BA Pemeriksaan Bersama (MC-0)','BA Pemeriksaan Bersama (MC-0)'],
 noADP:['LAIN','BA Pemeriksaan Lapangan','BA Pemeriksaan Lapangan Adendum'],noADN:['LAIN','BA Negosiasi Harga','BA Negosiasi Harga Adendum'],noADS:['LAIN','Surat Persetujuan Pemberian Kesempatan','Surat Persetujuan Pemberian Kesempatan'],noADK:['LAIN','SK KPA Pemberian Kesempatan','SK KPA Pemberian Kesempatan'],noADD:['ADD','Adendum']};
/* buku nomor di database dimulai tanggal ini; sebelumnya masih di Excel */
const AWAL='2026-12-01';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const HR=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],BL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const dt=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c,12)},tg=(s,h=1)=>{const d=dt(s);return(h?HR[d.getDay()]+', ':'')+d.getDate()+' '+BL[d.getMonth()]+' '+d.getFullYear()};
const no=(k,n)=>n?k+'.'+n:String(k),uuid=()=>crypto.randomUUID();
const kata=s=>new Set(String(s||'').toLowerCase().replace(/100\s*%/g,' ').replace(/\bpws\b/g,'pengawasan').replace(/\brehab\b/g,'rehabilitasi').replace(/[^a-z0-9]+/g,' ').split(' ').filter(w=>w&&!['desa','kec','kecamatan','kab','kabupaten','pek','pekerjaan','bangunan','di','dan'].includes(w)));
function mirip(a,b){const A=kata(a),B=kata(b);if(!A.size||!B.size||A.has('pengawasan')!==B.has('pengawasan')||A.has('perencanaan')!==B.has('perencanaan'))return 0;let n=0;A.forEach(w=>{if(B.has(w))n++});return 2*n/(A.size+B.size)}
const st=document.createElement('style');st.textContent=`
.nobrs{display:flex;gap:8px;align-items:stretch}.nobrs input{flex:1 1 70px;min-width:0}.nobk{flex:none;min-height:44px;padding:4px 12px;border-radius:10px;background:#223468;border:1px solid #223468;color:#fff;font:600 14px Inter,sans-serif;cursor:pointer}
#nbD{border:0;border-radius:16px;padding:20px;width:min(540px,calc(100vw - 24px));max-height:calc(100% - 32px);box-sizing:border-box;background:#fff;color:#0f1e3d;font:16px/1.5 Inter,system-ui,sans-serif;box-shadow:0 20px 60px #0f1e3d55}#nbD::backdrop{background:#0f1e3d99}
#nbD h2{font:700 18px/1.25 Inter,sans-serif;margin:0}#nbD .h{display:flex;gap:10px;align-items:center;justify-content:space-between;margin-bottom:10px}#nbD p{margin:0 0 10px}#nbD .m{color:#55658a;font-size:14px}
#nbD button{min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid #d5def0;background:#fff;color:#0f1e3d;font:600 15px Inter,sans-serif;cursor:pointer}#nbD button:disabled{opacity:.5}#nbD button:focus-visible,.nobk:focus-visible{outline:2px solid #fcb717;outline-offset:2px}
#nbD .w{padding:10px 12px;border-radius:10px;font-size:14px;background:#fff4d6;color:#5c3900}#nbD .e{background:#fde8e6;color:#8f1b12}#nbD .o{background:#e2f5ea;color:#0a5a33}
#nbD .r{border:1px solid #d5def0;border-radius:12px;padding:10px 12px;margin-bottom:8px;font-size:14px;overflow-wrap:anywhere}#nbD .r b{font-size:20px;display:block;line-height:1.2}#nbD .r button{margin-top:8px;width:100%}
#nbD .pri{background:#fcb717!important;border-color:#e9a40c!important;color:#223468!important}#nbD .big{width:100%;min-height:52px!important;margin-top:4px}`;document.head.append(st);
const d=document.createElement('dialog');d.id='nbD';d.setAttribute('aria-labelledby','nbT');document.body.append(d);
d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()});
let C=null;
const isi=h=>{d.innerHTML=`<div class="h"><h2 id="nbT">Nomor ${esc(C.l)}</h2><button type="button" data-x>Tutup</button></div>${C.tgl?`<p class="m">${esc(C.nama)}<br>${esc(C.t||'Penyedia belum diisi')}<br>${tg(C.tgl)}</p>`:''}${h}`;if(!d.open)d.showModal()};
const salah=e=>{const m=e?.message||'',k=m.match(/^kode_dipakai (\d{4}-\d\d-\d\d)/);return k?`Kode hari ini sudah dipakai untuk ${tg(k[1])}. Minta pengelola memeriksa hari libur di aplikasi Nomor Surat.`:({bukan_hari_kerja:'Tanggal ini hari libur, atau kode harinya belum diatur di aplikasi Nomor Surat.',hanya_lihat:'Akun atasan hanya bisa melihat.',data_salah:'Nama paket atau penyedia belum lengkap.'}[m]||(e?.code==='unavailable'&&/koneksi/i.test(m)?'Tidak ada sambungan internet. Coba lagi.':'Belum bisa terhubung ke buku nomor. Coba lagi.'))};
function tulis(n,tgl){const A=window.SPJ;if(A.P().key!==C.key){d.close();return false}const y=scrollY;if(tgl&&tgl!==C.tgl)A.setVal('pk','tgl'+C.k.slice(2),tgl);A.setVal('pk',C.k,n);A.view();scrollTo(0,y);return true}
async function buka(k){const A=window.SPJ,p=A.P();let[j,l,pre='']=J[k];if(k==='noSPK'&&A.M()==='fsk'&&/Surat Perjanjian/.test(document.querySelector('label[for=f-pk-noSPK] span')?.textContent||'')){j='SP';l='Surat Perjanjian'}
 if(k==='noADP'&&(p._ad||[]).some(a=>a.st==='kirim'&&a.isi.jenis==='kesempatan'))l=pre='BA Pemberian Kesempatan';
 C={k,j,l,pre,key:p.key,nama:String(p.nama||'').trim(),t:String(p.penyedia||'').trim(),tgl:p['tgl'+k.slice(2)]||'',kini:String(p[k+'U']||p[k]||'').trim(),mode:A.M(),req:uuid()};const c=C;
 if(!C.tgl)return isi('<p class="w">Isi tanggal dokumennya dulu. Nomor mengikuti tanggal itu.</p>');
 if(C.tgl<AWAL)return isi(`<p class="w">Surat sebelum ${tg(AWAL,0)} masih dicatat di buku Excel, jadi nomornya belum bisa diambil dari sini. Ketik nomor dari buku Excel di isiannya.</p>`);
 C.u=(pre?pre+' ':'')+C.nama;
 isi('<p class="m">Memeriksa buku nomor…</p>');
 let r;try{r=await window.SPJNO.cek({p_tgl:C.tgl,p_j:j,p_no:C.kini||null})}catch(e){if(C===c&&d.open)isi(`<p class="w e">${esc(salah(e))}</p><button type="button" class="big" data-ul>Coba lagi</button>`);return}
 if(C!==c||!d.open)return;
 const L=r.calon.map(([kd,n,tgl,u,t])=>({no:no(kd,n),tgl,u,t,s:mirip(C.u,u)})).filter(x=>x.s>=.72&&(!C.pre||x.u.startsWith(C.pre))).sort((a,b)=>(b.s-a.s)||(a.tgl<b.tgl?1:-1)).slice(0,4);C.L=L;
 const nrm=v=>{const m=v.match(/^(\d+)(?:\.0*(\d+))?$/);return m?no(+m[1],+(m[2]||0)):v},kini=nrm(C.kini),cocok=L.find(x=>x.no===kini);let s='';
 if(C.kini){const z=r.isi&&r.isi[0];s=cocok?(cocok.tgl===C.tgl?`<p class="w o">Nomor ${esc(C.kini)} sudah tercatat di buku nomor untuk paket ini.</p>`:`<p class="w">Nomor ${esc(C.kini)} di buku nomor bertanggal ${tg(cocok.tgl)}, berbeda dengan tanggal di sini.</p>`):z?`<p class="w e">Nomor ${esc(C.kini)} di buku nomor dipakai untuk: ${esc(z.j)} ${esc(z.u)}${z.t?' ('+esc(z.t)+')':''}${z.x?', sudah dibatalkan':''}. Periksa lagi.</p>`:`<p class="w">Nomor ${esc(C.kini)} belum ada di buku nomor.</p>`}
 /* tanggal dokumen lapangan hanya diubah tim teknis */const R=L.filter(x=>(x.no!==kini||x.tgl!==C.tgl)&&(x.tgl===C.tgl||C.mode!=='fsk'||!['noSPL','noPCM','noMC0','noADP','noADS','noADK','noADN','noADD'].includes(C.k)));
 if(R.length)s+=`<p style="margin-top:12px"><strong>Sudah tercatat untuk paket ini</strong></p>${R.map(x=>`<div class="r"><b>${x.no}</b>${tg(x.tgl)}<br>${esc(x.u)}<br>${esc(x.t)}<button type="button" data-pk="${L.indexOf(x)}"${C.kini?'':' class="pri"'}>${x.tgl===C.tgl?'Pakai nomor ini':'Pakai, tanggal ikut menjadi '+tg(x.tgl,0)}</button></div>`).join('')}`;
 if(r.kode==null)s+='<p class="w">Tanggal ini hari libur, atau kode harinya belum diatur. Ganti tanggalnya untuk mengambil nomor baru.</p>';
 else if(!C.t)s+='<p class="w">Isi nama perusahaan penyedia dulu untuk mengambil nomor baru.</p>';
 else s+=`<button type="button" class="big${L.length||C.kini?'':' pri'}" data-br>Ambil nomor baru ${no(r.kode,r.berikut)}</button>`;
 isi(s)}
d.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if('ul'in b.dataset)return buka(C.k);
 if(b.dataset.pk!==undefined){const x=C.L[b.dataset.pk];if(tulis(x.no,x.tgl))isi(`<p class="w o">Nomor ${x.no} sudah dipasang.</p>`);return}
 if('br'in b.dataset){b.disabled=true;b.textContent='Mengambil nomor…';const c=C,a={p_tgl:c.tgl,p_j:c.j,p_k:c.mode,p_u:c.u,p_t:c.t,p_paket:c.mode+'|'+c.key,p_req:c.req};let r,er;
  for(let i=0;i<3&&!r;i++){try{r=await window.SPJNO.ambil(a)}catch(x){er=x;if(!/koneksi/i.test(x.message||''))break;await new Promise(z=>setTimeout(z,900*(i+1)))}}
  if(C!==c)return;if(!r){b.disabled=false;b.textContent='Coba ambil lagi';let w=d.querySelector('.gg');if(!w){w=document.createElement('p');w.className='w e gg';b.before(w)}w.textContent=salah(er);return}
  if(tulis(r.no))isi(`<p class="w o">Nomor <strong>${r.no}</strong> sudah dipasang dan tercatat di aplikasi Nomor Surat atas nama ${esc(r.oleh)}.</p>`)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-nomor]');if(b){e.preventDefault();e.stopPropagation();buka(b.dataset.nomor)}},true);
window.NOMOR={bungkus:(scope,k,inp)=>scope==='pk'&&J[k]&&window.SPJNO&&window.SPJNO.bisa()?`<div class="nobrs">${inp}<button type="button" class="nobk" data-nomor="${k}">${/ value=""/.test(inp)?"Ambil nomor":"Cek nomor"}</button></div>`:inp};
}
