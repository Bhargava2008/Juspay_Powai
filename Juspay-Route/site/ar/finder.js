// Finds where a camera picture was taken: details of the picture -> similar key pictures -> matching points in the room -> position.
import {findPose,centre} from './geom.js';
export function readMap(buf){const v=new DataView(buf),n=v.getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n+((4-n%4)%4),A={};for(const[k,t,off,len]of J.arrays)A[k]=new({i8:Int8Array,u8:Uint8Array,i16:Int16Array,u32:Uint32Array,f32:Float32Array}[t])(buf,o+off,len);
  const N=J.points,X=new Float64Array(N*3),G=new Float32Array(N*64);for(let i=0;i<N*3;i++)X[i]=A.X[i]/J.xs+(J.off?J.off[i%3]:0);for(let i=0;i<N;i++){let s=0;for(let k=0;k<64;k++){const q=A.G[i*64+k];s+=q*q}s=1/Math.sqrt(s);for(let k=0;k<64;k++)G[i*64+k]=A.G[i*64+k]*s}
  const C=A.words.length/64,W=new Float32Array(A.words),K=J.keys,KG=new Float32Array(K*C*64),kc=[],kd=[];for(let i=0;i<K;i++){const v=KG.subarray(i*C*64,(i+1)*C*64);for(let e=A.ks[i];e<A.ks[i+1];e++){const p=A.kp[e],w=A.word[p];for(let k=0;k<64;k++)v[w*64+k]+=G[p*64+k]-W[w*64+k]}norm(v,C);const P=A.kv.subarray(i*12,i*12+12);kc.push(centre(P));kd.push([P[8],P[9],P[10]])}
  return{N,X,G,W,C,K,KG,kc,kd,ks:A.ks,kp:A.kp}}
