// Camera maths shared by the page and its worker. Points are in room units (1 = 1.568 m), pictures in "focal" units: x right, y down, z forward.
// A pose is 12 numbers: R (rows) and t, so that camera = R*X + t.
export const mulP=(A,B)=>{const o=new Float64Array(12);for(let r=0;r<3;r++){for(let c=0;c<3;c++)o[r*4+c]=A[r*4]*B[c]+A[r*4+1]*B[4+c]+A[r*4+2]*B[8+c];o[r*4+3]=A[r*4]*B[3]+A[r*4+1]*B[7]+A[r*4+2]*B[11]+A[r*4+3]}return o};
export const centre=P=>[-(P[0]*P[3]+P[4]*P[7]+P[8]*P[11]),-(P[1]*P[3]+P[5]*P[7]+P[9]*P[11]),-(P[2]*P[3]+P[6]*P[7]+P[10]*P[11])];
export const expR=(a,b,c)=>{const t=Math.hypot(a,b,c),s=t<1e-9?1:Math.sin(t)/t,k=t<1e-9?.5:(1-Math.cos(t))/(t*t);return[1-k*(b*b+c*c),k*a*b-s*c,k*a*c+s*b,k*a*b+s*c,1-k*(a*a+c*c),k*b*c-s*a,k*a*c-s*b,k*b*c+s*a,1-k*(a*a+b*b)]};
export const rot3=(R,P)=>{const o=new Float64Array(12);for(let r=0;r<3;r++)for(let c=0;c<4;c++)o[r*4+c]=R[r*3]*P[c]+R[r*3+1]*P[4+c]+R[r*3+2]*P[8+c];return o};
export const angleBetween=(A,B)=>{const t=A[0]*B[0]+A[1]*B[1]+A[2]*B[2]+A[4]*B[4]+A[5]*B[5]+A[6]*B[6]+A[8]*B[8]+A[9]*B[9]+A[10]*B[10];return Math.acos(Math.max(-1,Math.min(1,(t-1)/2)))};
const cbrt=Math.cbrt;
function quartic(a,b,c,d,e,out){ // real roots of a x^4 + b x^3 + c x^2 + d x + e
  let n=0;if(Math.abs(a)<1e-12)return 0;b/=a;c/=a;d/=a;e/=a;const b2=b*b,p=c-.375*b2,q=d-.5*b*c+.125*b2*b,r=e-.25*b*d+.0625*b2*c-.01171875*b2*b2;
  // resolvent cubic: m^3 + p m^2 + (p^2/4 - r) m - q^2/8 = 0, take a positive root
  const A=p,B=p*p/4-r,C=-q*q/8,Q=(A*A-3*B)/9,R=(2*A*A*A-9*A*B+27*C)/54;let m;
  if(R*R<Q*Q*Q){const th=Math.acos(Math.max(-1,Math.min(1,R/Math.sqrt(Q*Q*Q)))),s=-2*Math.sqrt(Q);m=Math.max(s*Math.cos(th/3),s*Math.cos((th+2*Math.PI)/3),s*Math.cos((th-2*Math.PI)/3))-A/3}
  else{const S=-Math.sign(R)*cbrt(Math.abs(R)+Math.sqrt(Math.max(0,R*R-Q*Q*Q)));m=S+(S===0?0:Q/S)-A/3}
  if(m<1e-14){const D=p*p/4-r;if(D<0)return 0;const s=Math.sqrt(D);for(const y2 of[-p/2+s,-p/2-s])if(y2>=0){const y=Math.sqrt(y2);out[n++]=y-b/4;out[n++]=-y-b/4}}
  else{const w=Math.sqrt(2*m);for(const s of[1,-1]){const D=-(2*p+2*m+s*2*q/w);if(D>=0){const g=Math.sqrt(D);out[n++]=(s*w+g)/2-b/4;out[n++]=(s*w-g)/2-b/4}}}
  for(let i=0;i<n;i++){let x=out[i];for(let k=0;k<2;k++){const f=(((x+b)*x+c)*x+d)*x+e,g=((4*x+3*b)*x+2*c)*x+d;if(Math.abs(g)<1e-14)break;x-=f/g}out[i]=x}return n}
