/* Naskah dokumen LPSE paket Jaringan: memakai templat Gedung, lalu mengganti program, klasifikasi, isi KAK, dan rincian biaya sesuai jenis pekerjaan. */
(function(root){
'use strict';
var G={'03':['PROGRAM PENGELOLAAN DAN PENGEMBANGAN SISTEM PENYEDIAAN AIR MINUM','Pengelolaan dan Pengembangan Sistem Penyediaan Air Minum (SPAM) di Daerah Kabupaten/Kota'],
 '04':['PROGRAM PENGEMBANGAN SISTEM DAN PENGELOLAAN PERSAMPAHAN REGIONAL','Pengembangan Sistem dan Pengelolaan Persampahan di Daerah Kabupaten/Kota'],
 '05':['PROGRAM PENGELOLAAN DAN PENGEMBANGAN SISTEM AIR LIMBAH','Pengelolaan dan Pengembangan Sistem Air Limbah Domestik dalam Daerah Kabupaten/Kota'],
 '06':['PROGRAM PENGELOLAAN DAN PENGEMBANGAN SISTEM DRAINASE','Pengelolaan dan Pengembangan Sistem Drainase yang Terhubung Langsung dengan Sungai dalam Daerah Kabupaten/Kota']};
var SUB={'1.03.03.2.01.0022':'Pembangunan Sistem Penyediaan Air Minum (SPAM) Bukan Jaringan Perpipaan','1.03.03.2.01.0025':'Penyusunan Rencana, Kebijakan, Strategi dan Teknis Sistem Penyediaan Air Minum (SPAM)','1.03.03.2.01.0028':'Pembangunan Sistem Penyediaan Air Minum (SPAM) Jaringan Perpipaan','1.03.03.2.01.0032':'Perluasan Sistem Penyediaan Air Minum (SPAM) Jaringan Perpipaan','1.03.04.2.01.0020':'Pembangunan TPA/TPST/SPA/TPS-3R','1.03.05.2.01.0033':'Penyediaan Jasa Penyedotan Lumpur Tinja','1.03.05.2.01.0038':'Operasi dan Pemeliharaan Sistem Pengelolaan Air Limbah Domestik (SPALD)','1.03.05.2.01.0044':'Penyediaan Unit Pengolahan Setempat','1.03.05.2.01.0045':'Penyusunan Rencana, Kebijakan, Strategi dan Teknis Sistem Pengelolaan Air Limbah Domestik (SPALD)','1.03.05.2.01.0051':'Penyediaan Sub Sistem Pengolahan Setempat','1.03.06.2.01.0012':'Pembangunan Sistem Drainase Lingkungan','1.03.06.2.01.0021':'Peningkatan Sistem Drainase Lingkungan','1.03.06.2.01.0028':'Rehabilitasi Sistem Drainase Perkotaan','1.03.06.2.01.0029':'Pembangunan Sistem Drainase Perkotaan'};
var PP=['Peraturan Pemerintah Nomor 22 Tahun 2020 tentang Peraturan Pelaksanaan Undang-Undang Nomor 2 Tahun 2017 tentang Jasa Konstruksi sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 14 Tahun 2021'];
var SPAM=['Peraturan Pemerintah Nomor 122 Tahun 2015 tentang Sistem Penyediaan Air Minum','Peraturan Menteri Pekerjaan Umum dan Perumahan Rakyat Nomor 27/PRT/M/2016 tentang Penyelenggaraan Sistem Penyediaan Air Minum'];
/* N = naskah per jenis. gambar: [tingkat, teks]; tingkat 5 = a) b) c), tingkat 6 = i. ii. iii. */
var N={
 dr:{latar:'Dalam rangka menunjang kelancaran tugas pemerintahan dan pelayanan publik, Dinas Pekerjaan Umum dan Tata Ruang Kabupaten Paser akan melaksanakan pekerjaan sistem drainase untuk mengalirkan air hujan dan mengurangi genangan di kawasan permukiman dan jalan. Agar saluran berfungsi dengan baik, pekerjaan fisik harus didahului oleh perencanaan yang matang, mulai dari survei kondisi lapangan dan arah aliran, perhitungan debit dan dimensi saluran, sampai dengan gambar teknis (Detail Engineering Design) dan Rencana Anggaran Biaya (RAB) yang bermutu, efektif, dan efisien. Oleh karena itu, {N} diperlukan dengan melibatkan penyedia jasa yang kompeten sebagai penyusun panduan utama pada tahap pelaksanaan konstruksi.',
  sni:['SNI 2415:2016 Tata Cara Perhitungan Debit Banjir Rencana','SNI 8460:2017 Persyaratan Perancangan Geoteknik','Pedoman Desain Drainase Jalan Nomor 15/P/BM/2021, untuk saluran di tepi jalan'],
  hukum:['Peraturan Menteri Pekerjaan Umum Nomor 12/PRT/M/2014 tentang Penyelenggaraan Sistem Drainase Perkotaan'],
  hasil:'saluran drainase',op:'Metode pengoperasian dan pemeliharaan saluran drainase',
  gambar:[[5,'Peta lokasi, daerah tangkapan air, dan arah aliran'],[5,'Dokumen survei dan pengukuran'],[6,'Gambar situasi dan kondisi saluran yang ada, termasuk titik genangan'],[6,'Hasil pengukuran elevasi dasar saluran, muka tanah, dan saluran pembuang'],[6,'Foto dokumentasi lokasi'],
   [5,'Dokumen perhitungan'],[6,'Perhitungan hidrologi: curah hujan dan debit rencana'],[6,'Perhitungan hidrolika: kapasitas, dimensi, dan kemiringan dasar saluran'],[6,'Perhitungan kekuatan dinding, lantai, dan pelat penutup saluran'],
   [5,'Gambar rencana saluran'],[6,'Gambar rencana tapak dan jalur saluran'],[6,'Gambar potongan memanjang saluran'],[6,'Gambar potongan melintang saluran'],[6,'Gambar detail saluran, sambungan, bak kontrol, gorong-gorong, dan pelat penutup'],[6,'Gambar detail penulangan (jika menggunakan beton bertulang); dan'],[6,'Gambar titik pembuangan akhir (outlet)']],
  akhir:['Laporan survei dan pengukuran','Laporan perhitungan hidrologi dan hidrolika','Laporan perhitungan struktur saluran','Gambar rencana dan spesifikasi teknis','Rencana Anggaran Biaya (RAB) beserta analisis harga satuan','Laporan perhitungan estimasi TKDN'],
  siap:'Surat pernyataan bahwa saluran drainase yang diawasi telah selesai dan berfungsi',uji:'Hasil pemeriksaan fungsi saluran (uji pengaliran)',jamin:'Surat jaminan mutu bahan dan hasil uji mutu beton atau material lain yang digunakan'},
 pipa:{latar:'Dalam rangka menunjang kelancaran tugas pemerintahan dan pelayanan publik, Dinas Pekerjaan Umum dan Tata Ruang Kabupaten Paser akan melaksanakan pekerjaan sistem penyediaan air minum untuk memperluas dan meningkatkan layanan air bersih bagi masyarakat. Agar air dapat tersalur dengan debit dan tekanan yang cukup, pekerjaan fisik harus didahului oleh perencanaan yang matang, mulai dari survei jalur dan kebutuhan air, perhitungan hidrolis jaringan pipa, sampai dengan gambar teknis (Detail Engineering Design) dan Rencana Anggaran Biaya (RAB) yang bermutu, efektif, dan efisien. Oleh karena itu, {N} diperlukan dengan melibatkan penyedia jasa yang kompeten sebagai penyusun panduan utama pada tahap pelaksanaan konstruksi.',
  sni:['SNI 7831:2012 Perencanaan Sistem Penyediaan Air Minum','SNI 7509:2011 Tata Cara Perencanaan Teknik Jaringan Distribusi dan Unit Pelayanan Sistem Penyediaan Air Minum'],hukum:SPAM,
  hasil:'jaringan pipa air bersih',op:'Metode pengoperasian dan pemeliharaan jaringan pipa',
  gambar:[[5,'Peta lokasi dan daerah pelayanan'],[5,'Dokumen survei dan pengukuran'],[6,'Gambar situasi dan jaringan pipa yang ada, termasuk titik penyambungan (tapping)'],[6,'Hasil pengukuran jalur pipa dan elevasi'],[6,'Pendataan calon pelanggan dan foto dokumentasi lokasi'],
   [5,'Dokumen perhitungan'],[6,'Perhitungan kebutuhan air dan jumlah sambungan'],[6,'Perhitungan hidrolis: debit, diameter pipa, kecepatan aliran, kehilangan tekanan, dan sisa tekan'],
   [5,'Gambar rencana jaringan'],[6,'Gambar rencana jalur pipa'],[6,'Gambar potongan memanjang jalur pipa'],[6,'Gambar detail galian dan urugan pipa'],[6,'Gambar detail sambungan, katup, dan aksesori pipa'],[6,'Gambar detail penyeberangan jalan, jembatan, dan saluran (jika ada); dan'],[6,'Gambar detail sambungan rumah (jika ada)']],
  akhir:['Laporan survei dan pengukuran','Laporan perhitungan kebutuhan air dan hidrolis jaringan','Gambar rencana dan spesifikasi teknis','Rencana Anggaran Biaya (RAB) beserta analisis harga satuan','Laporan perhitungan estimasi TKDN'],
  siap:'Surat pernyataan bahwa jaringan pipa yang diawasi telah selesai dan berfungsi',uji:'Hasil uji tekan, pembilasan, dan uji pengaliran',jamin:'Garansi atau surat jaminan mutu pipa dan aksesori'},
 sumur:{latar:'Dalam rangka menunjang kelancaran tugas pemerintahan dan pelayanan publik, Dinas Pekerjaan Umum dan Tata Ruang Kabupaten Paser akan melaksanakan pembangunan sumur bor untuk memenuhi kebutuhan air bersih masyarakat yang belum terlayani jaringan perpipaan. Agar sumur menghasilkan air yang cukup dan layak, pekerjaan fisik harus didahului oleh perencanaan yang matang, mulai dari survei lokasi dan pendugaan air tanah, penentuan kedalaman dan konstruksi sumur, sampai dengan gambar teknis (Detail Engineering Design) dan Rencana Anggaran Biaya (RAB) yang bermutu, efektif, dan efisien. Oleh karena itu, {N} diperlukan dengan melibatkan penyedia jasa yang kompeten sebagai penyusun panduan utama pada tahap pelaksanaan konstruksi.',
  sni:['SNI 03-6469-2000 Tata Cara Pembangunan Sumur Produksi','SNI 7831:2012 Perencanaan Sistem Penyediaan Air Minum'],hukum:SPAM.concat('Peraturan Menteri Energi dan Sumber Daya Mineral Nomor 4 Tahun 2026 tentang Pedoman Penggunaan Sumber Daya Air pada Air Tanah'),
  hasil:'sumur bor beserta kelengkapannya',op:'Metode pengoperasian dan pemeliharaan sumur, pompa, dan tandon',
  gambar:[[5,'Peta lokasi dan titik rencana pengeboran'],[5,'Dokumen survei'],[6,'Gambar situasi lokasi dan jarak terhadap sumber pencemar'],[6,'Hasil pendugaan geolistrik atau data sumur di sekitar lokasi'],[6,'Foto dokumentasi lokasi'],
   [5,'Dokumen perhitungan'],[6,'Perhitungan kebutuhan air dan kapasitas tandon'],[6,'Perhitungan kapasitas pompa dan kebutuhan daya listrik'],[6,'Perhitungan struktur menara tandon'],
   [5,'Gambar rencana'],[6,'Gambar rencana tapak'],[6,'Gambar konstruksi sumur: kedalaman, pipa jambang, saringan, dan kerikil pembalut'],[6,'Gambar menara tandon dan detailnya'],[6,'Gambar instalasi pipa dan titik pengambilan air; dan'],[6,'Gambar instalasi listrik, panel, dan pompa']],
  akhir:['Laporan survei lokasi dan pendugaan air tanah','Laporan perhitungan kebutuhan air, pompa, dan struktur menara tandon','Gambar rencana dan spesifikasi teknis','Rencana Anggaran Biaya (RAB) beserta analisis harga satuan','Laporan perhitungan estimasi TKDN'],
  siap:'Surat pernyataan bahwa sumur bor yang diawasi telah selesai dan berfungsi',uji:'Hasil uji pemompaan, uji fungsi pompa dan panel listrik, dan pemeriksaan kualitas air',jamin:'Garansi atau surat jaminan pompa, panel listrik, dan tandon'}};
var KAP={'pick up':'Min 1200 cc','concrete mixer':'0,3-0,6 m3','generator set':'5 Kva','butt fusion welding machine':'1 set','mesin bor sumur / drilling rig':'50 PK','excavator':'60-170 HP','dump truck':'3-7 M3','jack hammer':'45 Joule','mesin bor':'18-20 V','circular saw':'4500-5000 rpm','scaffolding':'1 set'};
var ROM=['i','ii','iii','iv','v','vi','vii','viii','ix','x','xi','xii'],HR='abcdefghijklmnop';
function jenis(n){n=String(n||'').toLowerCase();return /database|penyusunan dokumen|\bipa\b|pengolahan air|reservoir/.test(n)?'':/workshop|jamban|mck|septik|tps|gedung|kantor/.test(n)?'gd':/sumur/.test(n)?'sumur':/drainase|gorong|box|saluran/.test(n)?'dr':'pipa'}
function jar(r){var m=/^1\.03\.(0[3-6])\./.exec(String(r&&r.mak||''));return m?m[1]:''}
var salin=function(x){return JSON.parse(JSON.stringify(x))};
/* sel teks: dibaca dan diganti menurut baris,kolom */
function sel(T,b,k){for(var i=0;i<T.X.length;i++)if(T.X[i][0]===b&&T.X[i][1]===k)return T.X[i]}
function tulis(T,b,k,t){var c=sel(T,b,k);if(!c)throw new Error('Naskah: sel '+b+','+k+' tidak ada');c[3]=t}
/* ganti baris a..b dengan daftar [kolom, tanda, teks]; gaya diambil dari baris contoh P[kolom]=[gaya tanda, gaya teks] */
function ganti(T,a,b,L,P){var d=L.length-(b-a+1),g=function(r){return r>b?r+d:r},akh=T.C.length;
 T.X=T.X.filter(function(c){return c[0]<a||c[0]>b||c[1]<3&&c[0]===a});T.X.forEach(function(c){c[0]=g(c[0])});
 T.M=T.M.filter(function(m){return m[2]<a||m[0]>b}).map(function(m){return[g(m[0]),m[1],g(m[2]),m[3]]});
 L.forEach(function(q,i){var r=a+i,p=P[q[0]];T.X.push([r,q[0],p[0],q[1]],[r,q[0]+1,p[1],q[2]]);T.M.push([r,q[0]+1,r,akh])});
 T.X.sort(function(x,y){return x[0]-y[0]||x[1]-y[1]});
 T.R.splice.apply(T.R,[a-1,b-a+1].concat(L.map(function(){return 20})));
 ['G','J'].forEach(function(k){if(!T[k])return;var o={};Object.keys(T[k]).forEach(function(r){r=+r;if(r<a||r>b)o[g(r)]=T[k][r]});T[k]=o});
 if(T.P)T.P=T.P.map(g);(T.I||[]).forEach(function(z){z.r=g(z.r)})}
/* sel dibungkus ke bawah, baris menyesuaikan isi */
function bungkus(T,c,atas){var s=salin(T.S[c[2]]);s[3]=1;if(atas)s[2]=atas;T.S.push(s);c[2]=T.S.length-1}
var gaya=function(T,b,k){return[sel(T,b,k)[2],sel(T,b,k+1)[2]]};
var huruf=function(L){return L.map(function(t,i){return[3,HR[i]+'.',t]})};
function sbuTeks(s){return String(s||'').replace(/^SBU Ketentuan Peraturan Menteri PU Nomor 6 Tahun 2021 : SBU Dengan Klasifikasi Perencana Rekayasa Subklasifikasi (.*) \((RK\d+)\)$/,'SBU Jasa Konsultansi Konstruksi Kualifikasi Kecil, Subklasifikasi $1 $2 (KBLI 71102)')}
function orang(r){var A=[],D=[];(r.personil||[]).forEach(function(p){var m=/^(.*?),\s*pengalaman\s+(?:min\.\s*)?(.*)$/i.exec(p.pendidikan||''),o={j:p.jabatan,k:p.keahlian||'-',d:m?m[1]:p.pendidikan||'-',p:m?(/min\./.test(p.pendidikan)?'min. ':'')+m[2]:'-'};(/pendukung/i.test(p.keahlian||'')?D:A).push(o)});return{A:A,D:D}}
/* bentuk KAK: huruf butir sejajar dengan teksnya, judul kiri tidak merenggangkan butir, tabel personel dan blok tanda tangan utuh satu halaman */
function jaga(T){var isiB={},kiri={},n=T.R.length,b,e,tb=[];
 T.X.forEach(function(c){if(c.length>3&&c[3]!==''){isiB[c[0]]=1;if(c[1]<3)kiri[c[0]]=1;if(c[3]==='Alih Pengetahuan')tb.push([c[0],n]);if(c[3]==='Kebutuhan Tenaga Ahli'||c[3]==='Kebutuhan Tenaga Pendukung')tb.push([c[0],0]);if(c[1]===2&&c[3]==='Pedoman Pengumpulan Data Lapangan')tb.push([c[0],0])}});
 tb.forEach(function(u){if(!u[1]){for(e=u[0];isiB[e+1];e++);u[1]=e}});T.U=tb;
 T.X.forEach(function(c){var s=T.S[c[2]],g=s[6];if(c.length<4||g&&g.some(function(q){return q})||s[1]==='center'||s[2]==='top')return;s=salin(s);s[2]='top';T.S.push(s);c[2]=T.S.length-1});
 T.X.forEach(function(c){if(c[1]===3&&c[3]==='No')bungkus(T,c,'center')});
 T.X.forEach(function(c){if(c[1]!==2||c.length<4||typeof c[3]!=='string'||T.M.some(function(z){return z[0]<=c[0]&&z[2]>=c[0]&&z[1]<=2&&z[3]>=2}))return;for(b=c[0];isiB[b+1]&&!kiri[b+1];b++);if(tb.some(function(u){return u[0]>c[0]&&u[0]<=b||u[0]===c[0]&&c[3]==='Kebutuhan Personel'}))return;if(b>c[0])T.M.push([c[0],2,b,2])});
 // judul bagian tidak tertinggal di dasar halaman
 Object.keys(T.J||{}).forEach(function(q){q=+q;if(isiB[q]&&!isiB[q+1])T.J[q+1]=1})}
/* nota dinas: rincian lampiran menjorok bertingkat */
function inden(T){T.X.forEach(function(c){if(c[0]<20||c[1]!==1||typeof c[3]!=='string')return;var q=/^\s*(\d\.|[a-d]\.|\d\))\s+(.*)$/.exec(c[3]);if(q)c[3]=(/[a-d]/.test(q[1])?'      ':/\)/.test(q[1])?'            ':'')+q[1]+'  '+q[2]})}
/* BA Reviu: titik dua dan huruf butir satu garis, nomor bagian tabel tidak terpisah dari isinya */
function pindah(T,b,dari,ke,akh){var c=sel(T,b,dari);if(!c)return;T.X=T.X.filter(function(q){return q===c||q[0]!==b||q[1]!==ke});c[1]=ke;T.M=T.M.filter(function(z){return!(z[0]===b&&z[2]===b&&(z[1]===dari||z[1]<=ke&&z[3]>=ke))});T.M.push([b,ke,b,akh])}
function reviu(T,isi){var b,c,v,k;for(b=21;b<=31;b++){c=sel(T,b,14);if(!c)continue;v=c[3]&&c[3].f?isi[c[3].f]:c[3];if(typeof v!=='string'||!/^: ?\S/.test(v))continue;pindah(T,b,14,15,48);c[3]=v.replace(/^: ?/,'');T.X.push([b,14,c[2],':'])}
 for(b=38;b<=42;b++){c=sel(T,b,7);k=sel(T,b,3);if(!c||c.length<4||!k||!/^[a-e]\.$/.test(k[3]))continue;pindah(T,b,7,5,48);T.M=T.M.filter(function(z){return!(z[0]===b&&z[1]===3)});T.M.push([b,3,b,4])}
 c=sel(T,118,1);if(c&&/^1\. …/.test(c[3]||''))pindah(T,118,1,3,48);
 T.X.sort(function(x,y){return x[0]-y[0]||x[1]-y[1]});for(b=46;b<=65;b++){c=sel(T,b,1);if(c&&/^\d$/.test(c[3]||''))T.J[b]=1;else delete T.J[b]}}