function norm(v,C){let S=0;for(let c=0;c<C;c++){let s=0;for(let k=0;k<64;k++)s+=v[c*64+k]**2;s=s>1e-12?1/Math.sqrt(s):0;for(let k=0;k<64;k++){v[c*64+k]*=s;S+=v[c*64+k]**2}}S=1/Math.sqrt(S||1);for(let i=0;i<v.length;i++)v[i]*=S}
// ort: onnxruntime, net: the detail finder, mm: the comparer
export function makeFinder(ort,net,mm,M){
  async function details(gray,w,h,top=1000,thr=.03){
    const r=await net.run({g:new ort.Tensor('float32',gray,[1,1,h,w])}),F=r.f.data,K=r.k.data,R=r.h.data,W8=w>>3,H8=h>>3,n8=W8*H8,heat=new Float32Array(w*h),e=new Float32Array(65);
    for(let c=0;c<n8;c++){let m=-1e9;for(let q=0;q<65;q++){const v=K[q*n8+c];if(v>m)m=v}let s=0;for(let q=0;q<65;q++)s+=e[q]=Math.exp(K[q*n8+c]-m);const cx=(c%W8)*8,cy=(c/W8|0)*8;for(let q=0;q<64;q++)heat[(cy+(q>>3))*w+cx+(q&7)]=e[q]/s}
    const L=[];const rel=(gx,gy)=>{const fx=((gx*2/(w-1))*W8-1)/2,fy=((gy*2/(h-1))*H8-1)/2,x0=Math.floor(fx),y0=Math.floor(fy);let s=0;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const x=x0+i,y=y0+j;if(x<0||y<0||x>=W8||y>=H8)continue;s+=R[y*W8+x]*(1-Math.abs(fx-x))*(1-Math.abs(fy-y))}return s};
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=heat[y*w+x];if(v<=thr)continue;let ok=true;for(let j=Math.max(0,y-2);ok&&j<=Math.min(h-1,y+2);j++)for(let i=Math.max(0,x-2);i<=Math.min(w-1,x+2);i++)if(heat[j*w+i]>v){ok=false;break}
      if(!ok)continue;const nx=Math.max(0,Math.min(w-1,Math.round(((x*2/(w-1))*w-1)/2))),ny=Math.max(0,Math.min(h-1,Math.round(((y*2/(h-1))*h-1)/2))),s=heat[ny*w+nx]*rel(x,y);if(s>0)L.push([s,x,y])}
    L.sort((a,b)=>b[0]-a[0]);const n=Math.min(top,L.length),xy=new Float32Array(n*2),D=new Float32Array(n*64),A=-.75,wt=(t,o)=>{const q=(d)=>{d=Math.abs(d);return d<=1?((A+2)*d-(A+3))*d*d+1:d<2?((A*d-5*A)*d+8*A)*d-4*A:0};for(let i=0;i<4;i++)o[i]=q(t+1-i)},ax=[0,0,0,0],ay=[0,0,0,0];
    for(let i=0;i<n;i++){const x=L[i][1],y=L[i][2];xy[i*2]=x;xy[i*2+1]=y;const fx=((x*2/(w-1))*W8-1)/2,fy=((y*2/(h-1))*H8-1)/2,x0=Math.floor(fx),y0=Math.floor(fy);wt(fx-x0,ax);wt(fy-y0,ay);let S=0;const d=D.subarray(i*64,i*64+64);for(let b=0;b<4;b++){const yy=y0-1+b;if(yy<0||yy>=H8)continue;for(let a=0;a<4;a++){const xx=x0-1+a;if(xx<0||xx>=W8)continue;const q=ax[a]*ay[b],o=yy*W8+xx;for(let k=0;k<64;k++)d[k]+=q*F[k*n8+o]}}for(let k=0;k<64;k++)S+=d[k]*d[k];S=1/Math.sqrt(S||1);for(let k=0;k<64;k++)d[k]*=S}
    return{n,xy,D}}
  function similar(D,n,top){const v=new Float32Array(M.C*64);for(let i=0;i<n;i++){let b=-9,w=0;for(let c=0;c<M.C;c++){let s=0;for(let k=0;k<64;k++)s+=D[i*64+k]*M.W[c*64+k];if(s>b){b=s;w=c}}for(let k=0;k<64;k++)v[w*64+k]+=D[i*64+k]-M.W[w*64+k]}norm(v,M.C);const R=[];for(let i=0;i<M.K;i++){let s=0;const o=i*M.C*64;for(let k=0;k<v.length;k++)s+=v[k]*M.KG[o+k];R.push([s,i])}return R.sort((a,b)=>b[0]-a[0]).slice(0,top).map(r=>r[1])}
  function near(P,top){const c=centre(P);return M.kc.map((q,i)=>[Math.hypot(q[0]-c[0],q[1]-c[1],q[2]-c[2])+Math.acos(Math.max(-1,Math.min(1,M.kd[i][0]*P[8]+M.kd[i][1]*P[9]+M.kd[i][2]*P[10])))*1.6,i]).sort((a,b)=>a[0]-b[0]).slice(0,top).map(r=>r[1])}
  const mark=new Uint32Array(M.N);let tick=0;
  // gray: Float32Array w*h (sides multiples of 32). focal: in pixels, 0 = unknown. up: room's up seen from the camera, or null. prior: a pose close to the answer, or null
  async function locate({gray,w,h,focal=0,up=null,prior=null,keys=16}){
    const t0=performance.now(),d=await details(gray,w,h),t1=performance.now();if(d.n<12)return{n:0,t:[t1-t0]};const q=prior?near(prior,keys):similar(d.D,d.n,keys);tick++;const id=[];for(const k of q)for(let e=M.ks[k];e<M.ks[k+1];e++){const p=M.kp[e];if(mark[p]!==tick){mark[p]=tick;id.push(p)}}
    const m=id.length,B=new Float32Array(64*m);for(let i=0;i<m;i++)B.set(M.G.subarray(id[i]*64,id[i]*64+64),i*64);const r=await mm.run({a:new ort.Tensor('float32',d.D,[d.n,64]),b:new ort.Tensor('float32',B,[m,64])}),bi=r.i.data,bv=r.v.data,bk=r.j.data,L=Math.max(w,h),X=[],U=[],ref=[];
    for(let i=0;i<d.n;i++){const j=Number(bi[i]);if(bv[i]>.70&&Number(bk[j])===i){const p=id[j]*3;X.push(M.X[p],M.X[p+1],M.X[p+2]);U.push((d.xy[i*2]+.5-w/2)/L,(d.xy[i*2+1]+.5-h/2)/L);ref.push(id[j])}}
    const t2=performance.now(),N=ref.length;if(N<8)return{n:0,m:N,t:[t1-t0,t2-t1]};const Xa=Float64Array.from(X),Ua=Float64Array.from(U),zooms=focal?[L/focal]:[1.3,1.42,1.18,1.06];
    const b=findPose(Xa,Ua,N,{up,zooms,tries:focal?3000:1500,gmin:.95,gmax:1.57});if(!b)return{n:0,m:N,t:[t1-t0,t2-t1,performance.now()-t2]};const px=new Float64Array(b.n*3),pu=new Float64Array(b.n*2);b.id.forEach((k,i)=>{px.set(Xa.subarray(k*3,k*3+3),i*3);pu.set(Ua.subarray(k*2,k*2+2),i*2)});
    return{n:b.n,m:N,P:b.P,focal:1/b.g,X:px,U:pu,t:[t1-t0,t2-t1,performance.now()-t2]}}   // focal is given in long sides of the picture
  return{details,similar,locate}}
