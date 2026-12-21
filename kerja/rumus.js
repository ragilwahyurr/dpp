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

  // tanggal: "yyyy-mm-dd", Date, atau nomor seri tanggal Sheets
  function keTanggal(x) {
    if (x instanceof Date) return x;
    if (typeof x === 'number' && x > 20000) { var d = new Date(Math.round((x - 25569) * 864e5)); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
    return tanggal(x);
  }
  function teksTanggal(x, o) {
    var d = keTanggal(x), t = String(x == null ? '' : x).trim();
    o.hari = d ? HARI[d.getDay()] : (t === '-' ? '-' : '');
    o.tanggalTeks = d ? proper(terbilang(d.getDate())) : '-';
    o.bulan = d ? BULAN[d.getMonth()] : (t === '-' ? '-' : '');
  }
  var angka = function (x) { if (typeof x === 'number') return x; var s = String(x == null ? '' : x).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'); return s ? +s : NaN; };
  var vl = function (x, daftar, kol) { var v = vlookup(x, daftar, kol); return v === undefined ? '-' : v; };
  // VLOOKUP angka persis (pagu)
  function vlAngka(n, daftar, kol) { for (var i = 0; i < daftar.length; i++) if (typeof daftar[i][0] === 'number' && daftar[i][0] === n) return daftar[i][kol]; return undefined; }
  function mak(nama, T, kataKey) {
    var dasar = trim(String(nama).replace(/^\s*(Perencanaan|Pengawasan)\s+/, ''));
    var mk = vlookup(dasar, T.makDpa, 1);
    if (mk) return { v: '1.03.08.2.01.0021.' + mk, s: 'MAK DPA' };
    var kw = kataPertama(nama, T.makKata ? T.makKata.map(function (r) { return [r[0]]; }) : T.makKode.slice(0, T.makKataN));
    var kd = kw ? vlookup(kw[0], T.makKode, 1) : undefined;
    if (kd) return { v: '1.03.08.2.01.0021.' + String(kd).replace(/^(\d\.\d\.\d\d\.\d\d)\.(\d\d)\.(\d{4})$/, '$1.0$2.0$3'), s: 'kata kunci "' + kw[0] + '"' };
    return { v: '-', s: 'tidak ketemu' };
  }

  /* Hitung baris DATA Perencanaan. p: {nama, tanggal, pagu} */
  function perencanaan(p, T) {
    var nama = trim(p.nama), o = {}, sb = {}, H = angka(p.pagu);
    teksTanggal(p.tanggal, o);
    var r = T.rup[kunciRup(nama)]; o.rup = r || ''; sb.rup = r ? 'RUP SIRUP' : 'tidak ada di RUP SIRUP';
    o.masa = isNaN(H) ? '-' : (H <= 35000000 ? '30 (tiga puluh)' : '45 (empat puluh lima)');
    var bi = cariPertama(nama, T.lokasiKata || T.lokasi), lk = bi ? vlookup(bi[0], T.lokasi, 1) : undefined;
    if (lk === undefined || !bi) { o.lokasi = T.lokasiBaku || '-'; sb.lokasi = 'lokasi baku'; } else { o.lokasi = lk; sb.lokasi = 'kata kunci "' + bi[0] + '"'; }
    if (isNaN(H)) o.hps = '-'; else {
      var jml = 0.3 * H + 0.15 * H + 0.3 * H + 0.015 * H + 0.13 * H, tot = jml + 0.11 * jml;
      o.hps = Math.floor(tot / 1e4 + 1e-9) * 1e4;
    }
    if (!nama) o.sbu = '-'; else { var s = kataPertama(nama, T.sbu); o.sbu = s ? s[1] : T.sbuBaku; sb.sbu = s ? 'kata kunci "' + s[0] + '"' : 'SBU baku'; }
    var m = mak(nama, T); o.mak = m.v; sb.mak = m.s;
    // personil KAK
    var bhE = cariPertama(nama, T.kategori), bh = bhE ? bhE[0] : '';
    sb.kategori = bh || 'tidak ketemu';
    var kat = function (kol) { return bh ? vl(bh, T.katTab, kol) : '-'; };
    var pg = function (kol) { var v = vlAngka(H, T.paguTab, kol); return v === undefined ? '-' : v; };
    var pk = function (kol) { var m = T.paguKat.k[low(bh)], i = m ? m[String(H)] : undefined; return i === undefined ? '-' : T.paguKat.v[i][kol - 1]; };
    var pend = function (x, n) { return vl(x, T.pendidikan.slice(0, n), 1); };
    var ahli = function (a, b) { return vl(String(a) + String(b), T.keahlian, 1); };
    o.ta1 = kat(2); o.jenjang1 = pg(1); o.keahlian1 = bh ? vl(bh + o.jenjang1, T.keahlian1, 1) : '-'; o.pendidikan1 = kat(3);
    o.ta2 = pk(1); o.jenjang2 = pg(2); o.keahlian2 = ahli(o.ta2, o.jenjang2); o.pendidikan2 = pend(o.ta2, 10);
    o.ta3 = pk(2); o.jenjang3 = pg(3); o.keahlian3 = ahli(o.ta3, o.jenjang3); o.pendidikan3 = pend(o.ta3, 10);
    o.ta4 = pk(3); o.jenjang4 = pg(4); o.keahlian4 = ahli(o.ta4, o.jenjang4); o.pendidikan4 = pend(o.ta4, 10);
    o.pendukung1 = pk(4); o.pendidikanP1 = pend(o.pendukung1, 10);
    o.pendukung2 = pk(5); o.pendidikanP2 = pend(o.pendukung2, 22);
    return { nilai: o, sumber: sb };
  }

  /* Hitung baris DATA Pengawasan.
     p: {nama, tanggal, pagu, masa (teks, ikut paket fisik), ta2 (Tenaga Ahli 2 yang diketik)} */
  function pengawasan(p, T) {
    var nama = trim(p.nama), o = {}, sb = {}, H = angka(p.pagu), J = trim(p.masa);
    teksTanggal(p.tanggal, o);
    var r = T.rup[kunciRup(nama)]; o.rup = r || ''; sb.rup = r ? 'RUP SIRUP' : 'tidak ada di RUP SIRUP';
    var bi = cariPertama(nama, T.lokasi), lk = bi ? vlookup(bi[0], T.lokasi, 1) : undefined;
    if (lk === undefined || !bi) { o.lokasi = T.lokasiBaku || '-'; sb.lokasi = 'lokasi baku'; } else { o.lokasi = lk; sb.lokasi = 'kata kunci "' + bi[0] + '"'; }
    if (!nama) o.sbu = '-'; else { var s = kataPertama(nama, T.sbu); o.sbu = s ? s[1] : T.sbuBaku; sb.sbu = s ? 'kata kunci "' + s[0] + '"' : 'SBU baku'; }
    var m = mak(nama, T); o.mak = m.v; sb.mak = m.s;
    // personil
    var chE = cariPertama(nama, T.kategori), ch = chE ? chE[0] : ''; sb.kategori = ch || 'tidak ketemu';
    var kat = function (kol) { return ch ? vl(ch, T.katTab, kol) : '-'; };
    o.ta1 = kat(1); o.keahlian1 = kat(3); o.pendidikan1 = kat(2);
    o.keahlian2 = p.ta2 ? vl(p.ta2, T.ahliTab, 1) : '-';
    // biaya dari tabel tarif (pagu & masa)
    var num = function (x) { return typeof x === 'number' ? x : NaN; };
    var bl = vlookup(J, T.bulan, 1); o.bulanMasa = bl === undefined ? '-' : bl;
    var tr = null, kunci = low(String(H) + J);
    for (var i = 0; i < T.tarif.length; i++) if (low(T.tarif[i][0]) === kunci) { tr = T.tarif[i]; break; }
    var tv = function (k) { return tr ? tr[k] : '-'; };
    o.teamLeader = tv(1); o.jumlah1 = tv(2); o.hse = tv(3); o.jumlah2 = tv(4); o.inspector = tv(5); o.jumlah3 = tv(6); o.nonLangsung = tv(7); o.jumlah = tv(8);
    var plus = function (a, b) { return isNaN(num(a)) || isNaN(num(b)) ? '-' : a + b; };
    o.jumlah12 = plus(o.jumlah1, o.jumlah2); o.langsung = plus(o.jumlah12, o.jumlah3);
    if (isNaN(num(o.jumlah))) { o.ppn = '-'; o.total = '-'; o.hps = '-'; }
    else { o.ppn = o.jumlah * 0.11; o.total = o.jumlah + o.ppn; o.hps = Math.floor(o.total / 1e4 + 1e-9) * 1e4; }
    // rincian alat & laporan per HPS
    var ri = typeof o.hps === 'number' ? T.rincian.k[String(o.hps)] : undefined, rc = ri === undefined ? null : T.rincian.v[ri];
    var rv = function (k) { return rc ? rc[k - 1] : '-'; };
    var nm = ['habisPakai', 'sepatu', 'jmlSepatu', 'rompi', 'jmlRompi', 'topi', 'jmlTopi', 'lapAwal', 'jmlLapAwal', 'lapBulanan', 'jmlLapBulanan', 'lapAkhir', 'jmlLapAkhir', 'softCopy'];
    nm.forEach(function (n, i) { o[n] = rv(i + 1); });
    var kali = function (a, b) { return isNaN(num(a)) || isNaN(num(b)) ? '-' : a * b; };
    o.hrgLapAwal = kali(o.lapAwal, o.jmlLapAwal); o.hrgLapBulanan = kali(o.lapBulanan, o.jmlLapBulanan); o.hrgLapAkhir = kali(o.lapAkhir, o.jmlLapAkhir);
    var jum = function (l) { for (var i = 0, t = 0; i < l.length; i++) { if (isNaN(num(l[i]))) return '-'; t += l[i]; } return t; };
    o.totalB1 = jum([o.habisPakai, o.jmlSepatu, o.jmlRompi, o.jmlTopi]);
    o.totalB2 = jum([o.hrgLapAwal, o.hrgLapBulanan, o.hrgLapAkhir, o.softCopy]);
    return { nilai: o, sumber: sb };
  }

  var api = { fisik: fisik, perencanaan: perencanaan, pengawasan: pengawasan, terbilang: terbilang, hariTeks: hariTeks, proper: proper, kunciRup: kunciRup };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DppRumus = api;
})(this);