const rt=new Float64Array(4);
// three points seen -> up to four possible poses
export function p3p(X,i,U,cb){
  const j=[];for(let k=0;k<3;k++){const x=U[i[k]*2],y=U[i[k]*2+1],l=1/Math.sqrt(x*x+y*y+1);j.push([x*l,y*l,l])}
  const P=i.map(q=>[X[q*3],X[q*3+1],X[q*3+2]]),ds=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2,a2=ds(P[1],P[2]),b2=ds(P[0],P[2]),c2=ds(P[0],P[1]);if(a2<1e-4||b2<1e-4||c2<1e-4)return;
  const dt=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],ca=dt(j[1],j[2]),cb_=dt(j[0],j[2]),cg=dt(j[0],j[1]),k=(a2-c2)/b2,s=(a2+c2)/b2,cb2=c2/b2,ab2=a2/b2;
  const n=quartic((k-1)*(k-1)-4*cb2*ca*ca,4*(k*(1-k)*cb_-(1-s)*ca*cg+2*cb2*ca*ca*cb_),2*(k*k-1+2*k*k*cb_*cb_+2*(1-cb2)*ca*ca-4*s*ca*cb_*cg+2*(1-ab2)*cg*cg),4*(-k*(1+k)*cb_+2*ab2*cg*cg*cb_-(1-s)*ca*cg),(1+k)*(1+k)-4*ab2*cg*cg,rt),r=[rt[0],rt[1],rt[2],rt[3]];
  // world frame of the three points
  const e1=[P[1][0]-P[0][0],P[1][1]-P[0][1],P[1][2]-P[0][2]],e2=[P[2][0]-P[0][0],P[2][1]-P[0][1],P[2][2]-P[0][2]],fr=(u,v)=>{let l=1/Math.hypot(...u);const x=[u[0]*l,u[1]*l,u[2]*l],z=[x[1]*v[2]-x[2]*v[1],x[2]*v[0]-x[0]*v[2],x[0]*v[1]-x[1]*v[0]];l=1/Math.hypot(...z);z[0]*=l;z[1]*=l;z[2]*=l;return[x,[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],z]},W=fr(e1,e2);
  for(let q=0;q<n;q++){const v=r[q];if(!(v>0))continue;const dn=2*(cg-v*ca);if(Math.abs(dn)<1e-9)continue;const u=((k-1)*v*v-2*k*cb_*v+1+k)/dn;if(!(u>0))continue;const s1=Math.sqrt(b2/(1+v*v-2*v*cb_)),s2=u*s1,s3=v*s1;if(!(s1>0))continue;
    const Q=[j[0].map(t=>t*s1),j[1].map(t=>t*s2),j[2].map(t=>t*s3)],C=fr([Q[1][0]-Q[0][0],Q[1][1]-Q[0][1],Q[1][2]-Q[0][2]],[Q[2][0]-Q[0][0],Q[2][1]-Q[0][1],Q[2][2]-Q[0][2]]),T=new Float64Array(12);
    for(let a=0;a<3;a++){for(let b=0;b<3;b++)T[a*4+b]=C[0][a]*W[0][b]+C[1][a]*W[1][b]+C[2][a]*W[2][b];T[a*4+3]=Q[0][a]-(T[a*4]*P[0][0]+T[a*4+1]*P[0][1]+T[a*4+2]*P[0][2])}cb(T)}}
function solve(A,b,n){for(let i=0;i<n;i++){for(let j=0;j<=i;j++){let s=A[i*n+j];for(let k=0;k<j;k++)s-=A[i*n+k]*A[j*n+k];if(i===j){if(s<=0)return false;A[i*n+i]=Math.sqrt(s)}else A[i*n+j]=s/A[j*n+j]}}
  for(let i=0;i<n;i++){let s=b[i];for(let k=0;k<i;k++)s-=A[i*n+k]*b[k];b[i]=s/A[i*n+i]}for(let i=n-1;i>=0;i--){let s=b[i];for(let k=i+1;k<n;k++)s-=A[k*n+i]*b[k];b[i]=s/A[i*n+i]}return true}
