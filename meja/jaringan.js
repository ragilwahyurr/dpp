/* Kelompok Jaringan: program, sub kegiatan, dan tahap pekerjaan. Dipakai Tim Teknis, Monitoring, Kontrak & SPJ, dan Daftar Paket. */
(function(){
 var AM=['Air Minum','Program Pengelolaan dan Pengembangan Sistem Penyediaan Air Minum','Pengelolaan dan Pengembangan Sistem Penyediaan Air Minum (SPAM) di Daerah Kabupaten/Kota'],
 SP=['Persampahan','Program Pengembangan Sistem dan Pengelolaan Persampahan Regional','Pengembangan Sistem dan Pengelolaan Persampahan di Daerah Kabupaten/Kota'],
 AL=['Air Limbah','Program Pengelolaan dan Pengembangan Sistem Air Limbah','Pengelolaan dan Pengembangan Sistem Air Limbah Domestik dalam Daerah Kabupaten/Kota'],
 DR=['Drainase','Program Pengelolaan dan Pengembangan Sistem Drainase','Pengelolaan dan Pengembangan Sistem Drainase yang Terhubung Langsung dengan Sungai dalam Daerah Kabupaten/Kota'],
 S={'1.03.03.2.01.0022':'Pembangunan Sistem Penyediaan Air Minum (SPAM) Bukan Jaringan Perpipaan','1.03.03.2.01.0025':'Penyusunan Rencana, Kebijakan, Strategi dan Teknis Sistem Penyediaan Air Minum (SPAM)','1.03.03.2.01.0028':'Pembangunan Sistem Penyediaan Air Minum (SPAM) Jaringan Perpipaan','1.03.03.2.01.0032':'Perluasan Sistem Penyediaan Air Minum (SPAM) Jaringan Perpipaan','1.03.04.2.01.0020':'Pembangunan TPA/TPST/SPA/TPS-3R','1.03.05.2.01.0033':'Penyediaan Jasa Penyedotan Lumpur Tinja','1.03.05.2.01.0038':'Operasi dan Pemeliharaan Sistem Pengelolaan Air Limbah Domestik (SPALD)','1.03.05.2.01.0044':'Penyediaan Unit Pengolahan Setempat','1.03.05.2.01.0045':'Penyusunan Rencana, Kebijakan, Strategi dan Teknis Sistem Pengelolaan Air Limbah Domestik (SPALD)','1.03.05.2.01.0051':'Penyediaan Sub Sistem Pengolahan Setempat','1.03.06.2.01.0012':'Pembangunan Sistem Drainase Lingkungan','1.03.06.2.01.0021':'Peningkatan Sistem Drainase Lingkungan','1.03.06.2.01.0028':'Rehabilitasi Sistem Drainase Perkotaan','1.03.06.2.01.0029':'Pembangunan Sistem Drainase Perkotaan'},
 G={'03':AM,'04':SP,'05':AL,'06':DR},
 T={dr:['Persiapan & mobilisasi','Pembongkaran saluran lama','Galian tanah','Lantai kerja & pondasi','Dinding saluran','Lantai saluran','Pelat penutup & gorong-gorong','Plesteran & acian','Urugan & perapihan','Finishing & pembersihan'],
 pipa:['Persiapan & mobilisasi','Pengadaan pipa & aksesori','Galian tanah','Pemasangan pipa','Aksesori & jembatan pipa','Uji tekan','Sambungan rumah (SR)','Urugan & pemulihan','Pembilasan & uji aliran','Finishing & pembersihan'],
 sumur:['Persiapan & mobilisasi','Survei geolistrik','Pengeboran','Pemasangan casing & saringan','Pencucian sumur','Uji pemompaan','Pompa & panel listrik','Menara & tandon','Instalasi pipa & kran','Finishing & pembersihan'],
 ipa:['Persiapan & mobilisasi','Pekerjaan tanah & pondasi','Struktur beton','Unit pengolahan (IPA)','Pompa, mekanikal & elektrikal','Perpipaan','Reservoir','Uji coba & komisioning','Finishing & pembersihan'],
 jamban:['Persiapan & mobilisasi','Galian & pondasi','Tangki septik & resapan','Dinding & atap','Kloset, lantai & plesteran','Instalasi air','Pengecatan','Finishing & pembersihan'],
 umum:['Persiapan & mobilisasi','Pekerjaan tanah & pondasi','Struktur','Pemasangan utama','Finishing & pembersihan']};
 var J=window.JAR={aktif:!!(window.MjTahun&&MjTahun.kel==='jaringan'),kode:S,
  /* program dari kode sub kegiatan */
  prog:function(k){var g=G[String(k||'').slice(5,7)];return g?g[0]:''},
  /* isian program, kegiatan, dan rekening di dokumen */
  dok:function(k){var g=G[String(k||'').slice(5,7)];return g&&S[k]?{program:g[1],kegiatan:g[2],subKeg:S[k],subKegBA:S[k],prefixRek:k+'.'}:null},
  /* tim menurut surat tugas: air minum dan persampahan satu tim, drainase dan air limbah satu tim; dibagi di nilai fisik Rp 400 juta */
  tim:function(k,pagu){return (/^1\.03\.0[34]/.test(k||'')?'am':'dr')+(pagu>400e6?'A':'B')},
  /* pilihan peralatan dan uraian pekerjaan dari file mailing Jaringan */
  alat:['pick up','concrete mixer','generator set','Butt fusion Welding Machine','Mesin Bor Sumur / Drilling Rig','excavator','dump truck','Jack Hammer','mesin bor','mesin las','circular saw','scaffolding'],
  uraian:function(nama){var n=String(nama||'').toLowerCase(),P='PEKERJAAN ';return ['PEKERJAAN PERSIAPAN','SISTEM MANAJEMEN KESELAMATAN KONSTRUKSI'].concat((/jamban|septik|workshop|penyangga/.test(n)?['TANAH','PONDASI','BETON','DINDING & PLESTERAN','ATAP','LANTAI','SANITASI','PENGECATAN']:/sumur/.test(n)?['PENGEBORAN DAN KONSTRUKSI SUMUR','ELEKTRIKAL','MENARA TANDON']:/drainase|gorong|box|saluran/.test(n)?['BONGKARAN','TANAH','PASANGAN','BETON','PLESTERAN & ACIAN','PELAT PENUTUP']:['TANAH','PIPA','PENGADAAN DAN PEMASANGAN ACCESSORIES PIPA']).concat('LAIN-LAIN').map(function(x){return P+x}))},
  tahap:function(nama,k){var n=String(nama||'').toLowerCase();return T[/sumur/.test(n)?'sumur':/jamban|septik/.test(n)?'jamban':/drainase|saluran/.test(n)||J.prog(k)==='Drainase'?'dr':/workshop|penyangga/.test(n)?'umum':/pipa|sambungan rumah|perpipaan/.test(n)?'pipa':/spam|ipa\b|pengolahan air/.test(n)?'ipa':'umum']}};
})();
