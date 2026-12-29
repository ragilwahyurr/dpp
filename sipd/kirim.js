/* Kirim paket dari SIPD ke Daftar Paket, Tim Teknis, Monitoring, dan Kontrak & SPJ pada tahun yang sama */
(function(G){
const st=x=>x&&x!=='-'?String(x):'';
/* isian awal LPSE paket baru, memakai rumus yang sama dengan LPSE di Tim Teknis */
function lpse(j,nama,pagu,T,R,tender){const m={fsk:'fisik',prc:'perencanaan',pws:'pengawasan'}[j],n=R[m]({nama,pagu,tanggal:'',uraian:[],alat:[],masa:''},T).nilai,P=[];
 const add=(a,b,c)=>{if(st(a))P.push({jabatan:st(a),keahlian:st(b),pendidikan:st(c)})};
 if(j==='fsk'){const w=/pengalaman (\d+) tahun/i.exec(n.tenaga1);add('Pelaksana Lapangan',n.sertifikat1,w?'Pengalaman '+w[1]+' Tahun':'');add('Petugas K3','SKT atau SKK Petugas K3 Konstruksi','Pengalaman 0 Tahun')}
 else if(j==='prc'){add(n.ta1,n.keahlian1,n.pendidikan1);for(const i of[2,3,4])add(n['ta'+i],n['keahlian'+i],n['pendidikan'+i]);add(n.pendukung1,'Tenaga pendukung',n.pendidikanP1);add(n.pendukung2,'Tenaga pendukung',n.pendidikanP2)}
 else{add(n.ta1,n.keahlian1,n.pendidikan1);add('Ahli K3 Konstruksi','SKA Ahli K3 Konstruksi (Muda) Atau SKK Ahli Muda K3 Konstruksi (Jenjang 7)','Sarjana S1/D4 Terapan');P.push({jabatan:'Inspector : Sarjana Teknik Sipil S1/D4 Terapan, pengalaman min. 1 (satu) Tahun',keahlian:'Tenaga pendukung',pendidikan:''})}
 /* nama desa yang tertulis di nama paket didahulukan dari daftar kata kunci */
 const d=/\bDesa\s+([A-Z][\w']*(?:\s+(?!Kec|RT|RW|Kab|Jl|Desa|Kuaro)[A-Z][\w']*)*)/.exec(nama),o={sbu:st(n.sbu),lokasi:d?'Desa '+d[1]:st(n.lokasi),hps:j==='prc'?+n.hps||0:0,personil:P,masa:'',masaEdit:j!=='pws'||!!tender,alat:j==='fsk'?['','','']:[]};
 if(j==='prc'){o.masa=st(n.masa);o.masaOtomatis='Otomatis (dari pagu)'}
 if(j==='pws')Object.assign(o,{tender:!!tender,tanggalEdit:!!tender,catatanMasa:tender?'':'Fisik PL: masa mengikuti masa pelaksanaan Fisik Murni.',catatanTanggal:tender?'':'Fisik PL: tanggal mengikuti MDP Fisik Murni.'});
 return o}
/* kunci paket di Kontrak & SPJ */
const kunci=s=>String(s||'').toLowerCase().replace(/\bperencanaan\s+perencanaan\b/g,'perencanaan').replace(/[^a-z0-9]+/g,' ').replace(/\b(rt|rw)\s*0*(\d+)/g,'$1 $2').replace(/\s+/g,' ').trim();
const rapi=s=>String(s||'').replace(/\s+/g,' ').trim(),JN={fsk:'Fisik',prc:'Perencanaan',pws:'Pengawasan'};
/* satu paket SIPD menjadi fisik, perencanaan, dan pengawasan */
function pecah(p){const nm=rapi(p.nama),b=[['fsk',nm,p.fisik],['prc','Perencanaan '+nm,p.nprc],['pws','Pengawasan '+nm,p.npws]];
 return b.filter(x=>Math.round(x[2])>0).map(([j,n,v])=>{v=Math.round(v);return{j,nama:n,pagu:v,rek:p.rek&&p.rek.kode||'',rekNama:p.rek&&p.rek.nama||'',metode:j==='fsk'?v>4e8?'Tender':'PL':v>1e8?'Seleksi':'PL',key:kunci(n)}})}
/* bandingkan paket SIPD dengan yang sudah terkirim */
/* pembayaran retensi tahun lalu bukan pekerjaan tahun ini, jadi tidak ikut dikirim */
function banding(P,ada,jar){P=P.filter(p=>!(jar?/retensi|hutang/i:/retensi/i).test(p.nama));const A={},rp=n=>'Rp '+Math.round(+n||0).toLocaleString('id-ID');for(const x of ada)(A[x.rka]=A[x.rka]||[]).push(x);
 const L=P.map(p=>{const b=pecah(p),q=(A[p.id]||[]),hidup=q.filter(x=>x.aktif),kt=hidup.some(x=>x.kontrak),u=[];
  if(hidup.length)for(const j of['fsk','prc','pws']){const n=b.find(x=>x.j===j),o=hidup.find(x=>x.j===j);if(n&&!o)u.push(JN[j]+' baru '+rp(n.pagu));else if(!n&&o)u.push(JN[j]+(o.kontrak?' dihapus, tetap dipertahankan karena sudah kontrak':' dihapus'));else if(n&&o){
    if(+o.pagu!==n.pagu)u.push(`${JN[j]} ${rp(o.pagu)} → ${rp(n.pagu)}`);if(!kt&&j==='fsk'&&rapi(o.nama)!==n.nama)u.push('Nama semula: '+o.nama);if(!kt&&o.metode!==n.metode)u.push(`${JN[j]} ${o.metode} → ${n.metode}`);if(o.rek!==n.rek)u.push('Kode rekening berubah')}}
  const salah=jar&&!/^\d\.\d\d\.\d\d\.\d\.\d\d\.\d{4}$/.test(p.subK||'')?'Kode sub kegiatan belum ada di Setelan':!b.length&&!(+p.pagu>0)?'Pagunya masih Rp 0':!p.rek?'Kode rekening belum ada':p.fisik<=0?'Pagu fisik habis':(p.cek||[]).includes('Nama paket ganda')?'Nama paket ganda':'';
  return{id:p.id,p,b,kt,u:[...new Set(u)],salah,st:hidup.length?u.length?'ubah':'sama':'baru'}});
 const S=new Set(P.map(p=>String(p.id))),H=Object.keys(A).filter(k=>!S.has(k)&&A[k].some(x=>x.aktif)).map(k=>({id:+k,nama:(A[k].find(x=>x.j==='fsk')||A[k][0]).nama,kt:A[k].some(x=>x.aktif&&x.kontrak)}));
 return{L,H}}
G.KirimPaket={lpse,pecah,banding,JN};if(typeof module!=='undefined')module.exports=G.KirimPaket})(typeof window!=='undefined'?window:globalThis);
