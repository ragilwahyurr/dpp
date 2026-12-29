/* Mesin hitung RKA: rumusnya sama dengan file SIPD 2027 (sheet MURNI, AP, SIMBG, SBU, ASB, perdin) */
(function(G){
const TAHAP=[['M','Murni'],['P1','Pergeseran 1'],['P2','Pergeseran 2'],['PU','Perubahan']];
const kc=s=>String(s??'').toLowerCase(),cari=(L,t,k='kata')=>{const x=kc(t);return L.find(r=>r[k]&&x.includes(kc(r[k])))};
const judul=s=>String(s||'').trim().toLowerCase().replace(/(^|[^a-z])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/ Ii\b/g,' II').replace(/ Iii\b/g,' III').replace(/ Iv\b/g,' IV');
/* isi suatu baris pada satu tahap: tiap tahap mewarisi tahap sebelumnya, lalu ditimpa perubahannya */
function padaTahap(isi,t){let o={...isi};delete o.ubah;let ada=!isi.mulai||isi.mulai==='M';for(const [k] of TAHAP){if(k===isi.mulai)ada=true;const u=(isi.ubah||{})[k];if(u)o={...o,...u};if(k===t)break}
 for(const k in o)if(o[k]===null)delete o[k];if(!ada)o.hapus=true;return o}
/* volume dipotong pada 10 angka di belakang koma, tanpa galat pembulatan */
function volume(rp,harga){if(!harga||!(rp>0))return null;const a=BigInt(Math.round(rp*1e4)),h=BigInt(Math.round(harga*1e4)),q=a*10000000000n/h,s=q.toString().padStart(11,'0');return s.slice(0,-10)+'.'+s.slice(-10)}
const volRapi=s=>s==null?'':s.replace(/0+$/,'').replace(/\.$/,'').replace('.',',');
/* baris SBU tertinggi yang batas bawah, nilai perencanaan, dan pengawasannya muat setelah pagu dipotong */
function sbu(L,pagu,p,w){let b=null;for(const r of L){const s=pagu-(p?r.prc:0)-(w?r.pws:0);if(r.min<=s&&r.prc<=s&&r.pws<=s&&(!b||r.min>b.min))b=r}return b}
function hitung(baris,t){
 const J=j=>baris.filter(r=>r.jenis===j&&!r.hapus).sort((a,b)=>a.urut-b.urut||a.id-b.id),I=j=>J(j).map(r=>r.isi);
 const A={asb:I('asb'),rek:I('rek'),sbu:I('sbu'),desa:I('desa'),zona:I('zona'),honor:I('honor'),asbs:I('asbs'),sbus:I('sbus')},set=(J('setelan')[0]||{isi:{}}).isi;
 const paketTahap=T=>J('paket').map(r=>({id:r.id,v:r.v,asli:r.isi,...padaTahap(r.isi,T)})).filter(p=>!p.hapus&&String(p.nama||'').trim());
 const dasar=p=>{const o={...p,pagu:+p.pagu||0};
  const d=p.desa?A.desa.find(x=>kc(x.nama).trim()===kc(p.desa).trim())||{nama:p.desa}:cari(A.desa,p.nama,'nama');o.desaRef=d;o.desaNama=judul(d&&d.nama||'Tanah Grogot');
  const k=A.desa.find(x=>kc(x.nama)===kc(o.desaNama));o.kec=judul(k?k.kec:'Tanah Grogot');o.zona=(A.zona.find(z=>kc(z.kec)===kc(o.kec))||{}).zona||0;
  const s=sbu(A.sbu,o.pagu,p.prc,p.pws);o.sbu=s;o.hprc=p.jprc!=null?+p.jprc:s?s.prc:0;o.hpws=p.jpws!=null?+p.jpws:s?s.pws:0;o.nprc=p.prc?o.hprc:0;o.npws=p.pws?o.hpws:0;
  o.sebelumAP=o.pagu-o.nprc-o.npws;
  const a=cari(A.asb,p.nama);o.asbAuto=a?a['z'+o.zona]||0:0;o.asbKata=a&&a.kata;o.hasb=p.asb!=null?+p.asb:o.asbAuto;
  o.kunciAuto=(cari(A.rek,p.nama)||{}).kata;const q=p.kunci||o.kunciAuto;o.rek=p.kode?A.rek.find(x=>x.kode===p.kode):q?A.rek.find(x=>kc(x.kata)===kc(q)):null;return o};
 const P=paketTahap(t).map(dasar),PM=t==='M'?P:paketTahap('M').map(dasar);
 const luar=J('luar').map(r=>{const o={id:r.id,v:r.v,asli:r.isi,...padaTahap(r.isi,t)};o.total=(+o.v1||0)*(+o.v2||1)*(+o.harga||0);o.luar=true;o.nama=o.ket||'';o.sudahInput=!!(r.isi.sudah||{})[t];return o}).filter(o=>!o.hapus);
 const jml=P.reduce((a,p)=>a+p.pagu,0),jl=luar.reduce((a,x)=>a+x.total,0),pgT=(set.pagu||{})[t],paguSub=pgT==null||pgT===''?null:+pgT||0; /* null = belum diisi, 0 = pagunya memang nol */
 /* daftar belanja pendukung (AP) dan SIMBG; dasarnya selalu paket tahap Murni seperti di file */
 const ps=+(set.pagu||{}).M||PM.reduce((a,p)=>a+p.pagu,0),hn=[...A.honor].sort((a,b)=>b.min-a.min).find(h=>h.min<=ps)||A.honor[0]||{};
 const retensi=p=>/retensi/i.test(p.nama);
 const ap=J('ap').map(r=>{const o={id:r.id,v:r.v,urut:r.urut,...r.isi};o.ketTampil=o.ket;
  if(o.auto==='kpa'||o.auto==='pptk'){o.harga=hn[o.auto];o.ketTampil='Honorarium '+o.ket+' '+(hn.lab||'')}
  else if(o.auto==='bpp'){o.harga=hn.bpp;o.ketTampil=o.ket+' '+(hn.lab||'')}
  if(o.auto==='pokja')o.n=PM.filter(p=>!retensi(p)&&p.sebelumAP>o.min&&p.sebelumAP<=o.max).length;
  if(o.auto==='pokjak')o.n=PM.filter(p=>p.prc&&p.hprc>o.min&&p.hprc<=o.max).length+PM.filter(p=>p.pws&&p.hpws>o.min&&p.hpws<=o.max).length;
  if(o.n!=null){o.vol=o.n*(o.kali||1);o.ketTampil=`${o.ket} (${o.kali} orang x ${o.n} paket)`}
  if(o.orang!=null&&!o.auto){o.vol=(+o.orang||0)*(+o.bulan||0);if(/bulan/i.test(o.sat))o.ketTampil=`${o.ket} ( ${+o.orang||0} Orang x ${+o.bulan||0} Bulan )`}return o});
 for(const o of ap)if(o.auto==='harian')o.vol=ap.filter(x=>x.k===o.k&&x.rek===o.rek&&x!==o).reduce((a,x)=>a+(+x.vol||0),0);
 const pd=set.perdin||{},mati=(pd.mati||[]).map(kc),hit={};for(const p of PM){const k=kc(p.desaNama);hit[k]=(hit[k]||0)+1}
 const desaPerdin=A.desa.filter((d,i)=>hit[kc(d.nama).trim()]&&+d.harga>(+pd.min||0)&&d.harian&&!/kalimantan/i.test(d.kec)).map(d=>{const n=hit[kc(d.nama).trim()],kl=(pd.kali||{})[String(d.nama).trim()],m=mati.includes(kc(d.nama));return{desa:d.nama,n,kali:kl!=null?+kl:m?0:n,mati:kl!=null?!+kl:m,d}});
 for(const x of desaPerdin){const s=`Desa ${judul(x.desa)} Kec. ${judul(x.d.kec)}`,v=x.kali*((pd.orangDesa||{})[kc(x.desa).trim()]||pd.orang||4),kait=(pd.kait||{})[x.desa]||(pd.sendiri&&!(pd.paket||[]).length?PM.filter(p=>kc(p.desaNama).trim()===kc(x.desa).trim()).map(p=>p.id):pd.paket);
  ap.push({k:'AP',rek:pd.rek,sub:s,desa:x.desa,otomatis:1,jalan:x.kali,ket:'Biaya Transportasi Perjalanan Dinas ke '+s,sat:'Orang/PP',vol:v,harga:+x.d.harga,paket:kait},{k:'AP',rek:pd.rek,sub:s,desa:x.desa,otomatis:1,ket:'Uang Harian Perjalanan Dinas Dalam Daerah ke '+s,sat:'Orang/PP',vol:v,harga:+x.d.harian,paket:kait})}
 for(const o of ap){o.ketTampil=o.ketTampil||o.ket;o.total=(+o.vol||0)*(+o.harga||0)}
 const apJ=ap.filter(o=>o.k==='AP').reduce((a,o)=>a+o.total,0),simbgJ=ap.filter(o=>o.k==='SIMBG').reduce((a,o)=>a+o.total,0);
 const kait={};for(const o of ap)if(o.k==='AP'&&o.total)for(const i of o.paket||[])kait[i]=(kait[i]||0)+o.total/o.paket.length;
 for(const p of P){p.ap=kait[p.id]||0;p.fisik=p.sebelumAP-p.ap;p.plusJ=(p.plus||[]).reduce((a,x)=>a+Math.round((+x.vol||0)*(+x.harga||0)),0);p.vol=volume(p.fisik-p.plusJ,p.hasb);p.volTeks=volRapi(p.vol);
  const c=A.asbs.filter(x=>+x.harga===p.hasb&&p.hasb);p.asbPilih=p.asbKode?A.asbs.filter(x=>x.kode===p.asbKode&&+x.harga===p.hasb):c;if(!p.asbPilih.length)p.asbPilih=c;
  const rg=v=>v>=1e9||v>=1e6?v:v,batas=(x,n)=>{const m=String(x.spek).split(/s\.?\s?d\.?/i).map(s=>+s.replace(/\D/g,''));return m.length===2&&m[0]<=n&&n<=m[1]};
  const sb=(j,h)=>{const L=A.sbus.filter(x=>x.j===j&&+x.harga===h);return L.find(x=>batas(x,p.sebelumAP))||L[0]};p.sbuPrc=sb('prc',p.hprc);p.sbuPws=sb('pws',p.hpws);
  p.cek=[];if(!p.rek)p.cek.push('Kode rekening belum ketemu');if(!p.hasb)p.cek.push('Harga ASB belum ada');else if(!c.length)p.cek.push('Harga ASB ini tidak ada di daftar ASB SIPD');
  else if(p.asb!=null&&p.zona&&!/^5\.1\.02\.01\.001\.000(39|40)$/.test(p.rek&&p.rek.kode)){const z=c.map(x=>(String(x.spek).match(/zona\s*(\d)/i)||[])[1]).filter(Boolean);if(z.length&&!z.includes(String(p.zona)))p.cek.push(`Harga ASB memakai zona ${[...new Set(z)].join('/')}, lokasinya zona ${p.zona}`)}
  if(p.prc&&!p.sbuPrc)p.cek.push('Nilai perencanaan tidak ada di daftar SBU SIPD');if(p.pws&&!p.sbuPws)p.cek.push('Nilai pengawasan tidak ada di daftar SBU SIPD');
  if(p.fisik-p.plusJ<=0)p.cek.push('Pagu habis sebelum fisik');p.sudahInput=!!(p.asli.sudah||{})[t];p.nilaiSipd=(p.asli.nilai||{})[t];p.metode=p.fisik>4e8?'Tender':'PL'}
 const nm={};for(const p of P){const k=kc(p.nama).replace(/\s+/g,' ').trim();if(nm[k]){p.cek.push('Nama paket ganda');nm[k].cek.includes('Nama paket ganda')||nm[k].cek.push('Nama paket ganda')}else nm[k]=p}
 /* AP yang tidak memotong fisik paket (tanpa kaitan atau Pengelompokan Belanja) ikut menambah total sub kegiatan */
 const sisaAP=apJ-P.reduce((a,p)=>a+p.ap,0),apLepas=sisaAP<1?0:Math.round(sisaAP),total=jml+jl+apLepas;
 return {t,P,PM,A,set,luar,ap,apJ,apLepas,simbgJ,desaPerdin,hn,jml,jl,total,paguSub,selisih:paguSub!=null?paguSub-total:null}}
/* beda satu tahap terhadap tahap sebelumnya */
function beda(baris,t){const i=TAHAP.findIndex(x=>x[0]===t);if(i<1)return[];const a=hitung(baris,TAHAP[i-1][0]).P,b=hitung(baris,t).P,O=[];
 for(const p of b){const q=a.find(x=>x.id===p.id);if(!q)O.push({p,j:'Paket baru',s:p.pagu});else{const L=[];if(q.nama.trim()!==p.nama.trim())L.push('ganti nama');if(p.pagu>q.pagu)L.push('pagu naik');if(p.pagu<q.pagu)L.push('pagu turun');if(L.length)O.push({p,q,j:L.join(', ').replace(/^./,c=>c.toUpperCase()),s:p.pagu-q.pagu})}}
 for(const q of a)if(!b.some(x=>x.id===q.id))O.push({p:q,j:'Paket dihapus',s:-q.pagu});return O}
/* banding dua tahap (hasil hitung): ganti pagu, ganti nama, paket baru, paket dihapus; selisihnya dirinci sampai sama dengan selisih total */
function banding(a,b){const rapi=x=>String(x||'').replace(/\s+/g,' ').trim(),q=new Map(a.P.map(p=>[p.id,p])),ada=new Set(b.P.map(p=>p.id)),r={pagu:[],nama:[],baru:[],hapus:a.P.filter(p=>!ada.has(p.id)).map(p=>({p,s:-p.pagu}))};
 for(const p of b.P){const o=q.get(p.id);if(!o){r.baru.push({p,s:p.pagu});continue}if(p.pagu!==o.pagu)r.pagu.push({p,o,s:p.pagu-o.pagu});if(rapi(p.nama)!==rapi(o.nama))r.nama.push({p,o,s:0})}
 r.n=new Set([...r.pagu,...r.nama,...r.baru,...r.hapus].map(x=>x.p.id)).size;r.honor=b.jl-a.jl;r.lepas=b.apLepas-a.apLepas;r.total=b.total-a.total;return r}
G.Mesin={TAHAP,hitung,beda,banding,padaTahap,volume,volRapi,judul};if(typeof module!=='undefined')module.exports=G.Mesin})(typeof window!=='undefined'?window:globalThis);
