// Mesin hitung struktur portal beton bertulang 1-3 lantai. Satuan: kN, m, MPa, mm (penampang).
const Eng=(()=>{
const ES=200000,G=24,N=20; // N = jumlah ruas titik tinjau balok
const AB=d=>Math.PI*d*d/4,sum=a=>a.reduce((x,y)=>x+y,0),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const lerp=(xs,ys,x)=>{if(x<=xs[0])return ys[0];for(let i=1;i<xs.length;i++)if(x<=xs[i])return ys[i-1]+(ys[i]-ys[i-1])*(x-xs[i-1])/(xs[i]-xs[i-1]);return ys[ys.length-1]};
const dn=(x,s)=>Math.floor(x/s+1e-9)*s,up=(x,s)=>Math.ceil(x/s-1e-9)*s;

// beban hidup: [SNI/ASCE lantai, atap] dan [pelat, portal, gempa] Jepang (Pasal 85), kategori risiko
const FUNGSI={
 kantor:{n:'Kantor',L:2.4,part:.72,rk:{sni:2,us:2},jp:[2.9,1.8,.8],big:0},
 rumah:{n:'Rumah tinggal / rumah dinas',L:1.92,part:0,rk:{sni:2,us:2},jp:[1.8,1.3,.6],big:0},
 sekolah:{n:'Sekolah (ruang kelas)',L:1.92,part:0,rk:{sni:4,us:3},jp:[2.3,2.1,1.1],big:0},
 klinik:{n:'Puskesmas / RS (ada bedah atau UGD)',L:2.87,part:0,rk:{sni:4,us:4},jp:[1.8,1.3,.6],big:0},
 toko:{n:'Toko / ruko',L:4.79,part:0,rk:{sni:2,us:2},jp:[2.9,2.4,1.3],big:0},
 rapat:{n:'Gedung pertemuan',L:4.79,part:0,rk:{sni:3,us:3},jp:[3.5,3.2,2.1],big:1}};
const SITUS={SB:'SB – Batuan',SC:'SC – Tanah keras',SD:'SD – Tanah sedang',SE:'SE – Tanah lunak'};
const SIS={B:{n:'SRPMB',R:3,Cd:2.5,om:3},M:{n:'SRPMM',R:5,Cd:4.5,om:3},K:{n:'SRPMK',R:8,Cd:5.5,om:3}};
const KODE={sni:{n:'SNI',l:'SNI 2847:2019, 1726:2019, 1727:2020'},us:{n:'Amerika',l:'ACI 318-19, ASCE 7-16'},jp:{n:'Jepang',l:'BSL dan standar RC AIJ'}};

// ---------- portal bidang: diafragma kaku, DOF u tiap lantai + (v, rotasi) tiap titik ----------
function Frame(sp,hs,EIb,EIc,EAc,pin){
 const nc=sp.length+1,nf=hs.length,nd=nf+2*nc*nf+(pin?nc:0);
 const V=(c,f)=>f<0?-1:nf+2*(c*nf+f),T=(c,f)=>f<0?(pin?nf+2*nc*nf+c:-1):V(c,f)+1;
 const K=Array.from({length:nd},()=>new Float64Array(nd));
 const ke=(EI,L)=>{const a=12*EI/L**3,b=6*EI/L**2,c=4*EI/L,d=2*EI/L;return[[a,b,-a,b],[b,c,-b,d],[-a,-b,a,-b],[b,d,-b,c]]};
 const add=(k,ix,sg)=>{for(let i=0;i<4;i++)if(ix[i]>=0)for(let j=0;j<4;j++)if(ix[j]>=0)K[ix[i]][ix[j]]+=k[i][j]*sg[i]*sg[j]};
 const bi=(b,f)=>[V(b,f),T(b,f),V(b+1,f),T(b+1,f)],ci=(c,f)=>[f-1,T(c,f-1),f,T(c,f)];
 const S1=[1,1,1,1],SC=[-1,1,-1,1];
 for(let f=0;f<nf;f++){for(let b=0;b<nc-1;b++)add(ke(EIb[f],sp[b]),bi(b,f),S1);
  for(let c=0;c<nc;c++){add(ke(EIc,hs[f]),ci(c,f),SC);const k=EAc/hs[f],i=V(c,f-1),j=V(c,f);K[j][j]+=k;if(i>=0){K[i][i]+=k;K[i][j]-=k;K[j][i]-=k}}}
 // LDL' sederhana (matriks simetris definit positif)
 for(let k=0;k<nd;k++)for(let i=k+1;i<nd;i++){const m=K[i][k]/K[k][k];if(!m){K[i][k]=0;continue}for(let j=k+1;j<nd;j++)K[i][j]-=m*K[k][j];K[i][k]=m}
 return{solve(w,H,face){ // w(b,f)->fungsi beban x (kN/m ke bawah) atau null; H[f] gaya lateral (+x)
  const F=new Float64Array(nd),fe={};
  for(let f=0;f<nf;f++){F[f]+=H?H[f]:0;for(let b=0;b<nc-1;b++){const q=w&&w(b,f);if(!q)continue;const L=sp[b],n=60,dx=L/n,r=[0,0,0,0];
   for(let i=0;i<n;i++){const a=(i+.5)*dx,c=L-a,P=q(a)*dx;r[0]+=P*c*c*(3*a+c)/L**3;r[1]+=P*a*c*c/L**2;r[2]+=P*a*a*(3*c+a)/L**3;r[3]-=P*a*a*c/L**2}
   fe[b+','+f]=r;bi(b,f).forEach((d,i)=>{if(d>=0)F[d]-=r[i]})}}
  for(let i=0;i<nd;i++)for(let j=0;j<i;j++)F[i]-=K[i][j]*F[j];
  for(let i=nd-1;i>=0;i--){for(let j=i+1;j<nd;j++)F[i]-=K[i][j]*F[j];F[i]/=K[i][i]}
  const g=i=>i<0?0:F[i],B=[],C=[];
  for(let f=0;f<nf;f++){B[f]=[];C[f]=[];
   for(let b=0;b<nc-1;b++){const L=sp[b],k=ke(EIb[f],L),d=bi(b,f).map(g),r=fe[b+','+f]||[0,0,0,0],q=w&&w(b,f);
    const e=[0,1].map(i=>sum(k[i].map((x,j)=>x*d[j]))+r[i]),M=[],V=[];
    for(let s=0;s<=N;s++){const x=face/2+(L-face)*s/N;let A=0,Bm=0;if(q){const n=30,dx=x/n;for(let i=0;i<n;i++){const t=(i+.5)*dx,P=q(t)*dx;A+=P;Bm+=P*(x-t)}}
     M.push(-e[1]+e[0]*x-Bm);V.push(e[0]-A)}
    B[f].push({M,V})}
   for(let c=0;c<nc;c++){const k=ke(EIc,hs[f]),d=ci(c,f).map((i,z)=>g(i)*SC[z]),e=k.map(r=>sum(r.map((x,j)=>x*d[j])));
    C[f].push({a:e[1],b:e[3],V:e[0],P:EAc/hs[f]*(g(V(c,f-1))-g(V(c,f)))})}}
  return{B,C,u:Array.from(F.slice(0,nf))}}}}

// ---------- penampang ----------
const beta1=fc=>clamp(.85-.05*(fc-28)/7,.65,.85);
const phiE=(e,ey,lim)=>clamp(.65+.25*(e-ey)/(lim-ey),.65,.9);
function layers(h,k,d1,A){const r=[];for(let i=0;i<=k;i++)r.push([d1+(h-2*d1)*i/k,(i==0||i==k?k+1:2)*A]);return r}
function pmACI(b,h,ly,fc,fy,lim){const Ast=sum(ly.map(l=>l[1])),Po=.85*fc*(b*h-Ast)+fy*Ast,cap=.8*.65*Po/1e3,ey=fy/ES,D=ly[ly.length-1][0],r=[],b1=beta1(fc);
 for(let i=0;i<=90;i++){const c=h*Math.pow(10,.7-i*2.1/90),a=Math.min(b1*c,h);let P=.85*fc*a*b,M=P*(h/2-a/2);
  for(const[d,A]of ly){const fs=clamp(.003*(c-d)/c*ES,-fy,fy)-(d<a?.85*fc:0);P+=fs*A;M+=fs*A*(h/2-d)}
  const ph=phiE(.003*(D-c)/c,ey,lim);r.push({P:P/1e3,M:M/1e6,p:ph*P/1e3,m:ph*M/1e6})}
 r.push({P:-Ast*fy/1e3,M:0,p:-.9*Ast*fy/1e3,m:0});return{r,cap,Po:Po/1e3}}
function pmJP(b,h,ly,fc,ft,n){const r=[],As=sum(ly.map(l=>l[1]));
 for(let i=0;i<=90;i++){const x=h*Math.pow(10,2-i*3.3/90),D=ly[ly.length-1][0];let k=Math.min(fc/x,ft/(n*Math.max(x-ly[0][0],1e-9)));if(D>x)k=Math.min(k,ft/(n*(D-x)));
  const z=Math.min(x,h);let P=b*k*(x*z-z*z/2),M=b*k*((x*z-z*z/2)*h/2-(x*z*z/2-z**3/3));
  for(const[d,A]of ly){const f=n*k*(x-d);P+=f*A;M+=f*A*(h/2-d)}r.push({p:P/1e3,m:M/1e6})}
 r.push({p:-As*ft/1e3,m:0});return{r,cap:r[0].p}}
function capM(c,P,nom){const X=nom?'P':'p',Y=nom?'M':'m';if(!nom&&P>c.cap)return 0;let m=0;for(let i=1;i<c.r.length;i++){const a=c.r[i-1],b=c.r[i];if((a[X]-P)*(b[X]-P)<=0&&a[X]!=b[X])m=Math.max(m,a[Y]+(b[Y]-a[Y])*(P-a[X])/(b[X]-a[X]))}return m}

// ---------- perhitungan utama ----------
function run(I,code){
 const jp=code=='jp',us=code=='us',F=FUNGSI[I.fungsi],bx=I.bx,by=I.by,n=I.n,hs=Array.from({length:n},(_,i)=>i?I.h2:I.h1),H=sum(hs);
 const Lx=sum(bx),Ly=sum(by),A=Lx*Ly,ring=I.atap=='ringan',{fc}=I,cov=40;
 // besi tiap penampang: [diameter, fy, tulisan]; c kolom, x/y balok, r balok atap, p pelat, f telapak
 const pk=(o,d,f)=>Object.fromEntries('cxyr'.split('').map(k=>[k,o&&o[k]||[k=='c'?d[0]:d[1],f,'D'+(k=='c'?d[0]:d[1])]])),BU=pk(I.bar,[I.dc,I.db],I.fy),BG=pk(I.sg,[I.ds,I.ds],I.fys),BP=I.pl||[10,I.fys,'D10'],BF=I.tl||[13,I.fy,'D13'];
 const[dc,fy]=BU.c,[dsc,fys]=BG.c;
 const Ec=jp?3.35e4*(23/24)**2*Math.cbrt(fc/60):4700*Math.sqrt(fc);
 const bm=(d,f)=>f==n-1?{b:I.rb,h:I.rh}:d=='x'?{b:I.xb,h:I.xh}:{b:I.yb,h:I.yh};
 const kb=f=>jp?(f==n-1&&ring?1:1.5):.35,kc=jp?1:.7;
 const Ib=(d,f)=>{const s=bm(d,f);return s.b*s.h**3/12*kb(f)*Ec/1e9}; // N.mm2 -> kN.m2
 const cx=I.cx,cy=I.cy,Ac=cx*cy;
 const EIcx=cy*cx**3/12*kc*Ec/1e9,EIcy=cx*cy**3/12*kc*Ec/1e9,EAc=Ac*Ec/1e3;
 // beban gravitasi
 const qs=G*I.t/1000,qD=f=>f==n-1&&ring?I.qr:qs+I.sdl;
 const LL=jp?F.jp[1]:F.L+F.part,LLp=jp?F.jp[0]:F.L+F.part,LLe=jp?F.jp[2]:F.part?.48:0;
 const Lr=jp?(ring?0:1.3):.96,Lrp=jp?(ring?0:1.8):.96,Lre=jp?(ring?0:.6):0;
 const wall=(f,edge,hb)=>f<n-1&&(I.dinding=='semua'||(I.dinding=='keliling'&&edge))?I.qw*(hs[f+1]-hb/1000):0;
 const self=(d,f)=>{const s=bm(d,f);return G*s.b*(s.h-(f==n-1&&ring?0:I.t))/1e6};
 const tri=(s,L)=>x=>sum(s.map(z=>Math.min(x,L-x,z/2)));
 // berat seismik
 const W=[],nx=bx.length+1,ny=by.length+1;
 for(let f=0;f<n;f++){let w=A*(qD(f)+(f==n-1?Lre:LLe));
  for(const[d,len,m]of[['x',Lx,ny],['y',Ly,nx]])for(let j=0;j<m;j++)w+=len*(self(d,f)+wall(f,j==0||j==m-1,bm(d,f).h));
  w+=nx*ny*G*Ac/1e6*(hs[f]+(f<n-1?hs[f+1]:0))/2;W.push(w)}
 const Wt=sum(W),z=hs.map((_,i)=>sum(hs.slice(0,i+1)));
 // gempa
 const E={};let Fx,drLim,Cd=1,Ie=1,om=3,rho=1,sys=null,kds='-',SDS=0;
 if(jp){const Tc={SB:.4,SC:.6,SD:.6,SE:.8}[I.situs],T=.02*H,r=T/Tc,Rt=r<1?1:r<2?1-.2*(r-1)**2:1.6/r;
  const Q=W.map((_,i)=>{const al=sum(W.slice(i))/Wt,Ai=1+(1/Math.sqrt(al)-al)*2*T/(1+3*T);return{al,Ai,C:I.Z*Rt*Ai*.2,Q:I.Z*Rt*Ai*.2*sum(W.slice(i))}});
  Fx=Q.map((q,i)=>q.Q-(Q[i+1]?Q[i+1].Q:0));Object.assign(E,{T,Tc,Rt,Q,V:Q[0].Q,C:Q[0].C});drLim=1/200}
 else{const S=[.25,.5,.75,1,1.25,1.5],S2=[.1,.2,.3,.4,.5,.6];
  const fa={SB:[.9,.9,.9,.9,.9,.9],SC:[1.3,1.3,1.2,1.2,1.2,1.2],SD:[1.6,1.4,1.2,1.1,1,1],SE:us?[2.4,1.7,1.3,1.2,1.2,1.2]:[2.4,1.7,1.3,1.1,.9,.8]}[I.situs];
  const fv={SB:[.8,.8,.8,.8,.8,.8],SC:[1.5,1.5,1.5,1.5,1.5,1.4],SD:[2.4,2.2,2,1.9,1.8,1.7],SE:[4.2,3.3,2.8,2.4,2.2,2]}[I.situs];
  const Fa=lerp(S,fa,I.Ss),Fv=lerp(S2,fv,I.S1),SD1=2/3*Fv*I.S1,rk=F.rk[code];SDS=2/3*Fa*I.Ss;Ie={2:1,3:1.25,4:1.5}[rk];
  const k1=SDS<.167?0:SDS<.33?(rk==4?2:1):SDS<.5?(rk==4?3:2):3,k2=SD1<.067?0:SD1<.133?(rk==4?2:1):SD1<.2?(rk==4?3:2):3;
  let kd=Math.max(k1,k2);if(I.S1>=.75)kd=rk==4?5:4;kds='ABCDEF'[kd];
  sys=I.sistem=='auto'?(kd>=3?'K':'M'):I.sistem;const s=SIS[sys];Cd=s.Cd;om=s.om;rho=kd>=3?1.3:1;
  const T=.0466*H**.9,Ts=SD1/SDS;let Cs=Math.min(SDS/(s.R/Ie),SD1/(T*s.R/Ie)),Cmin=Math.max(.044*SDS*Ie,.01,I.S1>=.6?.5*I.S1/(s.R/Ie):0);Cs=Math.max(Cs,Cmin);
  const k=T<=.5?1:1+(T-.5)/2,wh=W.map((w,i)=>w*z[i]**k),V=Cs*Wt;Fx=wh.map(x=>V*x/sum(wh));
  drLim={2:.02,3:.015,4:.01}[rk]/(sys=='K'&&kd>=3?rho:1);
  Object.assign(E,{Fa,Fv,SDS,SD1,rk,Ie,kds,kd,sys,R:s.R,T,Ts,C:Cs,V,k})}
 // angin: tekanan neto dinding kPa, nilai pada tinggi atap
 const pw=jp?(()=>{const Er=1.7*(Math.max(H,5)/450)**.2;return .6*Er*Er*2.5*I.Vo*I.Vo/1000*1.2})():Math.max(.77,.613*2.01*(Math.max(H,4.6)/274)**(2/9.5)*.85*I.Vw**2/1000*.85*1.3);
 const th=hs.map((h,f)=>h/2+(f<n-1?hs[f+1]/2:0)),Wx=th.map(t=>pw*Ly*t),Wy=th.map(t=>pw*Lx*t);
 // portal
 const mk=(sp,d,EIc)=>Frame(sp,hs,hs.map((_,f)=>Ib(d,f)),EIc,EAc,I.pondasi=='sendi'||I.fond=='batu');
 const FX=mk(bx,'x',EIcx),FY=mk(by,'y',EIcy),Vb=sum(Fx);
 const u1x=FX.solve(null,Fx,cx/1000).u,u1y=FY.solve(null,Fx,cy/1000).u,kx=Vb/u1x[n-1],ky=Vb/u1y[n-1];
 const pos=s=>{const p=[0];s.forEach(v=>p.push(p[p.length-1]+v));const m=sum(p)/p.length;return{p:p.map(v=>v-m),e:Math.abs(s.reduce((a,v)=>a+v,0)/2-m)}};
 const py=pos(by),px=pos(bx),J=kx*sum(py.p.map(v=>v*v))+ky*sum(px.p.map(v=>v*v)),ac=jp?0:.05;
 const shX=py.p.map(y=>1/ny+(py.e+ac*Ly)*Math.abs(y)*kx/J),shY=px.p.map(x=>1/nx+(px.e+ac*Lx)*Math.abs(x)*ky/J);
 const fr=(fm,d,sp,tr,share,m,Wd,face)=>share.map((sh,j)=>{const s=[tr[j-1],tr[j]].filter(v=>v),edge=j==0||j==m-1;
  const D=fm.solve((b,f)=>{const t=tri(s,sp[b]),q=qD(f),c=self(d,f)+wall(f,edge,bm(d,f).h);return x=>c+q*t(x)},null,face);
  const live=p=>fm.solve((b,f)=>f<n-1&&(b+f)%2==p?(t=>x=>LL*t(x))(tri(s,sp[b])):null,null,face);
  return{D,L1:live(0),L2:live(1),R:fm.solve((b,f)=>f==n-1?(t=>x=>Lr*t(x))(tri(s,sp[b])):null,null,face),E:fm.solve(null,Fx.map(v=>v*sh),face),W:fm.solve(null,Wd.map(v=>v/m),face)}});
 const RX=fr(FX,'x',bx,by,shX,ny,Wx,cx/1000),RY=fr(FY,'y',by,bx,shY,nx,Wy,cy/1000);
 // simpangan antar lantai
 const dr=(R,w)=>{const u=R.reduce((a,r)=>r[w].u[n-1]>a[n-1]?r[w].u:a,R[0][w].u);return u.map((v,i)=>v-(i?u[i-1]:0))};
 const dx=dr(RX,'E'),dy=dr(RY,'E'),drift=hs.map((h,f)=>{const m=Math.max(dx[f],dy[f])*(jp?1:Cd/Ie);return{f,mm:m*1000,r:m/h,lim:drLim,dcr:m/h/drLim,dir:dx[f]>=dy[f]?'X':'Y'}});
 // kombinasi: [D, Lpola, Lr, ex, ey, wx, wy, jenis]
 const CB=[],pat=[[1,1],[1,0],[0,1]],add=(D,l,r,e=[0,0],w=[0,0],t='g',p=pat)=>p.forEach(q=>CB.push({D,a:q[0]*l,b:q[1]*l,R:r,ex:e[0],ey:e[1],wx:w[0],wy:w[1],t}));
 const one=[[1,1]],dir1=[[1,0],[-1,0],[0,1],[0,-1]],g=F.big||LL>4.79?1:.5;
 const dirE=!jp&&E.kd>=2?[].concat(...[1,-1].map(a=>[].concat(...[.3,-.3].map(b=>[[a,b],[b,a]])))):dir1;
 if(jp){add(1,1,1,[0,0],[0,0],'L');dir1.forEach(e=>add(1,1,1,e,[0,0],'E',one));dir1.forEach(w=>add(1,1,1,[0,0],w,'W',one))}
 else{add(1.4,0,0,undefined,undefined,'g',one);add(1.2,1.6,.5);add(1.2,g,1.6);
  dir1.forEach(w=>{add(1.2,g,.5,[0,0],w,'W',one);add(.9,0,0,[0,0],w,'W',one)});
  dirE.forEach(e=>{const q=e.map(v=>v*rho);add(1.2+.2*SDS,g,0,q,[0,0],'E',one);add(.9-.2*SDS,0,0,q,[0,0],'E',one)})}
 const mix=(r,c,x,get,ke=1)=>c.D*get(r.D)+c.a*get(r.L1)+c.b*get(r.L2)+c.R*get(r.R)+ke*((x?c.ex:c.ey)*get(r.E)+(x?c.wx:c.wy)*get(r.W));
 // tegangan izin Jepang
 const JA=(fy,fys)=>{const ja={fcL:fc/3,fcS:2*fc/3,ftL:Math.min(fy/1.5,215),ftS:fy,fsL:Math.min(fc/30,.49+fc/100),wL:Math.min(fys/1.5,195),wS:Math.min(fys,390)};ja.fsS=1.5*ja.fsL;return ja},ja=JA(fy,fys),jf=JA(BF[1],BP[1]),LM=f=>us?f/ES+.003:.005;const nE=fc<=27?15:13;
 const lim=LM(fy),b1=beta1(fc),mut=[];
 // ---- balok ----
 const beams=[];let Mnb={x:0,y:0};
 for(const[d,R,sp,face]of[['x',RX,bx,cx],['y',RY,by,cy]])for(let f=0;f<n;f++){
  const{b,h}=bm(d,f),sk=f==n-1?'r':d,[db,fy]=BU[sk],[ds,fys]=BG[sk],ja=JA(fy,fys),lim=LM(fy),Ab=AB(db),Av=2*AB(ds),fit=Math.max(2,Math.floor((b-2*(cov+ds)+Math.max(25,db))/(db+Math.max(25,db)))),dd=k=>h-cov-ds-db/2-(k>fit?(db+25)/2:0),d0=dd(1);
  const nf=n-1==f,x=d=='x',v={nt:0,pt:0,pm:0,nm:0,Vs:0,Vm:0,V2:0,V2m:0,Vg:0},L={nt:0,pt:0,pm:0,nm:0,V:0},Qe={L:0,E:0};
  const ln0=Math.min(...sp)-face/1000;let wg=0;
  R.forEach(r=>sp.forEach((s,i)=>{const ln=s-face/1000,i2=Math.min(N/2,Math.round(2*h/1000/ln*N)),id=Math.min(N/2,Math.floor(d0/1000/ln*N));
   for(const c of CB){const t=jp&&c.t=='L'?L:v,M=Array.from({length:N+1},(_,k)=>mix(r,c,x,q=>q.B[f][i].M[k])),Q=(k,ke)=>Math.max(Math.abs(mix(r,c,x,q=>q.B[f][i].V[k],ke)),Math.abs(mix(r,c,x,q=>q.B[f][i].V[N-k],ke)));
    t.nt=Math.max(t.nt,-M[0],-M[N]);t.pt=Math.max(t.pt,M[0],M[N]);for(let k=1;k<N;k++)t.pm=Math.max(t.pm,M[k]);for(let k=5;k<=15;k++)t.nm=Math.max(t.nm,-M[k]);
    if(jp){if(c.t=='L')L.V=Math.max(L.V,Q(0));else if(c.t=='E')v.Vs=Math.max(v.Vs,Q(0,1.5))}
    else{v.Vs=Math.max(v.Vs,Q(c.t=='E'?0:id));v.Vm=Math.max(v.Vm,Q(i2));if(c.t=='E'){v.V2=Math.max(v.V2,Q(0,2));v.V2m=Math.max(v.V2m,Q(i2,2))}}
   }
   const gs=(k,a,l)=>a*r.D.B[f][i].V[k]+l*(r.L1.B[f][i].V[k]+r.L2.B[f][i].V[k]),Vg=(gs(0,jp?1:1.2+.2*SDS,jp?1:g)-gs(N,jp?1:1.2+.2*SDS,jp?1:g))/2;
   if(Vg>v.Vg){v.Vg=Vg;v.ln=ln}}));
  const o={id:(nf?'RB':'B')+(x?'X':'Y')+(nf?'':'-'+(f+2)),d,f,b,h,loc:[],err:b-2*(cov+ds)-2*db<25?['lebar balok tidak muat 2 batang']:[],u:BU[sk][2],g:BG[sk][2],db,ds};
  const reqA=(M,dv)=>{const q=1-2*M*1e6/(.9*b*dv*dv)/(.85*fc);return q<0?Infinity:.85*fc/fy*(1-Math.sqrt(q))*b*dv};
  const cap=(k,k2,sh)=>{const dv=dd(k),As=k*Ab;if(!jp){const a=As*fy/(.85*fc*b),c=a/b1,e=.003*(dv-c)/c;return phiE(e,fy/ES,lim)*As*fy*(dv-a/2)/1e6*(e<(us?lim:.004)-1e-6?.5:1)}
   const As2=k2*Ab,d2=h-d0,n1=nE,fcA=sh?ja.fcS:ja.fcL,ft=sh?ja.ftS:ja.ftL,B=n1*(As+As2),C=n1*(As*dv+As2*d2),xn=(-B+Math.sqrt(B*B+2*b*C))/b,In=b*xn**3/3+n1*As*(dv-xn)**2+n1*As2*(xn-d2)**2;return Math.min(fcA*In/xn,ft*In/(n1*(dv-xn)))/1e6};
  const mn=(k,a=1)=>{const As=k*Ab,t=As*fy*a/(.85*fc*b);return As*fy*a*(dd(k)-t/2)/1e6};
  const Amin=k=>jp?.004*b*dd(k):Math.max(.25*Math.sqrt(fc)/fy,1.4/fy)*b*dd(k);
  const pick=(nm,key,extra,ins)=>{const Mu=v[key],Ml=L[key];let k=2;const dc=q=>Math.max(Mu/cap(q,2,1),jp?Ml/cap(q,2,0):0);
   const okA=q=>{const Aq=q*Ab;if(jp){const at=Math.max(Mu/(ja.ftS*.875*dd(q)),Ml/(ja.ftL*.875*dd(q)))*1e6;return Aq>=Math.min(Amin(q),4/3*at)-1}const r=reqA(Mu,dd(q));return Aq>=Math.min(Amin(q),4/3*r)-1};
   while(k<2*fit&&(dc(k)>1||!okA(k)||k<extra))k++;const need=k,use=ins||k,r=Math.max(dc(use),okA(use)?0:1.01,use<extra?1.02:0);
   o.loc.push({nm,Mu:Math.max(Mu,jp?Ml:0),Ml,need,use,cap:cap(use,2,1),r,A:use*Ab});if(use>2*fit)o.err.push('tulangan tidak muat');return use};
  const C=Object.fromEntries(['nt','nb','nm','sb','sb2'].map(k=>[k,I.cek[k+sk]||I.cek[k]])),q1=sys=='K'?2:3,q2=sys=='K'?4:5,nt=pick('Tumpuan atas','nt',2,C.nt);
  const nb=pick('Tumpuan bawah','pt',jp?2:Math.max(2,Math.ceil(nt/q1)),C.nb),nmb=pick('Lapangan bawah','pm',2,C.nm),nma=pick('Lapangan atas','nm',jp?2:Math.max(2,Math.ceil(nt/q2)),0);
  // geser
  const ln=v.ln;let Vs,Vm,sT,sL,rV,note;
  if(!jp){const al=sys=='K'?1.25:1,Ve=(mn(nt,al)+mn(nb,al))/ln,cp=v.Vg+Ve,cm=cp-2*v.Vg/ln*Math.min(2*h/1000,ln/2);
   if(sys=='K'){Vs=Math.max(v.Vs,cp);Vm=Math.max(v.Vm,cm)}else if(sys=='M'){Vs=Math.max(v.Vs,Math.min(cp,v.V2));Vm=Math.max(v.Vm,Math.min(cm,v.V2m))}else{Vs=v.Vs;Vm=v.Vm}
   const Vc=.17*Math.sqrt(fc)*b*d0/1e3,mx=.66*Math.sqrt(fc)*b*d0/1e3,sp1=(V,z0,hinge)=>{const Vn=Math.max(0,V/.75-z0);let s=Math.min(Vn>mx/2?d0/4:d0/2,Vn>mx/2?300:600,Av*fys/(Math.max(.062*Math.sqrt(fc),.35)*b));if(Vn)s=Math.min(s,Av*fys*d0/1e3/Vn);if(hinge&&sys!='B')s=Math.min(s,sys=='K'?Math.min(d0/4,6*db,150):Math.min(d0/4,8*db,24*ds,300));return s};
   const z0=sys=='K'&&Ve>=Vs/2?0:Vc;sT=sp1(Vs,z0,1);sL=sp1(Vm,Vc,0);const uT=C.sb||dn(sT,10),uL=C.sb2||dn(sL,10),q=(V,z0,s)=>V/(.75*(z0+Math.min(mx,Av*fys*d0/1e3/s)));
   rV=Math.max(q(Vs,z0,uT),q(Vm,Vc,uL),Math.max(Vs/.75-z0,Vm/.75-Vc)>mx?1.05:0,uT>sT+5?1.02:0,uL>sL+5?1.02:0);o.cut=[uT,uL];if(uT<50||uL<50)o.err.push('sengkang terlalu rapat')}
  else{const My=k=>.9*k*Ab*fy*dd(k)/1e6,j=.875*d0;Vs=Math.min(v.Vs||Infinity,v.Vg+(My(nt)+My(nb))/ln);if(!isFinite(Vs))Vs=0;Vm=L.V;const Qa=(s,sh)=>{const p=clamp(Av/(b*s),0,sh?.012:.006);return b*j*((sh?ja.fsS:ja.fsL)+.5*(sh?ja.wS:ja.wL)*Math.max(0,p-.002))/1e3};
   let s=dn(Math.min(h/2,250,Av/(b*.002)),10);while(s>50&&(Qa(s,1)<Vs||Qa(s,0)<Vm))s-=10;sT=sL=s;const u=C.sb||s;rV=Math.max(Vs/Qa(u,1),Vm/Qa(u,0),u>Math.min(h/2,250,Av/(b*.002))+5?1.02:0);o.cut=[u,C.sb2||u]}
  o.V=Math.max(Vs,Vm);o.need=[dn(sT,10),dn(sL,10)];o.rV=rV;o.rM=Math.max(...o.loc.map(l=>l.r));o.r=o.err.length?Math.max(1.05,o.rM,rV):Math.max(o.rM,rV);
  const sm=Math.max(...sp),hm=jp?sm*100:sm*1000/18.5*(.4+fy/700);o.hm=hm;o.defl=h>=hm-1;if(!o.defl)mut.push(`Balok ${o.id}: tinggi ${h} mm kurang dari ${Math.ceil(hm)} mm, lendutan perlu dihitung`);
  if(f<n-1||n==1)Mnb[d]=Math.max(Mnb[d],mn(nt)+mn(nb));o.d0=d0;o.lmin=Math.min(...sp)*1000-face;o.mpr=sys=='K'?mn(nt,1.25)+mn(nb,1.25):0;beams.push(o)}
 // ---- kolom ----
 const cols=[],all=[];const Pself=f=>G*Ac/1e6*sum(hs.slice(f));
 // pengaruh P-delta tiap tingkat
 const pd=hs.map((h,f)=>{const Pu=(jp?1:1.2)*(sum(W.slice(f)))+(f<n-1?A*LL*(n-1-f)*(jp?1:g):0),V=sum(Fx.slice(f)),q=d=>Pu*d/(V*h),a=Math.max(q(dx[f]),q(dy[f]));return{Q:a,m:jp?1:a<.8?1/(1-a):9}});
 for(let f=0;f<n;f++)for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const rx=RX[j],ry=RY[i],lst=[];
  for(const c of CB){const P=mix(rx,c,1,q=>q.C[f][i].P)+mix(ry,c,0,q=>q.C[f][j].P)+c.D*Pself(f);
   const gM=(r,x,k,e)=>{const z={...c};if(e){z.D=z.a=z.b=z.R=0;return mix(r,z,x,q=>q.C[f][x?i:j][k])*pd[f].m}z.ex=z.ey=z.wx=z.wy=0;return mix(r,z,x,q=>q.C[f][x?i:j][k])};
   const m=(r,x,k)=>gM(r,x,k,0)+gM(r,x,k,1);
   lst.push({t:c.t,P,xa:m(rx,1,'a'),xb:m(rx,1,'b'),ya:m(ry,0,'a'),yb:m(ry,0,'b'),Vx:Math.abs(mix(rx,c,1,q=>q.C[f][i].V)),Vy:Math.abs(mix(ry,c,0,q=>q.C[f][j].V)),
    Ex:Math.abs(mix(rx,c,1,q=>q.C[f][i].V,jp?1.5:om)),Ey:Math.abs(mix(ry,c,0,q=>q.C[f][j].V,jp?1.5:om)),s:pos3(i,nx)+pos3(j,ny)})}
  all.push({f,i,j,lst,s:pos3(i,nx)+pos3(j,ny)})}
 const d1=cov+dsc+dc/2,Ak=AB(dc),lu=f=>hs[f]-Math.min(I.xh,I.yh)/1000;
 const dns=(c,P,a,b,h,bw)=>{if(jp||P<=0)return 1;const big=Math.max(Math.abs(a),Math.abs(b)),r=big?(Math.abs(a)>Math.abs(b)?b/a:a/b):0,l=lu(c.f);if(l*1000/(.3*h)<=Math.min(40,34+12*r))return 1;
  const Pc=Math.PI**2*.4*Ec*bw*h**3/12/1.6/(l*1000)**2/1e3;return P>=.75*Pc?9:Math.max(1,(.6-.4*r)/(1-P/(.75*Pc)))};
 const mkC=k=>{const A1=layers(cx,k,d1,Ak),A2=layers(cy,k,d1,Ak);return jp?{xL:pmJP(cy,cx,A1,ja.fcL,ja.ftL,nE),yL:pmJP(cx,cy,A2,ja.fcL,ja.ftL,nE),xS:pmJP(cy,cx,A1,ja.fcS,ja.ftS,nE),yS:pmJP(cx,cy,A2,ja.fcS,ja.ftS,nE)}:{x:pmACI(cy,cx,A1,fc,fy,lim),y:pmACI(cx,cy,A2,fc,fy,lim),px:sys=='K'?pmACI(cy,cx,A1,fc,1.25*fy,lim):0,py:sys=='K'?pmACI(cx,cy,A2,fc,1.25*fy,lim):0}};
 const chk=(c,K)=>{let w={r:0};for(const q of c.lst){let r;const P=q.P;let mx=Math.max(Math.abs(q.xa),Math.abs(q.xb)),my=Math.max(Math.abs(q.ya),Math.abs(q.yb));
   if(jp){const s=q.t=='L'?'L':'S',X=K['x'+s],Y=K['y'+s],f=(m,C)=>P>C.cap?P/C.cap:P<C.r[C.r.length-1].p?9:m/Math.max(capM(C,P),1e-6);r=Math.max(f(mx,X),f(my,Y))}
   else{const ex=P>0?P*(.015+.03*cx/1000):0,ey=P>0?P*(.015+.03*cy/1000):0;mx*=dns(c,P,q.xa,q.xb,cx,cy);my*=dns(c,P,q.ya,q.yb,cy,cx);
    if(P>K.x.cap)r=P/K.x.cap;else if(P<K.x.r[K.x.r.length-1].p)r=9;else{const a=capM(K.x,P),b=capM(K.y,P),z=(m,n)=>((m/a)**1.15+(n/b)**1.15)**(1/1.15);r=Math.max(z(Math.max(mx,ex),my),z(mx,Math.max(my,ey)))}}
   if(r>w.r)w={r,P,mx,my,t:q.t}}return w};
 const rmin=jp?.008:.01,ks=[1,2,3,4,5,6].filter(k=>((Math.max(cx,cy)>=0))&&(Math.min(cx,cy)-2*d1)/k>=dc+Math.max(40,1.5*dc));if(!ks.length)ks.push(1);
 let kU,K;const wor=k=>{K=mkC(k);return all.map(c=>chk(c,K))};let res,kN=0;
 for(const k of ks){if(4*k*Ak/Ac<rmin)continue;if(4*k*Ak/Ac>.06)break;kN=k;res=wor(k);if(Math.max(...res.map(r=>r.r))<=1)break}
 const cErr=[];if(!kN){kN=ks[ks.length-1];cErr.push('tulangan minimum '+rmin*100+'% tidak muat, perbesar diameter')}
 kU=I.cek.nk?I.cek.nk/4:kN;res=wor(kU);const rhoC=4*kU*Ak/Ac;if(rhoC<rmin-1e-4)cErr.push('rasio tulangan kurang dari '+rmin*100+'%');
 const mprB=d=>Math.max(...beams.filter(b=>b.d==d).map(b=>b.mpr));
 let sEnd,sMid,legs=sys=='K'?Math.min(kU+1,4):2;const AvC=legs*AB(dsc),mn2=Math.min(cx,cy);
 const geom=jp?[Math.min(100,AvC/(Math.max(cx,cy)*.002)),Math.min(150,AvC/(Math.max(cx,cy)*.002))]:sys=='K'?(()=>{const hx=(Math.max(cx,cy)-2*d1)/kU,so=clamp(100+(350-hx)/3,100,150),bc=Math.max(cx,cy)-2*cov,Ach=(cx-2*cov)*(cy-2*cov),q=Math.max(.3*(Ac/Ach-1),.09)*fc/fys;return[Math.min(mn2/4,6*dc,so,AvC/(q*bc)),Math.min(6*dc,150)]})():sys=='M'?[Math.min(8*dc,24*dsc,mn2/2,us?200:300),Math.min(16*dc,48*dsc,mn2)]:[Math.min(16*dc,48*dsc,mn2),Math.min(16*dc,48*dsc,mn2)];
 const shC=c=>{let V=0,worst={q:0};for(const q of c.lst)for(const[x,b,h]of[[1,cy,cx],[0,cx,cy]]){const d=h-d1,P=Math.max(0,q.P);let Vu=x?q.Vx:q.Vy,Vc,mx=.66*Math.sqrt(fc)*b*d/1e3,ph=.75;
   if(jp){if(q.t=='L'){Vc=b*.875*d*ja.fsL/1e3;const r=Vu/Vc;if(r>worst.q)worst={q:r,V:Vu,Vs:r>1?1e9:0,d,b};continue}if(q.t=='E')Vu=x?q.Ex:q.Ey;Vc=b*.875*d*ja.fsS/1e3;ph=1;mx=b*.875*d*.5*ja.wS*.010/1e3}
   else{if(q.t=='E'&&sys=='M')Vu=Math.max(Vu,Math.min(2*capM(x?K.x:K.y,P,1)/lu(c.f),x?q.Ex:q.Ey));
    if(q.t=='E'&&sys=='K'){const mc=capM(x?K.px:K.py,P,1),B=mprB(x?'x':'y'),e=(a)=>Math.min(mc,a*B);Vu=Math.max(Vu,(e(c.f==n-1?1:.5)+(c.f==0?mc:e(.5)))/lu(c.f))}
    Vc=us?(.17*Math.sqrt(fc)+Math.min(P*1e3/6/Ac,.05*fc))*b*d/1e3:.17*(1+P*1e3/14/Ac)*Math.sqrt(fc)*b*d/1e3;if(sys=='K'&&q.t=='E'&&P<Ac*fc/20/1e3)Vc=0}
   const Vs=Math.max(0,Vu/ph-Vc),r=Vu/(ph*(Vc+mx));if(Vs>(worst.Vs||0)||(!worst.Vs&&r>worst.q))worst={q:r,V:Vu,Vs,Vc,ph,mx,d,b};V=Math.max(V,Vu)}worst.V=V;return worst};
 const sh=all.map(shC),sReq=w=>!w.Vs?1e9:jp?(w.Vs>1e8?0:(()=>{const p=.002+w.Vs*1e3/(w.b*.875*w.d*.5*ja.wS);return p>.012?0:AvC/(w.b*p)})()):w.Vs>w.mx?0:AvC*fys*w.d/1e3/w.Vs;
 const sS=Math.min(...sh.map(sReq));sEnd=dn(Math.min(geom[0],sS),10);sMid=dn(Math.min(geom[1],sS),10);const uE=I.cek.sk||sEnd,uM=I.cek.sk2||sMid;
 if(sS<50)cErr.push('geser terlalu besar, perbesar kolom');
 const rsh=Math.max(uE>sEnd+5?uE/Math.max(sEnd,1):0,uM>sMid+5?uM/Math.max(sMid,1):0);
 const mc15=Math.min(...[cx,cy])/(lu(0)*1000);if(jp&&mc15<1/15)cErr.push('lebar kolom kurang dari 1/15 tinggi bersih');
 for(let f=0;f<n;f++)for(const s of['TT','TS','SS']){const ix=all.map((c,i)=>i).filter(i=>all[i].f==f&&nm3(all[i].s)==s);if(!ix.length)continue;const w=ix.reduce((a,i)=>res[i].r>res[a].r?i:a,ix[0]);
  cols.push({f,s:{TT:'Sudut',TS:'Tepi',SS:'Tengah'}[s],...res[w],V:Math.max(...ix.map(i=>sh[i].V)),Pm:Math.max(...ix.flatMap(i=>all[i].lst.map(q=>q.P)))})}
 const col={u:BU.c[2],g:BG.c[2],k:4*kU,need:4*kN,rho:rhoC,s:[uE,uM],sn:[sEnd,sMid],legs,lo:Math.max(cx,cy,450,lu(0)*1000/6),err:cErr,r:Math.max(...res.map(r=>r.r)),rs:rsh};
 col.rt=Math.max(col.r,rsh,cErr.length?1.05:0);
 // kolom kuat balok lemah
 let scwb=null;if(sys=='K'&&n>1){scwb=['x','y'].map(d=>{const c=K[d],P=Math.min(...all.filter(a=>a.f==n-2||a.f==0).flatMap(a=>a.lst.map(q=>q.P)));const m=2*capM(c,Math.max(0,Math.min(...all.filter(a=>a.f>=1).flatMap(a=>a.lst.map(q=>q.P)))),1);return{d,r:1.2*Mnb[d]/m}})}
 // ---- pelat ----
 const fP=BP[1],lx=Math.min(Math.max(...bx),Math.max(...by)),ly=Math.max(Math.max(...bx),Math.max(...by)),be=ly/lx,ds=BP[0],dxs=I.t-20-ds/2,As1=AB(ds);
 const ix=[1,1.1,1.2,1.3,1.4,1.5,1.6,1.7,1.8,1.9,2,2.5],cf=a=>lerp(ix,a,be);let sl,tmin;
 const wDs=qs+I.sdl,qu=jp?wDs+LLp:Math.max(1.2*wDs+1.6*LLp,1.4*wDs);
 if(jp){const wx=ly**4/(lx**4+ly**4)*qu;sl=[['Tumpuan arah pendek',wx*lx*lx/12],['Lapangan arah pendek',wx*lx*lx/18],['Tumpuan arah panjang',qu*lx*lx/24],['Lapangan arah panjang',qu*lx*lx/36]];tmin=Math.max(80,.02*(be-.7)/(be-.6)*(1+(I.sdl+LLp)/10+lx/10)*lx*1000)}
 else{const m=.001*qu*lx*lx;sl=[['Tumpuan arah pendek',m*cf([52,59,64,69,73,76,79,81,82,83,83,83])],['Lapangan arah pendek',m*cf([36,42,46,50,53,56,58,59,60,61,62,63])],['Tumpuan arah panjang',m*cf([52,54,56,57,57,57,57,57,57,57,57,57])],['Lapangan arah panjang',m*cf([36,37,38,38,38,37,36,36,35,35,35,34])]];
  const l=ly*1000-Math.min(I.xb,I.yb),lb=l/(lx*1000-Math.min(I.xb,I.yb));tmin=lb>2?(lx*1000)/24*(.4+fP/700):Math.max(90,l*(.8+fP/1400)/(36+9*lb))}
 const aMin=jp?.002:us?.0018:fP<420?.002:.0018;
 const slab={u:BP[2],lx,ly,be,t:I.t,tmin,qu,rows:sl.map(([nm,M],i)=>{const d=dxs-(i>1?ds:0),st=Math.min(jp?(i>1?300:200):2*I.t,jp?300:450);let As;if(jp)As=M*1e6/(Math.min(fP/1.5,195)*.875*d);else{const q=1-2*M*1e6/(.9*1000*d*d)/(.85*fc);As=q<0?Infinity:.85*fc/fP*(1-Math.sqrt(q))*1000*d}
  As=Math.max(As,aMin*1000*I.t);const s=dn(Math.min(As1*1000/As,st),25);return{nm,M,As,s}})};
 slab.rt=tmin/I.t;slab.r=Math.max(slab.rows.some(r=>r.s<75)?1.1:0,Math.max(...slab.rows.map(r=>r.As/(As1*1000/Math.max(r.s,75)))));const noSlab=n==1&&ring;
 // ---- pondasi telapak ----
 const foot=[],[dF,fF]=BF,aF=us?.0018:fF<420?.002:.0018;for(const s of['TT','TS','SS']){const gr=all.filter(c=>c.f==0&&nm3(c.s)==s);if(!gr.length)continue;const sv=[],uv=[];
  for(const c of gr){const rx=RX[c.j],ry=RY[c.i],get=q=>{const P=mix(rx,q,1,r=>r.C[0][c.i].P)+mix(ry,q,0,r=>r.C[0][c.j].P)+q.D*Pself(0);return{P,M:Math.abs(mix(rx,q,1,r=>r.C[0][c.i].a))+Math.abs(mix(ry,q,0,r=>r.C[0][c.j].a)),V:0}};
   const z={D:1,a:1,b:1,R:1,ex:0,ey:0,wx:0,wy:0};sv.push({...get(z),k:1});
   dir1.forEach(e=>{if(jp){sv.push({...get({...z,ex:e[0],ey:e[1]}),k:2});sv.push({...get({...z,wx:e[0],wy:e[1]}),k:2})}else{sv.push({...get({...z,D:1+.14*SDS,a:0,b:0,R:0,ex:.7*e[0],ey:.7*e[1]}),k:1});sv.push({...get({...z,D:.6-.14*SDS,a:0,b:0,R:0,ex:.7*e[0],ey:.7*e[1]}),k:1});sv.push({...get({...z,a:.75,b:.75,R:.75,wx:.45*e[0],wy:.45*e[1]}),k:1});sv.push({...get({...z,D:.6,a:0,b:0,R:0,wx:.6*e[0],wy:.6*e[1]}),k:1})}});
   for(const q of CB)uv.push({...get(q),t:q.t})}
  const press=(P,M,B)=>{const e=M/P;return P<=0||e>=B/2?Infinity:e<=B/6?P/B/B*(1+6*e/B):2*P/(3*B*(B/2-e))};
  let B=.6;const soil=b=>20*I.df*b*b,okB=b=>sv.every(q=>press(q.P+soil(b),q.M,b)<=I.qa*q.k&&q.M/(q.P+soil(b))<=b/3);while(B<4&&!okB(B))B=Math.round((B+.1)*10)/10;
  const qz=Math.max(...sv.map(q=>press(q.P+soil(B),q.M,B)/(I.qa*q.k))),cm=Math.min(cx,cy)/1000;let t=.25,d,AsF,r1,r2;
  const Ps=uv.filter(q=>q.P>0).map(q=>({...q,q:Math.min(press(q.P,q.M,B),3*q.P/B/B)}));
  for(;t<=1.01;t=Math.round((t+.05)*100)/100){d=t-.075-dF/1000;r1=r2=0;AsF=0;for(const q of Ps){const c=(B-cm)/2,M=q.q*B*c*c/2,sf=!jp||q.t!='L',b0=4*(cm+d),Vp=Math.max(0,q.q*(B*B-(cm+d)**2)),V1=Math.max(0,q.q*B*(c-d));
    if(jp){const ft=q.t=='L'?jf.ftL:jf.ftS,fs=q.t=='L'?jf.fsL:jf.fsS;AsF=Math.max(AsF,M*1e6/(ft*.875*d*1000),.002*B*t*1e6);r1=Math.max(r1,V1/(B*.875*d*fs*1000));r2=Math.max(r2,Vp/(1.5*b0*.875*d*fs*1000))}
    else{const u=1-2*M*1e6/(.9*B*1000*(d*1000)**2)/(.85*fc);AsF=Math.max(AsF,u<0?Infinity:.85*fc/fF*(1-Math.sqrt(u))*B*d*1e6,aF*B*t*1e6);r2=Math.max(r2,Vp/(.75*.33*Math.sqrt(fc)*b0*d*1000));r1=Math.max(r1,V1/(.75*(us?.66*Math.cbrt(AsF/(B*d*1e6)):.17)*Math.sqrt(fc)*B*d*1000))}}
   if(r1<=1&&r2<=1&&isFinite(AsF))break}
  const nb=Math.max(Math.ceil(AsF/AB(dF)),Math.ceil((B*1000-150)/(jp?300:Math.min(3*t*1000,450)))+1);
  foot.push({u:BF[2],s:{TT:'Sudut',TS:'Tepi',SS:'Tengah'}[s],B,t,n:nb,jr:dn((B*1000-150)/(nb-1),10),P:Math.max(...sv.map(q=>q.P)),r:B>=4?1.1:Math.max(qz),big:B>2.5})}
 // ---- sloof dan pondasi batu belah menerus ----
 const batu=I.fond=='batu',Lf=Lx*ny+Ly*nx,Lm=Math.max(...bx,...by),wl=I.dinding=='tanpa'?0:I.qw*hs[0],fyS=BF[1];
 // sloof sebagai balok menerus: memikul dinding (telapak) atau menyebarkan beban kolom ke pasangan batu (batu belah)
 const mkS=qu=>{for(const db of[13,16,19])for(let h=250;h<=(db==13?400:600);h+=50){const b=h>450?250:200,ds=BG.c[0],d=h-cov-ds-db/2,fit=Math.floor((b-2*(cov+ds)+25)/(db+25)),q=qu+(batu?0:1.2*24*b*h/1e6),M=q*Lm*Lm/10,z=1-2*M*1e6/(.9*b*d*d)/(.85*fc);if(z<0||fit<2)continue;
   const As=Math.max(.85*fc/fyS*(1-Math.sqrt(z))*b*d,Math.min(Math.max(.25*Math.sqrt(fc)/fyS,1.4/fyS)*b*d,4/3*.85*fc/fyS*(1-Math.sqrt(z))*b*d)),k=Math.max(2,Math.ceil(As/AB(db)-.02));if(k>fit)continue;
   const V=q*(Lm/2-d/1e3),Vc=.17*Math.sqrt(fc)*b*d/1e3,Vn=Math.max(0,V/.75-Vc);if(Vn>.33*Math.sqrt(fc)*b*d/1e3)continue;const sp=dn(Math.min(d/2,200,Vn?2*AB(ds)*BG.c[1]*d/1e3/Vn:1e9),10);if(sp<70)continue;return{b,h,k,db,u:'D'+db,g:BG.c[2],ds,s:sp,M,V}}return null};
 const bt={};let slf;if(batu){const a=[];for(const c of all.filter(c=>c.f==0)){const rx=RX[c.j],ry=RY[c.i],T=((bx[c.i-1]||0)+(bx[c.i]||0)+(by[c.j-1]||0)+(by[c.j]||0))/2,P=q=>mix(rx,q,1,r=>r.C[0][c.i].P)+mix(ry,q,0,r=>r.C[0][c.j].P)+q.D*Pself(0),z={D:1,a:1,b:1,R:1,ex:0,ey:0,wx:0,wy:0},e=jp?1:.7;
   a.push({s:Math.max(P(z),...dir1.flatMap(v=>[P({...z,D:1+.14*SDS,a:.75,b:.75,R:.75,ex:.75*e*v[0],ey:.75*e*v[1]}),P({...z,D:1+.14*SDS,a:0,b:0,R:0,ex:e*v[0],ey:e*v[1]}),P({...z,a:.75,b:.75,R:.75,wx:.45*v[0],wy:.45*v[1]})]))/T,m:Math.min(...dir1.flatMap(v=>[P({...z,D:.6-.14*SDS,a:0,b:0,R:0,ex:e*v[0],ey:e*v[1]}),P({...z,D:.6,a:0,b:0,R:0,wx:.6*v[0],wy:.6*v[1]})])),u:Math.max(...CB.map(P))/T})}
  slf=mkS(Math.max(...a.map(v=>v.u)));bt.q=Math.max(...a.map(v=>v.s))+wl+(slf?24*slf.b*slf.h/1e6:2);let B=.6;const hb=b=>Math.max(.6,Math.round(2*(b-.3)/2*10)/10),pk=b=>bt.q/b+20*(hb(b)+.1);while(B<2&&pk(B)>I.qa)B=Math.round((B+.1)*10)/10;
  Object.assign(bt,{B,hb:hb(B),r:pk(B)/I.qa,atas:.3,angkat:Math.min(...a.map(v=>v.m))<0});
  bt.no=n>2?'bangunan lebih dari 2 lantai':I.qa<75?'daya dukung tanah kurang dari 75 kPa':n==2&&I.qa<150?'gedung 2 lantai perlu tanah keras, paling sedikit 150 kPa':!jp&&E.kd>=3?'gempa rencananya tinggi (KDS '+kds+')':bt.angkat?'ada kolom yang terangkat':!slf?'sloof menjadi terlalu besar':B>1.2?`lebar bawahnya perlu ${B.toFixed(1).replace('.',',')} m, lebih dari 1,2 m`:''}
 else slf=mkS(1.2*wl)||{b:250,h:600,k:4,db:19,u:'D19',g:BG.c[2],ds:BG.c[0],s:100,gagal:1};
 // ---- rekap ----
 const maxB=beams.reduce((a,b)=>b.r>a.r?b:a),maxD=drift.reduce((a,b)=>b.dcr>a.dcr?b:a),ck=[];
 const push=(nm,r,tx,sec)=>ck.push({nm,r,tx,sec,ok:r<=1.001});
 push('Balok',maxB.r,`${maxB.id} ${maxB.b}×${maxB.h}${maxB.err.length?', '+maxB.err[0]:maxB.rV>maxB.rM?', geser':', lentur'}`,'balok');
 push('Kolom',col.rt,`${cx}×${cy}, ${col.k}${col.u}${cErr.length?', '+cErr[0]:''}`,'kolom');
 if(!noSlab){push('Tebal pelat',slab.rt,`${I.t} mm, minimum ${Math.ceil(tmin)} mm`,'pelat');if(slab.r>1)push('Tulangan pelat',slab.r,'jarak tulangan terlalu rapat','pelat')}
 push('Simpangan',maxD.dcr,`${maxD.mm.toFixed(1).replace('.',',')} mm di tingkat ${maxD.f+1}, batas ${(maxD.lim*hs[maxD.f]*1000).toFixed(0)} mm`,'gempa');
 if(batu)push('Pondasi batu belah',bt.no?1.5:bt.r,bt.no||`lebar bawah ${bt.B.toFixed(1).replace('.',',')} m, tinggi ${bt.hb.toFixed(1).replace('.',',')} m`,'pondasi');else push('Pondasi telapak',Math.max(...foot.map(f=>f.r)),`terbesar ${Math.max(...foot.map(f=>f.B)).toFixed(1).replace('.',',')} m × ${Math.max(...foot.map(f=>f.B)).toFixed(1).replace('.',',')} m`,'pondasi');
 if(!jp){const bad=E.kd>=3?sys!='K':E.kd==2&&sys=='B';if(bad)push('Sistem struktur',1.5,`${SIS[sys].n} tidak boleh untuk KDS ${kds}`,'gempa');
  const q=Math.max(...pd.map(p=>p.Q))*1;E.theta=q;if(q>.25)push('Stabilitas P-Δ',q/.25,'struktur terlalu lentur','gempa');
  if(sys=='K'){const w=beams.map(b=>[Math.max(250,.3*b.h)/b.b,`${b.id}: lebar ${b.b} mm, minimum ${Math.ceil(Math.max(250,.3*b.h))} mm`]),l=beams.map(b=>[4*b.d0/b.lmin,`${b.id}: bentang bersih kurang dari 4d`]),k=[[300/Math.min(cx,cy),`kolom ${Math.min(cx,cy)} mm, minimum 300 mm`],[.4*Math.max(cx,cy)/Math.min(cx,cy),'kolom terlalu pipih, rasio sisi minimum 0,4']],z=[...w,...l,...k].reduce((a,b)=>b[0]>a[0]?b:a);push('Ukuran SRPMK',z[0],z[1],'balok')}
  if(scwb)scwb.forEach(s=>push('Kolom kuat balok lemah '+s.d.toUpperCase(),s.r,'ΣMnc ≥ 1,2 ΣMnb','kolom'));
  if(I.situs=='SE'&&I.S1>=.2||I.situs=='SE'&&I.Ss>=1)mut.push('Tanah lunak dengan gempa besar: diperlukan analisis respons spesifik situs')}
 else{const al=clamp(Math.sqrt(fc/18),1,Math.SQRT2);E.r1=Math.max(...E.Q.map((q,i)=>I.Z*sum(W.slice(i))*q.Ai*1000/(.7*al*nx*ny*Ac)));
  if(E.r1>1)mut.push('Portal tanpa dinding geser ini tidak masuk Jalur 1 Jepang (Σ2,5αAw + Σ0,7αAc ≥ Z·W·Ai). Di Jepang perlu dilanjutkan ke Jalur 2/3, yang tidak dihitung di sini')}
 if(!batu&&foot.some(f=>f.big))mut.push('Telapak lebih dari 2,5 m: pertimbangkan pondasi tiang');
 if(ring)mut.push('Atap ringan dianggap punya ikatan angin yang cukup kaku untuk membagi gaya lateral');
 const lam=lu(0)*1000/(.3*Math.min(cx,cy));
 const vol={k:nx*ny*Ac/1e6*H,b:0,p:0,f:sum(foot.map(f=>f.B*f.B*f.t*all.filter(c=>c.f==0&&nm3(c.s)=={Sudut:'TT',Tepi:'TS',Tengah:'SS'}[f.s]).length))},cnt=s=>all.filter(c=>c.f==0&&nm3(c.s)=={Sudut:'TT',Tepi:'TS',Tengah:'SS'}[s]).length;if(batu)vol.f=0;vol.sl=slf?slf.b*slf.h/1e6*(Lf-nx*ny*(cx+cy)/1e3):0;
 for(let f=0;f<n;f++){const r=f==n-1&&ring;vol.b+=(Lx-nx*cx/1000)*ny*bm('x',f).b*(bm('x',f).h-(r?0:I.t))/1e6+(Ly-ny*cy/1000)*nx*bm('y',f).b*(bm('y',f).h-(r?0:I.t))/1e6;if(!r)vol.p+=A*I.t/1000}
 vol.s=vol.k+vol.b+vol.p+vol.f+vol.sl;
 // ---- berat besi, bekisting, galian (untuk biaya) ----
 const w_=d=>.006165*d*d,mat={};{let b=0,k=0;const Nk=nx*ny,tie=(p,q,l)=>(2*(p+q)-8*cov+150+(l-2)*(p-2*cov+150))/1e3;
  b+=Nk*4*kU*w_(dc)*(H+n*.04*dc+.8);for(const h of hs)b+=Nk*w_(dsc)*tie(cx,cy,legs)*(2*col.lo/col.s[0]+Math.max(0,h*1e3-2*col.lo)/col.s[1]);mat.kk=b;
  for(const o of beams){const L=o.d=='x'?Lx:Ly,m=o.d=='x'?ny:nx,ns=(o.d=='x'?bx:by).length,u=o.loc.map(l=>l.use),lo=Math.min(u[1],u[2]),t=u[3]+Math.max(0,u[0]-u[3])*.6,bw=lo+(u[2]-lo)*.7+(u[1]-lo)*.5,e=Math.min(4*o.h*ns,L*1e3);b+=m*(L*(t+bw)*w_(o.db)+w_(o.ds)*tie(o.b,o.h,2)*(e/o.cut[0]+(L*1e3-e)/o.cut[1]));k+=m*(L-(o.d=='x'?nx*cx:ny*cy)/1e3)*(o.b+2*(o.h-(o.f==n-1&&ring?0:I.t)))/1e3}mat.kb=b-mat.kk;
  const np=n-(ring?1:0);if(np){const r=slab.rows.map(q=>1e3/Math.max(q.s,75));mat.kp=np*A*w_(BP[0])*(r[1]+r[3]+.5*(r[0]+r[2]));b+=mat.kp;k+=np*A}
  if(!batu){let g=0,f=0;for(const q of foot){const c=cnt(q.s);f+=c*2*q.n*(q.B+.05)*w_(dF);k+=c*4*q.B*q.t;g+=c*(q.B+.4)**2*I.df}b+=f;mat.gal=g;mat.batu=0}else{mat.batu=(bt.B+.3)/2*bt.hb*Lf;mat.gal=(bt.B+.2)*(bt.hb+.25)*Lf}
  if(slf){b+=Lf*(2*slf.k*w_(slf.db)+w_(slf.ds)*tie(slf.b,slf.h,2)*1e3/slf.s);k+=2*slf.h/1e3*Lf}
  k+=Nk*2*(cx+cy)/1e3*(H-sum(hs.map((_,f)=>bm('x',f).h))/1e3);mat.besi=b*1.07;mat.bek=k;mat.beton=vol.s;mat.luas=A*n}
 return{code,E,W,Wt,Fx,drift,beams,col,cols,slab:noSlab?null:slab,foot,ck,warn:[...new Set(mut)],ok:ck.every(c=>c.ok),worst:Math.max(...ck.map(c=>c.r)),pw,lam,vol,A,H,nx,ny,hs,LL,pd,Ec,sloof:slf,batu:batu?bt:null,mat,_:{RX,RY,Wx,Wy,all}}}
const pos3=(i,n)=>i==0||i==n-1?'T':'S',nm3=s=>s=='ST'?'TS':s;
// nilai pemakaian bahan tanpa harga, makin kecil makin hemat: ukuran beton, lalu besi (170 kg setara 1 m³), lalu mutu beton
const pakai=(m,I)=>m.beton*(1+.015*(I.fc-25))+m.besi/170+m.batu/2;
return{run,pakai,FUNGSI,SITUS,SIS,KODE,Frame,pmACI,pmJP,capM,layers}})();
if(typeof module!='undefined')module.exports=Eng;