// improve a pose (and, if asked, the zoom g: true = seen*g) on points X seen at U; th = how far a point may be off
export function refine(P,X,U,N,{th=.006,iters=8,zoom=false,g=1,gmin=.68,gmax=1.8,up=null,wUp=0}={}){
  P=Float64Array.from(P);const n=zoom?7:6,J=new Float64Array(14),H=new Float64Array(n*n),b=new Float64Array(n);let last=1e30,lam=1e-6,best=P,bg=g;const cost=(Q,gg)=>{let c=0;for(let i=0;i<N;i++){const x=X[i*3],y=X[i*3+1],z=X[i*3+2],w=Q[8]*x+Q[9]*y+Q[10]*z+Q[11];if(w<.05){c+=1;continue}const a=(Q[0]*x+Q[1]*y+Q[2]*z+Q[3])/w-U[i*2]*gg,d=(Q[4]*x+Q[5]*y+Q[6]*z+Q[7])/w-U[i*2+1]*gg,r=(a*a+d*d)/(th*th);c+=r/(1+r)}if(up)c+=wUp*((Q[2]-up[0])**2+(Q[6]-up[1])**2+(Q[10]-up[2])**2);return c};last=cost(P,g);
  for(let it=0;it<iters;it++){H.fill(0);b.fill(0);
    for(let i=0;i<N;i++){const x=X[i*3],y=X[i*3+1],z=X[i*3+2],cx=P[0]*x+P[1]*y+P[2]*z,cy=P[4]*x+P[5]*y+P[6]*z,cz=P[8]*x+P[9]*y+P[10]*z,X_=cx+P[3],Y_=cy+P[7],Z_=cz+P[11];if(Z_<.05)continue;const iz=1/Z_,px=X_*iz,py=Y_*iz,ex=px-U[i*2]*g,ey=py-U[i*2+1]*g,r=(ex*ex+ey*ey)/(th*th),w=1/((1+r)*(1+r));if(w<1e-3)continue;
      // turn (left, in camera axes) then shift
      J[0]=-px*cy*iz;J[1]=cz*iz+px*cx*iz;J[2]=-cy*iz;J[3]=iz;J[4]=0;J[5]=-px*iz;J[6]=-U[i*2];J[7]=-cz*iz-py*cy*iz;J[8]=py*cx*iz;J[9]=cx*iz;J[10]=0;J[11]=iz;J[12]=-py*iz;J[13]=-U[i*2+1];
      for(let a=0;a<n;a++){const p=J[a]*w,q=J[7+a]*w;b[a]-=p*ex+q*ey;for(let c=0;c<=a;c++)H[a*n+c]+=p*J[c]+q*J[7+c]}}
    if(up){const s=wUp*th*th,c=[P[2],P[6],P[10]],e=[c[0]-up[0],c[1]-up[1],c[2]-up[2]],K=[[0,c[2],-c[1]],[-c[2],0,c[0]],[c[1],-c[0],0]];for(let r=0;r<3;r++)for(let a=0;a<3;a++){b[a]-=s*K[r][a]*e[r];for(let q=0;q<=a;q++)H[a*n+q]+=s*K[r][a]*K[r][q]}}
    let ok=false;for(let tr=0;tr<4;tr++){const A=H.slice(),d=b.slice();for(let a=0;a<n;a++)A[a*n+a]*=1+lam,A[a*n+a]+=1e-12;if(!solve(A,d,n)){lam=Math.max(lam*10,1e-4);continue}const R=expR(d[0],d[1],d[2]),Q=new Float64Array(12);for(let r=0;r<3;r++){for(let c=0;c<3;c++)Q[r*4+c]=R[r*3]*P[c]+R[r*3+1]*P[4+c]+R[r*3+2]*P[8+c];Q[r*4+3]=P[r*4+3]+d[3+r]}const gg=zoom?Math.min(gmax,Math.max(gmin,g+d[6])):g,c=cost(Q,gg);if(c<last){const gain=last-c;P=Q;g=gg;last=c;lam=Math.max(lam*.2,1e-9);ok=gain>1e-7*N;break}lam=Math.max(lam*10,1e-5)}
    if(!ok)break}
  return{P,g,cost:last}}