function alinea(T,isi){T.Q={'11,1':1,'12,1':1};if(isi.A11)isi.A11=isi.A11.replace(' Kegiatan pembangunan tersebut adalah upaya','\nKegiatan pembangunan tersebut adalah upaya')}
function kopHps(T,c){bungkus(T,c,'top');T.R[c[0]-1]=18;if(!T.M.some(function(z){return z[0]===c[0]&&z[1]===c[1]}))T.M.push([c[0],c[1],c[0],T.C.length])}
/* Gedung: hanya merapikan bentuk, kalimatnya tetap */
function rapi(m,lb,T0,isi,r,h){var T=salin(T0),i,kos=function(k){var v=isi[k];return v===undefined||v===''||v==='-'};
 if(lb==='URAIAN SINGKAT')alinea(T,isi);
 if(lb==='NOTA DINAS')inden(T);
 if(lb==='BA REVIU')reviu(T,isi);
 if(lb==='HPS'||lb==='BOQ'){T.X.forEach(function(c){if(typeof c[3]==='string'&&/^(PROGRAM PENATAAN BANGUNAN|PENYELENGGARAAN BANGUNAN GEDUNG DI|Pembangunan, Pemanfaatan, Pelestarian)/.test(c[3]))kopHps(T,c)});
  if(m==='pengawasan'&&h&&h.eksLap&&h.eksLap!==4)[36,37,38].forEach(function(b){tulis(T,b,6,String(h.eksLap))})}
 if(lb==='MDP FISIK >200JT'&&h&&h.pejabat)tulis(T,482,19,'Nama Pejabat Pengadaan: '+h.pejabat);
 if(lb==='MDP'){var s=m==='perencanaan'?528:529;for(i=1;i<4;i++)if(kos('X'+(s+i)))T.R[s+i-1]=0}
 if(lb==='KAK'){var ba=m==='perencanaan'?133:117,bd=m==='perencanaan'?140:124;for(i=1;i<4;i++)if(kos('D'+(ba+i)))T.R[ba+i-1]=0;
  if(m!=='perencanaan'||kos('D'+(bd+1)))T.R[bd]=0;for(i=0;i<2;i++)[3,4,8,10].forEach(function(k){var z=sel(T,bd+i,k);if(z)bungkus(T,z,'center')});jaga(T)}
 return T}
