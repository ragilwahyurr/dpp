/* Mesin cetak dokumen LPSE: menggambar lembar template (disalin dari file DPP) menjadi PDF A4 di perangkat pengguna.
   Tidak memakai Google. T = template lembar {R tinggi baris px, C lebar kolom px, M gabungan, S gaya, X sel, I gambar, P awal halaman, G:{baris:1} pengganjal} */
(function(root){
'use strict';
var PT=.75,LH=1.149,PADX=2.25,PADY=.8;
var rib=function(n){return Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.')};
function format(v,n){ // kembalikan teks, atau {l:kiri,t:kanan} untuk format akuntansi
  if(typeof v!=='number'||!n||n==='General'||n==='@'){if(typeof v==='number')return String(v).replace('.',',');return v==null?'':String(v)}
  if(n.indexOf('"TA "0')===0)return 'TA '+v;
  if(/\* ?#/.test(n))return v===0?{l:/Rp\./.test(n)?'Rp.':'Rp',t:'-'}:{l:/Rp\./.test(n)?'Rp.':'Rp',t:(v<0?'-':'')+rib(v)};
  if(n==='#,##0.00'){var a=Math.round(Math.abs(v)*100);return(v<0?'-':'')+rib(Math.floor(a/100))+','+('0'+a%100).slice(-2)}
  var m=/^"([^"]*)"\s?#,##0$/.exec(n);if(m)return m[1]+' '+rib(v);
  if(n==='#,##0')return rib(v);
  return String(v).replace('.',',')}
function pasangFont(doc,F){['A0','A1','A2','A3','B0','B1'].forEach(function(k){if(!F[k])return;doc.addFileToVFS(k+'.ttf',F[k]);doc.addFont(k+'.ttf',k,'normal')})}
function Mesin(doc){this.doc=doc;this.cw={}}
Mesin.prototype.fk=function(f){return /Bookman/i.test(f[0])?((f[2]&1)?'B1':'B0'):'A'+(f[2]&3)};
Mesin.prototype.w=function(t,f){var k=this.fk(f),c=this.cw[k]||(this.cw[k]={}),n=0;
  for(var i=0;i<t.length;i++){var h=t[i];if(c[h]===undefined){this.doc.setFont(k,'normal');this.doc.setFontSize(100);c[h]=this.doc.getTextWidth(h)/100}n+=c[h]}return n*f[1]};
/* pecah teks menjadi baris; run = [[teks, font]] */
Mesin.prototype.baris=function(run,W,bungkus,masuk){var me=this,L=[],cur=masuk?[{t:'',f:run[0][1],w:masuk}]:[],cw=masuk||0,tok=[];
  run.forEach(function(r){var f=r[1];String(r[0]).replace(/\r/g,'').split(/(\n| +)/).forEach(function(t){if(t==='')return;if(t==='\n'){tok.push({n:1,f:f});return}tok.push({t:t,f:f,w:me.w(t,f),s:/^ +$/.test(t)})})});
  // satukan potongan kata yang bersambung antar-run
  var K=[];tok.forEach(function(x){var p=K[K.length-1];if(!x.n&&!x.s&&p&&p.k){p.k.push(x);p.w+=x.w}else if(x.n||x.s)K.push(x);else K.push({k:[x],w:x.w})});
  var akhir=function(){while(cur.length&&cur[cur.length-1].s){cw-=cur.pop().w}L.push({x:cur,w:cw});cur=[];cw=0};
  K.forEach(function(x){
    if(x.n){akhir();return}
    if(x.s){cur.push(x);cw+=x.w;return}
    if(bungkus&&cw+x.w>W+.05&&cur.some(function(q){return !q.s}))akhir();
    if(bungkus&&x.w>W+2*PADX){x.k.forEach(function(q){var s='';for(var i=0;i<q.t.length;i++){if(cw+me.w(s+q.t[i],q.f)>W&&(s||cur.length)){if(s)cur.push({t:s,f:q.f,w:me.w(s,q.f)});cw+=me.w(s,q.f);akhir();s=''}s+=q.t[i]}if(s){var z=me.w(s,q.f);cur.push({t:s,f:q.f,w:z});cw+=z}});return}
    x.k.forEach(function(q){cur.push(q)});cw+=x.w});
  akhir();L.forEach(function(l){l.h=0;l.x.forEach(function(q){l.h=Math.max(l.h,q.f[1])})});
  var d=(run[0]&&run[0][1]||[0,10])[1];L.forEach(function(l){if(!l.h)l.h=d});return L};
/* teks beralinea: baris pertama menjorok, rata kiri-kanan, ada jarak antaralinea (T.Q = {'baris,kolom':1}) */
Mesin.prototype.alinea=function(run,W){var me=this,L=[],f=run[0][1],P=run.map(function(r){return r[0]}).join('').split('\n');P.forEach(function(t,i){var b=me.baris([[t,f]],W,true,28);b.forEach(function(l,n){if(n<b.length-1){var s=l.x.filter(function(q){return q.s}).length;if(s)l.ex=(W-l.w)/s}});L=L.concat(b);L.push({x:[],w:0,h:f[1]*(i<P.length-1?.55:.5)})});return L};
/* gambar satu lembar. isi = {alamat: nilai}; o = {ml,mr,mt,mb (inci), nomor, baru} */
Mesin.prototype.lembar=function(T,isi,o){var me=this,doc=this.doc;
  var PW=595.28,PH=841.89,ml=o.ml*72,mt=o.mt*72,av=PW-(o.ml+o.mr)*72,H=PH-(o.mt+o.mb)*72;
  var tot=0,X=[0];T.C.forEach(function(c){tot+=c?c+1:0;X.push(tot)});var k=Math.min(1,av/(tot*PT));ml+=(av-tot*PT*k)/2;X=X.map(function(x){return x*PT}); // koordinat dalam pt sebelum skala
  var gb={},dl={},dm={};T.M.forEach(function(g){gb[g[0]+','+g[1]]=g;for(var r=g[0];r<=g[2];r++)for(var c=g[1];c<=g[3];c++)if(r!==g[0]||c!==g[1])dl[r+','+c]=1;for(r=g[0];r<=g[2];r++)for(c=g[1];c<=g[3];c++)dm[r+','+c]=g});
  var ub=(isi&&isi.__baris)||{},tg=T.R.map(function(h,i){var z=ub[i+1-(T.H||0)];return(z===undefined?h:z)*PT}),auto=T.A||{},sel=[],penuh={};
  T.X.forEach(function(x){var s=T.S[x[2]],v=x[3],run=null,kiri='';if(v===undefined){sel.push({x:x,s:s});return}
    if(typeof v==='string')run=[[v,s[0]]];else if(v.r)run=v.r.map(function(q){return[q[0],q[1]||s[0]]});
    else{var n=v.f&&isi&&Object.prototype.hasOwnProperty.call(isi,v.f)?isi[v.f]:v.v,t=format(n,v.n);if(t&&t.t!==undefined&&s[1]==='left')t=t.l+(t.l==='Rp.'?' ':' ')+t.t;if(t&&t.t!==undefined){kiri=t.l;t=t.t}if(t!=='')run=[[t,s[0]]];x=x.slice();x.num=typeof n==='number'}
    if(run)penuh[x[0]+','+x[1]]=1;sel.push({x:x,s:s,run:run,kiri:kiri,num:x.num})});
  // huruf tercetak 0,975 kali ukuran di sheet, sama seperti cetakan dari Google
  var kc={};sel.forEach(function(q){if(q.run)q.run=q.run.map(function(z){var f=z[1],j=f.join();return[z[0],kc[j]||(kc[j]=[f[0],f[1]*.975,f[2],f[3]])]})});
  // tinggi baris menyesuaikan isi
  sel.forEach(function(q){if(!q.run)return;var x=q.x,g=q.g=gb[x[0]+','+x[1]]||[x[0],x[1],x[0],x[1]],W=X[g[3]]-X[g[1]-1]-2*PADX;q.W=W;
    if(T.Q&&T.Q[x[0]+','+x[1]]){q.L=me.alinea(q.run,W);q.h=0;q.L.forEach(function(l){q.h+=l.h*LH});return}
    if(q.s[5]){q.L=me.baris(q.run,1e6,false);return}
    var bk=!!q.s[3],Wb=W;if(!bk&&q.x[3].f&&q.s[1]!=='center'&&q.s[1]!=='right'){bk=true;var e=g[3];while(e<X.length-1&&!penuh[x[0]+','+(e+1)])e++;Wb=X[e]-X[g[1]-1]-2*PADX}q.L=me.baris(q.run,Wb,bk);q.h=0;q.L.forEach(function(l){q.h+=l.h*LH})});
  sel.forEach(function(q){if(!q.run||!tg[q.g[0]-1]||q.s[5])return;if(q.g[0]===q.g[2]){var r=q.g[0]-1;tg[r]=Math.max(tg[r],q.h+2*PADY)}});
  sel.forEach(function(q){if(!q.run||q.g[0]===q.g[2]||q.s[5])return;var a=0,z=0;for(var r=q.g[0];r<=q.g[2];r++){a+=tg[r-1];if(tg[r-1]&&!(T.G&&T.G[r]))z=r}if(z&&a&&q.h+2*PADY>a+1)tg[z-1]+=q.h+2*PADY-a});
  // kop dinas menggantikan baris-baris pertama
  var KD=typeof KopDinas!=='undefined'?KopDinas:null;if(T.K&&!KD)throw new Error('Kop dinas belum termuat. Muat ulang halaman.');var kD=T.K&&KD.susun(av),kA=k,mlA=ml;if(kD){for(var kb=1;kb<T.K;kb++)tg[kb]=0;tg[0]=(kD.h+kD.gap)/k}
  // dokumen satu halaman: bila nama paket panjang membuatnya lewat sedikit, seluruh isi diperkecil supaya tanda tangan tidak terpisah
  if(o.satu){var tt0=tg.reduce(function(a,b){return a+b},0);if(tt0*k>H&&tt0*k<H*1.2){var k2=H/(tt0+.5);ml+=tot*PT*(k-k2)/2;k=k2}}
  // pembagian halaman
  var hal=[],yb=[],p=0,y=0,mulai={};(T.P||[]).forEach(function(r){mulai[r]=1});
  var i,Hp=H/k;for(i=0;i<tg.length;i++){var gj=T.G&&T.G[i+1],h=gj?0:tg[i];
    if(T.U)for(var ui=0;ui<T.U.length;ui++)if(T.U[ui][0]===i+1){for(var sb=0,u1=i;u1<tg.length&&u1<T.U[ui][1];u1++)sb+=T.G&&T.G[u1+1]?0:tg[u1];if(y+sb>Hp&&sb<Hp)mulai[i+1]=1} // blok yang harus utuh satu halaman: [baris awal, baris akhir]
    if((mulai[i+1]&&y>0)||(y+h>Hp+.5&&y>0)){
      var b=i;if(!mulai[i+1]&&T.J){while(b>0&&T.J[b]&&hal[b-1]===p&&i-b<4)b--;if(b<=0||hal[b-1]!==p)b=i} // judul tidak tertinggal di dasar halaman
      p++;y=0;for(var z=b;z<i;z++){hal[z]=p;yb[z]=y;y+=tg[z]}}
    hal[i]=p;yb[i]=y;y+=h;if(gj)tg[i]=0}
  var n=p+1,awal=doc.internal.getNumberOfPages();if(!o.pertama){doc.addPage('a4','portrait');awal++}for(i=1;i<n;i++)doc.addPage('a4','portrait');
  var ke=function(q){doc.setPage(awal+q)},Yk=function(r){return mt+yb[r]*k},Xk=function(x){return ml+x*k};
  var hex=function(c){return[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]};
  // nomor halaman di daftar isi mengikuti hasil cetak
  if(T.D)sel.forEach(function(q){var d=q.run&&T.D[q.x[0]+','+q.x[1]];if(d&&hal[d-1]!==undefined)q.L=me.baris([['- '+(hal[d-1]+1)+' -',q.run[0][1]]],q.W,false)});
  // warna dasar
  var antre=[];for(i=0;i<n;i++)antre.push({b:[],t:[]});
  sel.forEach(function(q){var r=q.x[0]-1,c=q.x[1];if(r>=tg.length||!tg[r])return;if(q.s[7])antre[hal[r]].b.push([X[c-1],yb[r],X[c]-X[c-1],tg[r],q.s[7]])});
  antre.forEach(function(a,pg){if(!a.b.length)return;ke(pg);a.b.forEach(function(b){doc.setFillColor.apply(doc,hex(b[4]));doc.rect(Xk(b[0]),mt+b[1]*k,b[2]*k+.2,b[3]*k+.2,'F')})});
  // garis (disatukan supaya file kecil)
  var ga={};var tambah=function(pg,d,a,s,e,w,wr){var kk=[pg,d,a.toFixed(1),w,wr].join('|');(ga[kk]||(ga[kk]=[])).push([s,e])};
  sel.forEach(function(q){var r=q.x[0]-1,c=q.x[1],b=q.s[6];if(r>=tg.length||!tg[r])return;var u=dm[(r+1)+','+c];if(u)b=[r+1===u[0]&&b[0],c===u[3]&&b[1],r+1===u[2]&&b[2],c===u[1]&&b[3]];var x0=X[c-1],x1=X[c],y0=yb[r],y1=y0+tg[r],pg=hal[r];
    if(b[0])tambah(pg,'h',y0,x0,x1,b[0][0],b[0][2]);if(b[2])tambah(pg,'h',y1,x0,x1,b[2][0],b[2][2]);if(b[3])tambah(pg,'v',x0,y0,y1,b[3][0],b[3][2]);if(b[1])tambah(pg,'v',x1,y0,y1,b[1][0],b[1][2])});
  Object.keys(ga).forEach(function(kk){var a=kk.split('|'),L=ga[kk].sort(function(p,q){return p[0]-q[0]}),z=[];L.forEach(function(s){var e=z[z.length-1];if(e&&s[0]<=e[1]+.3)e[1]=Math.max(e[1],s[1]);else z.push(s.slice())});
    ke(+a[0]);doc.setDrawColor.apply(doc,hex(a[4]));doc.setLineWidth(+a[3]*PT*k);doc.setLineCap(2);var t=+a[2];z.forEach(function(s){if(a[1]==='h')doc.line(Xk(s[0]),mt+t*k,Xk(s[1]),mt+t*k);else doc.line(Xk(t),mt+s[0]*k,Xk(t),mt+s[1]*k)})});
  // gambar
  (T.I||[]).forEach(function(g){var r=g.r-1;if(r>=tg.length)r=tg.length-1;ke(hal[r]);doc.addImage(g.d,'PNG',Xk(X[g.c-1]+g.dx*PT),Yk(r)+g.dy*PT*k,g.w*PT*k,g.h*PT*k,g.a||undefined,'FAST')});
  if(kD){var kz=k/kA,kx=o.ml*72+av*(1-kz)/2,L0=kD.logo;ke(0);doc.addImage(KD.src,'JPEG',kx+L0.x*kz,mt+L0.y*kz,L0.w*kz,L0.h*kz,'kop','FAST');doc.setTextColor(0,0,0);doc.setDrawColor(0,0,0);doc.setLineCap(0);
    kD.teks.forEach(function(t){doc.setFont(t.b?'A1':'A0','normal');doc.setFontSize(t.z*kz);doc.text(t.s,kx+t.x*kz,mt+t.y*kz)});kD.garis.forEach(function(g){doc.setLineWidth(g.w*kz);doc.line(kx,mt+g.y*kz,kx+av*kz,mt+g.y*kz)})}
  // teks
  var tulis=function(l,x,yy,W,ha){var px=ha==='center'?x+(W-l.w)/2:ha==='right'?x+W-l.w:x;var bl=yy+l.h*(LH-1.117)/2+l.h*.905;
    var i=0;while(i<l.x.length){var a=l.x[i],s=a.t,w=a.w,j=i+1;while(!l.ex&&j<l.x.length&&l.x[j].f===a.f){s+=l.x[j].t;w+=l.x[j].w;j++}
      var f=a.f;doc.setFont(me.fk(f),'normal');doc.setFontSize(f[1]*((f[2]&16)?.65:1)*k);doc.setTextColor.apply(doc,hex(f[3]));if(s.trim())doc.text(s,Xk(px),mt+(bl-((f[2]&16)?f[1]*.33:0))*k);
      if(f[2]&4&&s.trim()){var bw=me.w(s.replace(/ +$/,''),f);doc.setDrawColor.apply(doc,hex(f[3]));doc.setLineWidth(f[1]*.06*k);doc.line(Xk(px),mt+(bl+f[1]*.12)*k,Xk(px+bw),mt+(bl+f[1]*.12)*k)}
      px+=w+(l.ex&&a.s?l.ex:0);i=j}};
  me.potong=[];
  sel.forEach(function(q){if(!q.run)return;var g=q.g,r0=g[0]-1;if(r0>=tg.length||!tg[r0]&&g[0]===g[2])return;var tt=0,r;for(r=r0;r<g[2];r++)tt+=tg[r]||0;if(!tt)return;
    var ha=q.s[1]||(q.num?'right':'left'),va=q.s[2]||'bottom',x=X[g[1]-1]+PADX,W=q.W,off=va==='top'?PADY:va==='center'?Math.max(PADY,(tt-q.h)/2):Math.max(PADY,tt-q.h-PADY);
    if(!q.s[3]&&ha!=='left'&&q.L[0].w>W){/* melimpah ke dua sisi */}
    if(q.h>tt+4)me.potong.push([g[0],Math.round(q.h-tt)]);
    var yy=off;q.L.forEach(function(l,li){ // cari halaman tiap baris teks
      var a=0,rr=r0;while(rr<g[2]-1&&yy+l.h*.6>a+(tg[rr]||0)){a+=tg[rr]||0;rr++}
      ke(hal[rr]);var Y=yb[rr]+(yy-a);if(Y<0&&yb[rr]===0)Y=0;
      if(li===0&&q.kiri){var fl=q.run[0][1];tulis({x:[{t:q.kiri,f:fl,w:me.w(q.kiri,fl)}],w:me.w(q.kiri,fl),h:fl[1]},x,Y,W,'left')}
      if(l.x.length)tulis(l,x,Y,W,ha);yy+=l.h*LH})});
  if(o.nomor)for(i=0;i<n;i++){ke(i);doc.setFont('A0','normal');doc.setFontSize(9.75);doc.setTextColor(0,0,0);doc.text(String(i+1),567.4+5,820.8,{align:'right'})}
  me.hal=hal;return n};

/* ---- isi sel tiap dokumen, padanan rumus di file DPP ---- */
var rp=function(n){return n===''||n==null||isNaN(n)?'':rib(+n)};
function sebut(R,n){n=Math.floor(+n||0);return n?R.proper(R.terbilang(n)):''}
function tglIndo(s,hari){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(String(s||''));if(!m)return '';var d=new Date(+m[1],+m[2]-1,+m[3]);
  return (hari?['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][d.getDay()]+', ':'')+m[3]+' '+['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][d.getMonth()]+' '+m[1]}
function cari(L,x){x=String(x==null?'':x).toLowerCase();for(var i=0;i<(L||[]).length;i++)if(String(L[i][0]).toLowerCase()===x)return L[i][1];return '-'}
/* r = isian LPSE, h = hasil mesin rumus, X = {pejabat, pengalaman:[[jabatan,teks]], tahun} */
function susun(mode,dok,r,h,X,R){
  var brs={},o={__baris:brs},th=X.tahun||2026,nama=r.nama,pagu=+r.pagu||0,hps=+r.hps||0,D=String(dok).toUpperCase(),i;
  var ns=nama.replace(/^(Perencanaan|Pengawasan)\s*/,''),sbu=r.sbu||'',tk=function(v){return v===undefined||v===null||v===''?'-':v};
  var klas=mode==='fisik'?(/BG0\d\d/.test(sbu)?'Bangunan Gedung':/BS0\d\d/.test(sbu)?'Bangunan Sipil':'Pekerjaan Konstruksi'):(/AR0\d\d/.test(sbu)?'Arsitektur':'Rekayasa');
  var P=r.personil||[];
  if(D==='URAIAN SINGKAT'){o.C7=nama;o.C8=r.lokasi;o.C9=String(th);o.C24=r.mak;o.C25='Rp '+rp(pagu)+' ('+sebut(R,pagu)+' Rupiah)';o.C26=String(r.rup||'');
    if(mode==='fisik')o.A11=X.v('A11',nama);else o.A12=X.v('A12',nama)}
  if(D==='NOTA DINAS'){o.C15=r.rup||'';o.C16=nama;o.C20='Rp '+rp(pagu)+' ('+sebut(R,pagu)+' Rupiah)'}
  if(D==='BA REVIU'){var g=/ubklasifikasi (.*)/.exec(sbu);
    o.A1='BERITA ACARA REVIU DOKUMEN PERSIAPAN PENGADAAN DAN KERTAS KERJA PERSIAPAN PEMILIHAN TAHUN ANGGARAN '+th;o.A17='TAHUN ANGGARAN '+th;
    o.A19='Pada hari ini '+h.hari+' tanggal '+h.tanggalTeks+' bulan '+h.bulan+' tahun '+th+', yang bertandatangan pada dokumen Berita Acara ini, telah melakukan Reviu Dokumen Persiapan Pengadaan dan sekaligus menetapkan kertas kerja persiapan pemilihan oleh Pejabat Pengadaan untuk :';
    o.N25=': '+nama;o.N26=': '+r.lokasi;o.O27='APBD Kab. Paser '+th;o.N28=pagu?': Rp'+rp(pagu):'';o.N29=hps?': Rp'+rp(hps):'';o.N31=': '+(r.rup||'');
    o.Y59='√\n\nKeterangan :\n\nKualifikasi : Kecil\n\nKlasifikasi : '+klas+'\n\nSub Klasifikasi : '+(g?g[1]:sbu)+'\n';
    o.L199='Disusun di : Tana Paser Tanggal : '+tglIndo(r.tanggal,true);o.D204=X.pejabat}
  if(D==='RANCANGAN KONTRAK'){var sd='SUMBER DANA: DIPA/DPA Dinas Pekerjaan Umum dan Tata Ruang Kabupaten Paser Tahun Anggaran '+th+' untuk mata anggaran kegiatan '+r.mak;
    if(mode==='fisik'){o.C4=o.A28=nama;o.A33=sd;o.A34='MASA PELAKSANAAN PEKERJAAN: '+(r.masa||'')+' hari kalender dihitung sejak Tanggal Mulai Kerja yang tercantum dalam SPMK sampai dengan Tanggal Penyerahan Pertama Pekerjaan';
      o.A35='MASA PEMELIHARAAN PEKERJAAN: '+tk(r.pemeliharaan||h.pemeliharaan)+' hari kalender dihitung sejak Tanggal Penyerahan Pertama Pekerjaan sampai dengan Tanggal Penyerahan Akhir Pekerjaan';
      for(i=0;i<15;i++){var u=(r.uraian||[])[i]||'';o['A'+(51+i)]=u?(i+1)+'.':'';o['C'+(51+i)]=u;if(i)brs[51+i]=u?20:0}}
    else if(mode==='perencanaan'){o.A7=o.A33=nama;o.A38=sd;o.A44='WAKTU PELAKSANAAN PEKERJAAN: '+(r.masa||'')+' hari kalender'}
    else{o.A8=o.A34=nama;o.A39=sd;o.A45='WAKTU PELAKSANAAN PEKERJAAN: '+(r.masa||'')+' hari kalender'}}
  // personil konsultan: [jabatan, keahlian, pendidikan]
  var ahli=[],duk=[];
  if(mode==='perencanaan'){ahli=[['Team Leader',h.keahlian1,h.pendidikan1],[h.ta2,h.keahlian2,h.pendidikan2],[h.ta3,h.keahlian3,h.pendidikan3],[h.ta4,h.keahlian4,h.pendidikan4]];duk=[[h.pendukung1,h.pendidikanP1],[h.pendukung2,h.pendidikanP2]]}
  if(mode==='pengawasan'){var k2=P[1]&&!/pendukung/i.test(P[1].keahlian)?P[1]:null;ahli=[['Team Leader',(P[0]||{}).keahlian||h.keahlian1,(P[0]||{}).pendidikan||h.pendidikan1],['Ahli K3 Konstruksi',k2?k2.keahlian:h.keahlian2,k2?k2.pendidikan:'-']]}
  var alami=function(j){return cari(X.pengalaman,j)};
  if(D==='KAK'){o.A5=nama;var sbt='Memiliki Sertifikat Badan Usaha (SBU) yang masih berlaku: '+sbu,ms=(r.masa||'')+' hari kalender sejak Surat Perintah Mulai Kerja',geo='Kondisi geografis di sekitar lokasi kerja di '+r.lokasi+' kabupaten Paser',tp='Tana Paser,             '+th;
    if(mode==='perencanaan'){o.C8=X.v('C8',nama);o.C15='Tersusunnya dokumen '+nama.charAt(0).toLowerCase()+nama.slice(1)+' yang lengkap, memenuhi standar teknis, dan dapat dilaksanakan.';o.C17=r.lokasi;
      o.C20='APBD (DAU) Kabupaten Paser Tahun Anggaran '+th+' dengan nilai HPS (Harga Perkiraan Sendiri) Rp '+rp(hps)+' ('+sebut(R,hps)+' Rupiah)';o.C27=geo;o.C32='Data dan dokumen terdahulu yang berkaitan dengan '+nama.replace(/^Perencanaan\s*/,'')+' (apabila ada).';o.C114=ms;o.D120=sbt;
      ahli.forEach(function(a,n){var b=133+n;o['D'+b]=tk(a[0]);o['H'+b]=tk(a[1]);o['J'+b]=tk(a[2]);o['K'+b]=alami(a[0])});duk.forEach(function(a,n){var b=140+n;o['D'+b]=tk(a[0]);o['H'+b]=tk(a[1]);o['J'+b]=alami(a[0])});o.H175=tp}
    else{o.C20=r.lokasi;o.C23='APBD (DAU) KABUPATEN PASER Tahun Anggaran '+th+' dengan nilai HPS (Harga Perkiraan Sendiri) Rp '+rp(hps)+' ('+sebut(R,hps)+' Rupiah)';o.C30=geo;o.C35='Dokumen hasil perencanaan '+nama.replace(/^Pengawasan\s*/,'');o.C98=ms;o.D104=sbt;
      ahli.forEach(function(a,n){var b=117+n;o['D'+b]=tk(a[0]);o['H'+b]=tk(a[1]);o['J'+b]=tk(a[2]);o['K'+b]=alami(a[0])});o.J124=alami('Inspector');o.H165=tp}}
  if(D==='HPS'||D==='BOQ'){
    if(mode==='perencanaan'){o.D10=nama;o.D11=pagu;o.D12=r.lokasi;o.D13=th;
      if(D==='HPS'){var L=[.3,.15,.3,.015,.13].map(function(f){return f*pagu}),jm=0;L.forEach(function(v,n){jm+=v;o['H'+(18+n)]=o['I'+(18+n)]=v});o.I23=jm;o.I24=jm*.11;o.I25=jm*1.11;o.I26=hps;o.A27=sebut(R,hps)+' Rupiah'}
      else for(i=18;i<23;i++)o['I'+i]=''}
    else{o.E10=nama;o.E11=pagu;o.E12=r.lokasi;o.E13='TA '+th;var w=h.bulanMasa;o.G19=o.G20=o.G23=w;
      if(D==='BOQ')o.B20='Ahli K3 Konstruksi';
      else{var kl=function(a,b){return typeof a==='number'&&typeof b==='number'?a*b:'-'},pl=function(){for(var t=0,q=0;q<arguments.length;q++){if(typeof arguments[q]!=='number')return '-';t+=arguments[q]}return t};
        o.H19=h.teamLeader;o.I19=kl(w,h.teamLeader);o.H20=h.hse;o.I20=kl(w,h.hse);o.I21=pl(o.I19,o.I20);o.H23=h.inspector;o.I23=o.I24=kl(w,h.inspector);
        o.H29=h.habisPakai;o.I29=kl(1,h.habisPakai);o.H31=h.sepatu;o.I31=kl(3,h.sepatu);o.H32=h.rompi;o.I32=kl(3,h.rompi);o.H33=h.topi;o.I33=kl(3,h.topi);o.I34=pl(o.I29,o.I31,o.I32,o.I33);
        o.H36=h.lapAwal;o.I36=kl(h.eksLap||4,h.lapAwal);o.H37=h.lapBulanan;o.I37=kl(h.eksLap||4,h.lapBulanan);o.H38=h.lapAkhir;o.I38=kl(h.eksLap||4,h.lapAkhir);o.H39=h.softCopy;o.I39=kl(1,h.softCopy);o.I40=pl(o.I36,o.I37,o.I38,o.I39);
        o.I41=pl(o.I21,o.I24);o.I42=pl(o.I34,o.I40);o.I43=pl(o.I41,o.I42);o.I44=kl(o.I43,.11);o.I45=pl(o.I43,o.I44);o.I46=typeof o.I45==='number'?Math.floor(o.I45/1e4+1e-9)*1e4:'-';o.A47=typeof o.I46==='number'?sebut(R,o.I46)+' Rupiah':'-'}}}
  if(D==='MDP'){var no=function(k){return 'Nomor: 01.'+(r.mdp||'')+'-APBD/PL-'+k+'.BG/PPBJ/DPUTR-CK/'+th};o.A34=no(mode==='perencanaan'?'PRC':'PWS');o.A36='Tanggal : '+tglIndo(r.tanggal);o.A47=nama;o.A58='Tahun Anggaran: '+th;o.U500='Kode RUP: '+(r.rup||'');o.U501='Nama paket pekerjaan: '+nama;
    var s=mode==='perencanaan'?0:1;o['W'+(511+s)]='Pekerjaan ini dibiayai dari sumber pendanaan: DIPA/DPA Dinas Pekerjaan Umum dan Tata Ruang Kabupaten Paser Tahun Anggaran '+th;o['W'+(512+s)]='Pagu Anggaran : Rp'+rp(pagu);o['W'+(513+s)]=hps?'Harga Perkiraan Sendiri (HPS) : Rp'+rp(hps):'';
    o['U'+(506+s)]='Nama Pejabat Pengadaan : '+X.pejabat;o['AI'+(518+s)]=klas;o['Y'+(519+s)]='Subklasifikasi : '+sbu;o['U'+(525+s)]='Jangka waktu pelaksanaan pekerjaan : '+(r.masa||'')+' hari kalender';
    ahli.forEach(function(a,n){var b=528+s+n;o['X'+b]=tk(a[0]);o['AD'+b]=tk(a[1]);o['AP'+b]=alami(a[0])});if(s)o.AD531='-'}
  if(D==='MDP FISIK'||D==='MDP FISIK >200JT'){var B=D!=='MDP FISIK',tg=tglIndo(r.tanggal),dn=['Nomor: 01.'+(r.mdp||'')+'-APBD/PL-Fsk.BG/PPBJ/DPUTR-CK/'+th,'Tanggal: '+tg,nama,'Tahun Anggaran: '+th];
    (B?['A40','A42','E49','A56']:['A14','A16','E23','A30']).forEach(function(a,n){o[a]=dn[n]});
    if(B){o.S461='Kode RUP: '+(r.rup||'');o.S462='Nama paket pekerjaan: '+nama;o.U486='Pekerjaan ini dibiayai dari sumber pendanaan: DPA Perubahan Dinas Pekerjaan Umum dan Tata Ruang  Tahun Anggaran '+th;o.U487='Pagu Anggaran: Rp '+rp(pagu);o.U489='Rp '+rp(hps);o.V494='Klasifikasi : '+klas;o.V495='Subklasifikasi : '+sbu;o.S504='Jangka waktu pelaksanaan pekerjaan: '+(r.masa||'')+' hari kalender'}
    else{o.R416='Kode RUP : '+(r.rup||'');o.R417='Nama paket pekerjaan: '+nama;o.T441='Pekerjaan ini dibiayai dari sumber pendanaan: DIPA/DPA PERUBAHAN DINAS PEKERJAAN UMUM DAN TATA RUANG Kabupaten Paser Tahun Anggaran '+th+'.';o.T442='Pagu Anggaran: Rp '+rp(pagu);o.T443='Harga Perkiraan Sendiri (HPS): Rp '+rp(hps);o.U451='Klasifikasi : '+klas;o.U452='Subklasifikasi : '+sbu;o.R460='Jangka waktu pelaksanaan pekerjaan: '+(r.masa||'')+' hari kalender'}
    for(i=0;i<15;i++){var ui=(r.uraian||[])[i]||'';o[(B?'U':'V')+((B?464:419)+i)]=ui;if(i)brs[(B?464:419)+i]=ui?20:0}
    if(!B)o.R436='Nama Pejabat Pengadaan: '+X.pejabat;
    for(i=0;i<3;i++){var q=(h.alat||[])[i]||{},b=(B?508:464)+i;o[(B?'V':'U')+b]=tk(q.jenis);o[(B?'AE':'AD')+b]=tk(q.kapasitas);o['AM'+b]=tk(q.jumlah)}
    for(i=0;i<2;i++){var p=P[i]||{},c=(B?520:476)+i,al=tk(String(p.pendidikan||'').replace(/^Pengalaman\s+/i,''));o[(B?'V':'U')+c]=tk(p.jabatan);o[(B?'AL':'AD')+c]=tk(p.keahlian);o[(B?'AC':'AN')+c]=al}}
  return o}
/* lembar yang dicetak untuk label dokumen di aplikasi */
function namaLembar(mode,label,pagu){var d=String(label).toUpperCase();return mode==='fisik'&&d==='MDP'?(+pagu>200000000?'MDP FISIK >200JT':'MDP FISIK'):d}
var api={Mesin:Mesin,pasangFont:pasangFont,format:format,susun:susun,namaLembar:namaLembar};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LpseCetak=api;
})(this);