export function inliers(P,X,U,N,th,g=1,out){let n=0;const t2=th*th;for(let i=0;i<N;i++){const x=X[i*3],y=X[i*3+1],z=X[i*3+2],w=P[8]*x+P[9]*y+P[10]*z+P[11];if(w<.1)continue;const a=(P[0]*x+P[1]*y+P[2]*z+P[3])/w-U[i*2]*g,b=(P[4]*x+P[5]*y+P[6]*z+P[7])/w-U[i*2+1]*g;if(a*a+b*b<t2){if(out)out[n]=i;n++}}return n}
// robust pose from doubtful matches. up = room's "up" seen from the camera (from the phone's sensors), zooms = guesses to try
export function findPose(X,U,N,{th=.0055,zooms=[1],up=null,tries=1500,rnd=Math.random,gmin=.68,gmax=1.8}={}){
  let best={n:0};const Ug=new Float64Array(N*2),t2=th*th;
  for(const g of zooms){for(let i=0;i<N*2;i++)Ug[i]=U[i]*g;let max=tries;for(let it=0;it<max;it++){const a=rnd()*N|0;let b=rnd()*N|0,c=rnd()*N|0;if(a===b||b===c||a===c)continue;
    p3p(X,[a,b,c],Ug,P=>{if(up&&P[2]*up[0]+P[6]*up[1]+P[10]*up[2]<.985)return;const cz=-(P[2]*P[3]+P[6]*P[7]+P[10]*P[11]);if(cz<.25||cz>1.9)return;const n=inliers(P,X,Ug,N,th);if(n>best.n){best={n,P,g};const p=Math.pow(n/N,3);max=Math.min(max,Math.max(60,Math.ceil(Math.log(1e-4)/Math.log(1-p+1e-12))))}})}}
  if(best.n<5)return null;const id=new Int32Array(N);
  for(let r=0;r<3;r++){const n=inliers(best.P,X,U,N,th*(r?1:1.6),best.g,id);if(n<5)return null;const x=new Float64Array(n*3),u=new Float64Array(n*2);for(let i=0;i<n;i++){x.set(X.subarray(id[i]*3,id[i]*3+3),i*3);u.set(U.subarray(id[i]*2,id[i]*2+2),i*2)}const q=refine(best.P,x,u,n,{th:th*.7,iters:12,zoom:zooms.length>1&&n>=14,g:best.g,gmin,gmax,up:up,wUp:up?2:0});best.P=q.P;best.g=q.g}
  best.n=inliers(best.P,X,U,N,th,best.g,id);best.id=id.slice(0,best.n);return best}