/* siapkan isian sebelum disusun */
function siap(m,r,h){if(!jar(r))return{r:r,h:m==='pengawasan'&&typeof h.jmlLapAwal==='number'?Object.assign({},h,{eksLap:h.jmlLapAwal}):h};r=salin(r);h=Object.assign({},h);
 if(m!=='fisik')r.sbu=sbuTeks(r.sbu);
 else{var L=(r.alat||[]).filter(function(x){return String(x).trim()}).map(function(x){return{jenis:x,kapasitas:KAP[String(x).trim().toLowerCase()]||'-',jumlah:'1 (satu) Unit'}});
  h.alat=L}
 if(m==='pengawasan'){var b=r.biaya||[],hr=parseInt(r.masa,10);h.bulanMasa=b[0]||(hr?Math.round(hr/30*100)/100:'-');['teamLeader','hse','inspector','habisPakai','lapAwal','lapBulanan','lapAkhir'].forEach(function(k,i){h[k]=b.length?b[i+1]:'-'});h.sepatu=b.length?150000:'-';h.rompi=h.topi=b.length?75000:'-';h.softCopy=b.length?100000:'-';h.eksLap=b[8]||4}
 return{r:r,h:h}}
/* ubah templat (salinan) dan isi */
function terap(m,lb,T0,isi,r,h){var g=jar(r);if(!g)return T0;var T=salin(T0),kode=String(r.mak).split('.').slice(0,6).join('.'),n=N[jenis(r.nama)],o=orang(r),i;
 var PG='PROGRAM PENATAAN BANGUNAN GEDUNG',ada=function(c,t){return typeof c[3]==='string'&&c[3].indexOf(t)>=0};
 T.X.forEach(function(c){if(ada(c,PG))c[3]=c[3].replace(PG,G[g][0]);else if(ada(c,'PENYELENGGARAAN BANGUNAN GEDUNG DI WILAYAH'))c[3]=G[g][1];else if(ada(c,'Pembangunan, Pemanfaatan, Pelestarian dan Pembongkaran Bangunan Gedung'))c[3]=SUB[kode]||'-';else{if(jenis(r.nama)!=='gd'&&ada(c,'\n2. Permen PUPR Nomor 22/PRT/M/2018 Tentang Pembangunan Bangunan Gedung Negara\n3.'))c[3]=c[3].replace(/\n2\. Permen PUPR Nomor 22\/PRT\/M\/2018[^\n]*\n3\./,'\n2.');return}
  if(lb==='HPS'||lb==='BOQ')kopHps(T,c)});
 if(lb==='URAIAN SINGKAT')alinea(T,isi);
 if(isi.A11)isi.A11=isi.A11.replace('keselarasan bangunan gedung dengan lingkungan','keselarasan bangunan dengan lingkungan');
 if(lb==='BA REVIU')reviu(T,isi);
 if(lb==='NOTA DINAS'){inden(T);var nt=h&&h.nota||{};tulis(T,8,3,nt.tgl||'');tulis(T,9,3,nt.nomor||String(sel(T0,9,3)[3]).replace(/\/33\//,'/        /').replace(/\d{4}$/,h&&h.tahun||'2026'))}
 if(m==='pengawasan'&&(lb==='HPS'||lb==='BOQ')&&h&&h.eksLap!==4)[36,37,38].forEach(function(b){tulis(T,b,6,String(h.eksLap))})
 Object.keys(isi).forEach(function(k){if(typeof isi[k]==='string'&&/^Nomor: 01\./.test(isi[k]))isi[k]=isi[k].replace('.BG/PPBJ','/PPBJ')});
 if(r.dana&&!/^DAU$/i.test(r.dana)){var dn=/bankeu/i.test(r.dana)?'Bantuan Keuangan Provinsi':r.dana;['C20','C23'].forEach(function(k){if(isi[k])isi[k]=String(isi[k]).replace('APBD (DAU)','APBD ('+dn+')')})}
 if(lb==='HPS'&&m==='perencanaan'){var pg=+r.pagu||0;[.3,.13,.3,.035,.13].forEach(function(f,q){isi['H'+(18+q)]=isi['I'+(18+q)]=f*pg})}
 if(lb==='MDP'){var s=m==='perencanaan'?528:529;for(i=0;i<4;i++){var a=o.A[i]||{};isi['X'+(s+i)]=a.j||'-';isi['AD'+(s+i)]=a.k||'-';isi['AP'+(s+i)]=a.p||'-';if(!o.A[i])T.R[s+i-1]=0}}
 if(lb==='MDP FISIK >200JT'&&h&&h.pejabat)tulis(T,482,19,'Nama Pejabat Pengadaan: '+h.pejabat);
 if(/^MDP FISIK/.test(lb))(h&&h.alat||[]).slice(3,5).forEach(function(x,q){var B=lb!=='MDP FISIK',b=(B?511:467)+q;tulis(T,b,B?22:21,x.jenis);tulis(T,b,B?31:30,x.kapasitas);tulis(T,b,39,x.jumlah)});
 if(lb==='KAK'){var prc=m==='perencanaan',ba=prc?133:117,bd=prc?140:124;
  for(i=0;i<4;i++){a=o.A[i];if(a){isi['D'+(ba+i)]=a.j;isi['H'+(ba+i)]=a.k;isi['J'+(ba+i)]=a.d;isi['K'+(ba+i)]=a.p}else T.R[ba+i-1]=0}
  for(i=0;i<2;i++){a=o.D[i];if(!a){T.R[bd+i-1]=0;continue}if(prc){isi['D'+(bd+i)]=a.j;isi['H'+(bd+i)]=a.d}else{tulis(T,bd+i,4,a.j);tulis(T,bd+i,8,a.d)}isi['J'+(bd+i)]=a.p;[3,4,8,10].forEach(function(k){var z=sel(T,bd+i,k);if(z)bungkus(T,z,'center')})}
  if(n){var hk=PP.concat(n.hukum);
   if(prc){isi.C8=n.latar.replace('{N}',r.nama);var P={3:gaya(T,35,3),4:gaya(T,64,4),5:gaya(T,91,5),6:gaya(T,90,6)},ix=0,iy=0,L=n.gambar.map(function(q){if(q[0]===5){iy=0;return[5,HR[ix++]+')',q[1]]}return[6,ROM[iy++]+'.',q[1]]});
    // dari bawah ke atas supaya nomor baris di atasnya tetap
    ganti(T,153,159,huruf(n.akhir),P);tulis(T,91,5,HR[ix]+')');ganti(T,65,90,L,P);tulis(T,51,4,n.op);
    ganti(T,34,39,huruf(hk.concat([36,37,38,39].map(function(b){return sel(T,b,4)[3]}))),P);ganti(T,29,30,huruf(n.sni),P)}
   else{P={3:gaya(T,38,3)};[73,137].forEach(function(b){tulis(T,b,4,n.siap);bungkus(T,sel(T,b,4),'top');bungkus(T,sel(T,b,3),'top')});[84,148].forEach(function(b){tulis(T,b,4,n.uji);bungkus(T,sel(T,b,4),'top');bungkus(T,sel(T,b,3),'top')});tulis(T,85,4,n.jamin);bungkus(T,sel(T,85,4),'top');tulis(T,18,4,'Pelaksanaan pembangunan '+n.hasil+' yang tertib serta mematuhi semua ketentuan dan peraturan perundang-undangan yang berlaku');
    ganti(T,37,42,huruf(hk.concat([39,40,41,42].map(function(b){return sel(T,b,4)[3]}))),P);ganti(T,32,33,huruf(n.sni),P)}}
  jaga(T)}
 return T}
/* paket yang belum punya naskah KAK sendiri */
function tanpaKak(r){return !!jar(r)&&jenis(r.nama)===''}
var api={tanpaKak:tanpaKak,jar:jar,jenis:jenis,siap:siap,terap:terap,rapi:rapi,sbuTeks:sbuTeks};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NaskahJar=api;
})(this);
