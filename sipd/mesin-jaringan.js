/* Hitungan SIPD Jaringan, mengikuti rumus di file RKA: tiap paket berisi rincian fisik, perencanaan, pengawasan, dan belanja lain.
   Volume fisik bisa mengikuti sisa pagu (a:'pas'), dibulatkan ke bawah (a:'bulat'), atau diketik sendiri. */
(function(G){
const M=G.Mesin||require('./mesin.js'),{padaTahap,volRapi,TAHAP}=M;
const pilihSbu=(L,pagu,p,w)=>{let b=null;for(const r of L){const s=pagu-(p?r.prc:0)-(w?r.pws:0);if(r.min<=s&&r.prc<=s&&r.pws<=s&&(!b||r.min>b.min))b=r}return b};
const kodeP=(rek)=>String(rek||'').split('|')[0],namaR=rek=>String(rek||'').split('|')[1]||'';
function rincian(p,A){const L=(p.rinci||[]).map((r,i)=>({...r,i})),jm=r=>Math.round((+r.vol||0)*(+r.harga||0));
 const prc=L.find(r=>r.j==='prc'&&r.a==='sbu'&&!r.mati),pws=L.find(r=>r.j==='pws'&&r.a==='sbu'&&!r.mati);let lain=0;
 for(const r of L)if(r.j==='lain')lain+=jm(r);
 const s=prc||pws?pilihSbu(A.sbu,(+p.pagu||0)-lain,!!prc,!!pws):null;
 for(const r of L){if(r.a!=='sbu')continue;const h=r.mati?0:r.hargaTetap||(s?s[r.j]:0);r.harga=h||0;r.vol=r.mati||!h?0:1;const c=A.sbus.filter(x=>x.j===r.j&&+x.harga===h);r.kd=c.length?c[0].kode:'';r.spek=c.length?c[0].spek:''}
 for(const r of L)if(r.a!=='pas'&&r.a!=='bulat'){r.total=jm(r);r.volT=(+r.vol||0).toFixed(10).replace(/0+$/,'').replace(/\.$/,'').replace('.',',')}
 const X=L.filter(r=>r.a==='pas'||r.a==='bulat');X.forEach((r,n)=>{/* hanya satu rincian yang bisa memakai sisa pagu */
  const sisa=n?0:(+p.pagu||0)-L.filter(x=>x!==r&&!X.includes(x)).reduce((a,x)=>a+x.total,0);
  if(r.a==='bulat'){r.vol=r.harga>0?Math.max(0,Math.floor(sisa/r.harga+1e-9)):0;r.volT=String(r.vol)}else{const v=M.volume(sisa,+r.harga);r.vol=v?+v:0;r.volT=v?volRapi(v):'0'}r.total=jm(r)});
 return L}
function hitung(baris,t){const J=j=>baris.filter(r=>r.jenis===j&&!r.hapus).sort((a,b)=>a.urut-b.urut||a.id-b.id),A={sbu:J('sbu').map(r=>r.isi),sbus:J('sbus').map(r=>r.isi)};
 const subs=J('setelan').filter(r=>r.isi.j==='sub').map(r=>{const o={id:r.id,...r.isi,P:[]};let v=null;for(const [k] of TAHAP){const x=(r.isi.pagu||{})[k];if(x!=null)v=+x;if(k===t)break}o.paguT=v;return o});
 for(const r of J('paket')){const p={id:r.id,asli:r.isi,...padaTahap(r.isi,t)};if(p.hapus)continue;const s=subs.find(x=>x.k===p.sub);if(!s)continue;
  p.R=rincian(p,A);p.total=p.R.reduce((a,x)=>a+x.total,0);p.jm=j=>p.R.filter(x=>x.j===j).reduce((a,x)=>a+x.total,0);p.sumberT=p.sumber!=null?p.sumber:s.sumber||'';p.selisih=p.pdk?null:(+p.pagu||0)-p.total;p.sudahInput=!!(r.isi.sudah||{})[t];
  const c=[],hid=p.R.filter(x=>x.total);if(!p.sumberT)c.push('Sumber dana belum dipilih');if(hid.some(x=>x.bl))c.push('Rincian belum ada di file RKA');if(hid.some(x=>!kodeP(x.rek)))c.push('Rekening belum dipilih');
  if(p.selisih<-.5)c.push('Melebihi pagu paket Rp '+Math.round(-p.selisih).toLocaleString('id-ID'));if(p.R.some(x=>x.a==='sbu'&&!x.mati&&!x.kd))c.push('Nilai SBU tidak ada di daftar SIPD');
  if(hid.some(x=>/^Perjalanan Dinas .*Tingkat /i.test(x.ket)))c.push('Harga perjalanan dinas masih gabungan, di SIPD harus dipecah');if(hid.some(x=>/orang|rim|kotak|botol|unit/i.test(x.sat)&&x.a!=='pas'&&!Number.isInteger(+x.vol)))c.push('Ada volume yang tidak bulat');if(hid.some(x=>/^pembulatan$/i.test(x.ket)))c.push('Ada baris Pembulatan');
  p.cek=c;p.tanpaKode=hid.filter(x=>!x.kd).length;s.P.push(p)}
 for(const s of subs){const H=s.P.filter(p=>!p.tunda);s.H=H;s.total=H.reduce((a,p)=>a+p.total,0);s.selisih=s.paguT!=null?s.paguT-s.total:null}
 return{t,A,subs,total:subs.reduce((a,s)=>a+s.total,0),pagu:subs.reduce((a,s)=>a+(s.paguT||0),0)}}
/* teks untuk skrip Pengisi Rincian SIPD: rekening, sumber dana, pengelompokan, uraian, jenis harga, komponen, keterangan, volume */
function tabel(p){const dn=/DAU/.test(p.sumberT)?'1.2.01.08 Dana Alokasi Umum (DAU)':p.sumberT;return p.R.filter(r=>r.total&&r.kd&&r.rek).map(r=>[kodeP(r.rek),dn,...(r.j==='lain'?['Pengelompokan Belanja']:['Pemaketan Kerja']),p.kel||p.nama,/^8/.test(r.kd)?'SBU':/^1\.3/.test(r.kd)?'ASB':'SSH',r.kd,r.ket,r.volT].join('\t')).join('\n')}
G.MesinJ={hitung,tabel,kodeP,namaR};if(typeof module!=='undefined')module.exports=G.MesinJ})(typeof window!=='undefined'?window:globalThis);