// ---- following small patches from picture to picture
export function pyramid(g,w,h,levels=4,old){const L=old&&old.w===w&&old.h===h?old.L:[];L[0]=L[0]||{w,h,d:new Uint8Array(w*h)};L[0].d.set(g);for(let l=1;l<levels;l++){const p=L[l-1],W=p.w>>1,H=p.h>>1;const o=L[l]=L[l]||{w:W,h:H,d:new Uint8Array(W*H)},s=p.d,d=o.d,q=p.w;for(let y=0;y<H;y++){let a=y*2*q,b=a+q,k=y*W;for(let x=0;x<W;x++,a+=2,b+=2)d[k+x]=(s[a]+s[a+1]+s[b]+s[b+1]+2)>>2}}return{w,h,L}}
const MINE=1.8,HW=5,WN=(2*HW+1)**2,I0=new Float32Array(WN),IX=new Float32Array(WN),IY=new Float32Array(WN);
// follow a point at (x0,y0) of picture A to picture B, starting the search at (x1,y1). Result in out[0..1]; returns the mean difference, or -1
export function klt(A,B,x0,y0,x1,y1,out,top=3){
  let gx=x1,gy=y1,err=-1;for(let l=Math.min(top,A.L.length-1);l>=0;l--){const a=A.L[l],b=B.L[l],s=1/(1<<l),px=(x0+.5)*s-.5,py=(y0+.5)*s-.5;let qx=(gx+.5)*s-.5,qy=(gy+.5)*s-.5;const w=a.w,h=a.h,m=HW+2;if(px<m||py<m||px>=w-m-1||py>=h-m-1){if(l===0)return-1;continue}
    const ix=Math.floor(px),iy=Math.floor(py),fx=px-ix,fy=py-iy,w00=(1-fx)*(1-fy),w10=fx*(1-fy),w01=(1-fx)*fy,w11=fx*fy,d=a.d;let hxx=0,hxy=0,hyy=0,k=0,m0=0;const at=o=>d[o]*w00+d[o+1]*w10+d[o+w]*w01+d[o+w+1]*w11;
    for(let v=-HW;v<=HW;v++){let o=(iy+v)*w+ix-HW;for(let u=-HW;u<=HW;u++,o++,k++){const i=at(o),x=(at(o+1)-at(o-1))*.5,y=(at(o+w)-at(o-w))*.5;I0[k]=i;m0+=i;IX[k]=x;IY[k]=y;hxx+=x*x;hxy+=x*y;hyy+=y*y}}
    const det=hxx*hyy-hxy*hxy,tr=hxx+hyy;if(det<1||(tr-Math.sqrt(Math.max(0,tr*tr-4*det)))/2<WN*MINE){if(l===0)return-1;continue}
    const e=b.d;let ok=true;for(let it=0;it<12;it++){const jx=Math.floor(qx),jy=Math.floor(qy);if(jx<HW+1||jy<HW+1||jx>=w-HW-2||jy>=h-HW-2){ok=false;break}const ux=qx-jx,uy=qy-jy,c00=(1-ux)*(1-uy),c10=ux*(1-uy),c01=(1-ux)*uy,c11=ux*uy;let bx=0,by=0,k=0,m1=0,sd=0;
      for(let v=-HW;v<=HW;v++){let o=(jy+v)*w+jx-HW;for(let u=-HW;u<=HW;u++,o++)m1+=e[o]*c00+e[o+1]*c10+e[o+w]*c01+e[o+w+1]*c11}const df=(m1-m0)/WN;
      for(let v=-HW;v<=HW;v++){let o=(jy+v)*w+jx-HW;for(let u=-HW;u<=HW;u++,o++,k++){const t=e[o]*c00+e[o+1]*c10+e[o+w]*c01+e[o+w+1]*c11-df-I0[k];bx+=t*IX[k];by+=t*IY[k];sd+=t<0?-t:t}}
      err=sd/WN;const dx=(hyy*bx-hxy*by)/det,dy=(hxx*by-hxy*bx)/det;qx-=dx;qy-=dy;if(dx*dx+dy*dy<(l?.0025:.0004))break}
    if(!ok){if(l===0)return-1;continue}const nx=(qx+.5)/s-.5,ny=(qy+.5)/s-.5;gx=nx;gy=ny}
  out[0]=gx;out[1]=gy;return err}
// the camera's zoom, from several pictures together: one picture can trade zoom for distance, several cannot. shots: [{P,X,U,n,focal}]
// phones: the main lens is between .64 and 1.05 long sides, mostly near .77. Weak views lean on that, good views decide by themselves
export function calibrate(shots,lo=.64,hi=1.05,mid=.77,spread=.07){
  const S=shots.map(s=>{const st=Math.max(1,Math.floor(s.n/60)),k=[];for(let i=0;i<s.n;i+=st)k.push(i);const X=new Float64Array(k.length*3),U=new Float64Array(k.length*2);k.forEach((q,i)=>{X.set(s.X.subarray(q*3,q*3+3),i*3);U.set(s.U.subarray(q*2,q*2+2),i*2)});return{P:s.P,X,U,N:k.length,f:s.focal}}),
  cost=f=>{let c=0;for(const s of S){let P=s.P;const q=refine(P,s.X,s.U,s.N,{th:.004,iters:10,g:1/f});c+=Math.min(q.cost,s.N*.8)}return c+.5*(Math.log(f/mid)/spread)**2};
  let a=lo,b=hi,bf=0,bc=1e30;for(let r=0;r<4;r++){const n=r?9:13,st=(b-a)/(n-1);for(let i=0;i<n;i++){const f=a+st*i,c=cost(f);if(c<bc){bc=c;bf=f}}a=Math.max(lo,bf-st);b=Math.min(hi,bf+st)}
  // how sure: how much worse a zoom 3 % off fits
  return{focal:bf,sure:Math.min(cost(bf*1.03),cost(bf*.97))-bc}}
