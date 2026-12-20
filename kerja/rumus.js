/* Mesin rumus DPP: menulis ulang rumus sheet DATA (spreadsheet DPP) di aplikasi.
   Tabel acuan (kata kunci SBU, lokasi, MAK, RUP, alat, masa pemeliharaan) dimuat dari JSON.
   Dipakai di browser (window.DppRumus) dan di Node untuk pengujian. */
(function (root) {
  'use strict';
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];

  function terbilang(n) {
    n = Math.floor(Math.abs(+n || 0));
    if (n < 12) return SATUAN[n];
    if (n < 20) return terbilang(n - 10) + ' belas';
    if (n < 100) return (terbilang(Math.floor(n / 10)) + ' puluh ' + terbilang(n % 10)).trim();
    if (n < 200) return ('seratus ' + terbilang(n - 100)).trim();
    if (n < 1000) return (terbilang(Math.floor(n / 100)) + ' ratus ' + terbilang(n % 100)).trim();
    if (n < 2000) return ('seribu ' + terbilang(n - 1000)).trim();
    if (n < 1e6) return (terbilang(Math.floor(n / 1000)) + ' ribu ' + terbilang(n % 1000)).trim();
    if (n < 1e9) return (terbilang(Math.floor(n / 1e6)) + ' juta ' + terbilang(n % 1e6)).trim();
    if (n < 1e12) return (terbilang(Math.floor(n / 1e9)) + ' miliar ' + terbilang(n % 1e9)).trim();
    return (terbilang(Math.floor(n / 1e12)) + ' triliun ' + terbilang(n % 1e12)).trim();
  }
  var proper = function (s) { return String(s).replace(/\S+/g, function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); }); };
  // "30" -> "30 (Tiga Puluh)"
  var hariTeks = function (n) { n = +n; return n ? n + ' (' + proper(terbilang(n)) + ')' : ''; };

  // TRIM ala Sheets: rapatkan spasi
  var trim = function (s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); };
  var low = function (s) { return String(s == null ? '' : s).toLowerCase(); };
  // kunci RUP: huruf kecil, "pengawsan" -> "pengawasan", buang selain huruf/angka
  var kunciRup = function (s) { return low(s).replace(/pengawsan/g, 'pengawasan').replace(/[^0-9a-z]/g, ''); };
  function reAman(s) { try { return new RegExp(s); } catch (e) { return new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); } }
  // FILTER + REGEXMATCH kata utuh: kata kunci pertama (urut tabel) yang muncul sebagai kata di nama paket
  function kataPertama(nama, daftar) {
    var g = ' ' + low(nama) + ' ';
    for (var i = 0; i < daftar.length; i++) {
      var k = low(trim(daftar[i][0]));
      if (k.length > 1 && reAman('[^a-z0-9]' + k + '[^a-z0-9]').test(g)) return daftar[i];
    }
    return null;
  }
  // INDEX/MATCH + SEARCH: entri pertama (urut tabel) yang terkandung di nama paket; sel kosong selalu cocok
  function cariPertama(nama, daftar) {
    var g = low(nama);
    for (var i = 0; i < daftar.length; i++) { var k = low(daftar[i][0]); if (g.indexOf(k) >= 0) return daftar[i]; }
    return null;
  }
  // VLOOKUP persis, tanpa beda huruf besar/kecil
  function vlookup(x, daftar, kol) {
    var t = low(x);
    for (var i = 0; i < daftar.length; i++) if (low(daftar[i][0]) === t) return daftar[i][kol];
    return undefined;
  }
  function tanggal(s) {
    var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || ''));
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }

  /* Hitung baris DATA Fisik.
     p: {nama, tanggal (yyyy-mm-dd), uraian: [..], alat: [jenis1, jenis2, jenis3]}
     T: tabel acuan (lihat ambil-tabel) */
  function fisik(p, T) {
    var nama = trim(p.nama), o = {}, sumber = {};
    if (!nama) return { nilai: { sbu: '-' }, sumber: {} };
    var d = tanggal(p.tanggal);
    // paket tidak ada di daftar tanggal reviu: sheet menulis "-"; tanggal kosong: dikosongkan
    var tk = d ? '' : (String(p.tanggal || '').trim() === '-' ? '-' : '');
    o.hari = d ? HARI[d.getDay()] : tk;
    o.tanggalTeks = d ? proper(terbilang(d.getDate())) : tk;
    o.bulan = d ? BULAN[d.getMonth()] : tk;
    // RUP
    var r = T.rup[kunciRup(nama)];
    o.rup = r || ''; sumber.rup = r ? 'RUP SIRUP' : 'tidak ada di RUP SIRUP';
    // MAK: dari MAK DPA (nama persis), kalau tidak ada dari kata kunci instansi
    var mk = vlookup(nama, T.makDpa, 1);
    if (mk) { o.mak = '1.03.08.2.01.0021.' + mk; sumber.mak = 'MAK DPA'; }
    else {
      var kw = kataPertama(nama, T.makKata);
      o.mak = kw ? '1.03.08.2.01.0021.' + String(kw[1]).replace(/^(\d\.\d\.\d\d\.\d\d)\.(\d\d)\.(\d{4})$/, '$1.0$2.0$3') : '';
      sumber.mak = kw ? 'kata kunci "' + kw[0] + '"' : 'tidak ketemu';
    }
    // Lokasi
    var lk = cariPertama(nama, T.lokasi);
    o.lokasi = lk && trim(lk[1]) ? lk[1] : (T.lokasiBaku || ''); sumber.lokasi = lk && trim(lk[1]) ? 'kata kunci "' + lk[0] + '"' : 'lokasi baku';
    // SBU
    var sb = kataPertama(nama, T.sbu);
    o.sbu = sb ? sb[1] : T.sbuBaku; sumber.sbu = sb ? 'kata kunci "' + sb[0] + '"' : 'SBU baku';
    // Masa pemeliharaan
    var ur = (p.uraian || []).map(function (x) { return String(x || '').toUpperCase(); });
    if (ur.some(function (x) { return x.indexOf('BETON') >= 0 || x.indexOf('DINDING') >= 0; })) { o.pemeliharaan = '180 (Seratus Delapan Puluh)'; sumber.pemeliharaan = 'uraian ada beton/dinding'; }
    else {
      var mp = cariPertama(nama, T.pemKata), v = mp ? vlookup(mp[0], T.pemeliharaan, 1) : undefined;
      o.pemeliharaan = v || '-'; sumber.pemeliharaan = mp ? 'kata kunci "' + mp[0] + '"' : 'tidak ketemu';
    }
    // Alat
    o.alat = (p.alat || []).slice(0, 3).map(function (a) {
      return { jenis: a || '', kapasitas: a ? (vlookup(a, T.alat, 1) || '') : '', jumlah: a ? (vlookup(a, T.alat, 2) || '') : '' };
    });
    // Personil 1
    o.sertifikat1 = /BS0[0-9][0-9]/.test(o.sbu) ?
      'SKT Pelaksana Pekerjaan Jalan (TS045) atau SKK Konstruksi Jenjang 4 Pelaksana Lapangan Pekerjaan Jalan' :
      'SKT Pelaksana Bangunan Gedung/Pekerjaan Gedung (TS051) atau SKK Konstruksi Jenjang 4 Pelaksana Lapangan Pekerjaan Gedung Muda';
    o.tenaga1 = vlookup(o.sertifikat1, T.personil, 1) || '-';
    return { nilai: o, sumber: sumber };
  }

  var api = { fisik: fisik, terbilang: terbilang, hariTeks: hariTeks, proper: proper, kunciRup: kunciRup };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DppRumus = api;
})(this);
