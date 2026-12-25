// Follows the room from picture to picture, using points whose place in the room is known. The finder refreshes the points about once a second.
import {pyramid,klt,refine,inliers,rot3,mulP,expR,centre,angleBetween} from './geom.js';
const MAX=170;
export class Follower{
  constructor(w,h,focal,cast=null){this.cast=cast;this.w=w;this.h=h;this.L=Math.max(w,h);this.f=focal*this.L;this.ring=[];this.id=0;this.pts=[];this.P=null;this.good=0;this.odd=0;this.lostFor=0;this.pool=[]}
  setFocal(f){this.f=f*this.L}
  proj(P,p,o){const x=p.x,y=p.y,z=p.z,w=P[8]*x+P[9]*y+P[10]*z+P[11];if(w<.08)return false;o[0]=(P[0]*x+P[1]*y+P[2]*z+P[3])/w*this.f+this.w/2-.5;o[1]=(P[4]*x+P[5]*y+P[6]*z+P[7])/w*this.f+this.h/2-.5;return true}
  // follow points from picture a (pose Pa) to b, expected pose Pb; gives the points that made it
  hop(a,b,pts,Pa,Pb,out){const A=[0,0],B=[0,0],r=[0,0];out.length=0;for(const p of pts){let gx=p.u,gy=p.v;if(Pa&&Pb&&this.proj(Pa,p,A)&&this.proj(Pb,p,B)){gx+=B[0]-A[0];gy+=B[1]-A[1]}if(gx<4||gy<4||gx>this.w-5||gy>this.h-5)continue;const e=klt(a.pyr,b.pyr,p.u,p.v,gx,gy,r);if(e<0||e>16)continue;out.push({...p,u:r[0],v:r[1]})}return out}
  pose(P0,pts,up){const n=pts.length,X=new Float64Array(n*3),U=new Float64Array(n*2),f=this.f;pts.forEach((p,i)=>{X[i*3]=p.x;X[i*3+1]=p.y;X[i*3+2]=p.z;U[i*2]=(p.u+.5-this.w/2)/f;U[i*2+1]=(p.v+.5-this.h/2)/f});const q=refine(P0,X,U,n,{th:3/f,iters:8,up,wUp:up?.6:0}),id=new Int32Array(n),k=inliers(q.P,X,U,n,3.2/f,1,id);return{P:q.P,k,id}}
  // gray: Uint8Array of the small picture. turn: how the camera turned since the last one (9 numbers) or null. up: from the sensors, or null
  next(gray,turn=null,up=null){
    const old=this.ring.length>=50?this.ring.shift().pyr:null,cur={id:++this.id,pyr:pyramid(gray,this.w,this.h,4,old),P:null,turn},pre=this.ring[this.ring.length-1];this.ring.push(cur);this.up=up;
    if(this.P&&pre){const g=turn?rot3(turn,this.P):this.vel?rot3(this.vel,this.P):this.P,m=this.hop(pre,cur,this.pts,this.P,g,[]);
      this.why=`had ${this.pts.length} followed ${m.length}`;if(m.length>=6){const r=this.pose(g,m,up),keep=[];for(let i=0;i<r.k;i++)keep.push(m[r.id[i]]);const share=r.k/m.length;this.why+=` fit ${r.k}`;
        if(r.k>=7&&share>.4){for(const p of keep)p.age++;const c0=centre(this.P),c1=centre(r.P),st=Math.hypot(c1[0]-c0[0],c1[1]-c0[1],c1[2]-c0[2]);this.why+=` step ${(st*157).toFixed(0)} cm`;if(st<.35){this.vel=this.step(r.P,this.P);this.P=r.P;this.pts=keep;cur.P=r.P;this.good=r.k;this.lostFor=0;if(this.cast&&this.pts.length<90)this.more(cur);return this.state()}}}
      // too little to hold on to: keep turning with the sensors for a moment, the finder will catch up
      this.lostFor++;this.pts=[];this.good=0;if(turn&&this.lostFor<45){this.P=rot3(turn,this.P);cur.P=null}else if(this.lostFor>12){this.P=null;this.vel=null}}
    return this.state()}
  // new corners in empty parts of the picture; the office model tells how far away each one is
  more(cur){const S=32,W=this.w,nx=Math.floor((W-16)/S),ny=Math.floor((this.h-16)/S),busy=this.busy||(this.busy=new Uint8Array(nx*ny));busy.fill(0);for(const p of this.pts){const a=Math.floor((p.u-8)/S),b=Math.floor((p.v-8)/S);if(a>=0&&b>=0&&a<nx&&b<ny)busy[b*nx+a]++}
    const d=cur.pyr.L[0].d,P=this.P,c=centre(P),ray=(u,v)=>{const x=(u+.5-W/2)/this.f,y=(v+.5-this.h/2)/this.f,q=this.cast(c[0],c[1],c[2],P[0]*x+P[4]*y+P[8],P[1]*x+P[5]*y+P[9],P[2]*x+P[6]*y+P[10],14);return q&&!q.glass?q.t:0};let made=0,tried=0;
    for(let k=0;k<nx*ny&&made<10&&tried<16;k++){const q=(k*7+cur.id*5)%(nx*ny);if(busy[q])continue;const X0=8+(q%nx)*S,Y0=8+Math.floor(q/nx)*S;let bs=0,bu=0,bv=0;for(let y=Y0+2;y<Y0+S-2;y+=4)for(let x=X0+2;x<X0+S-2;x+=4){let xx=0,xy=0,yy=0;for(let j=-3;j<=3;j+=2)for(let i=-3;i<=3;i+=2){const o=(y+j)*W+x+i,gx=d[o+1]-d[o-1],gy=d[o+W]-d[o-W];xx+=gx*gx;xy+=gx*gy;yy+=gy*gy}const t=xx+yy,s=(t-Math.sqrt(Math.max(0,t*t-4*(xx*yy-xy*xy))))/2;if(s>bs){bs=s;bu=x;bv=y}}
      if(bs<1100)continue;tried++;const z=ray(bu,bv);if(!z)continue;const z1=ray(bu-5,bv-5),z2=ray(bu+5,bv+5),z3=ray(bu+5,bv-5),z4=ray(bu-5,bv+5),lo=Math.min(z1,z2,z3,z4,z),hi=Math.max(z1,z2,z3,z4,z);if(!lo||hi>lo*1.09+.02)continue;
      const x=(bu+.5-W/2)/this.f*z-P[3],y=(bv+.5-this.h/2)/this.f*z-P[7],w=z-P[11];this.pts.push({x:P[0]*x+P[4]*y+P[8]*w,y:P[1]*x+P[5]*y+P[9]*w,z:P[2]*x+P[6]*y+P[10]*w,u:bu,v:bv,age:0,model:1});made++}}
  step(A,B){const c=[B[0],B[4],B[8],0,B[1],B[5],B[9],0,B[2],B[6],B[10],0],t=centre(B);c[3]=t[0];c[7]=t[1];c[11]=t[2];const d=mulP(A,c),a=.6;return expR((d[9]-d[6])/2*a,(d[2]-d[8])/2*a,(d[4]-d[1])/2*a)}   // only the turning, damped: a guess that includes walking feeds on its own errors
  state(){return{ok:!!this.P&&this.good>=7,P:this.P,n:this.good,held:!!this.P&&this.good<7}}
  // the finder's answer for an earlier picture: carry its points forward to now
  fix(id,r){
    let i=this.ring.findIndex(q=>q.id===id);if(i<0)return'too old';const s=this.L;let pts=[];for(let k=0;k<r.n;k++)pts.push({x:r.X[k*3],y:r.X[k*3+1],z:r.X[k*3+2],u:r.U[k*2]*s+this.w/2-.5,v:r.U[k*2+1]*s+this.h/2-.5,age:0});
    if(pts.length>MAX){const st=pts.length/MAX;pts=Array.from({length:MAX},(_,k)=>pts[Math.floor(k*st)])}
    let a=this.ring[i],P=this.pose(r.P,pts,null).P;const end=this.ring.length-1;let vel=null;
    while(i<end){const known=!!(a.P&&this.ring[Math.min(end,i+3)].P),j=known?Math.min(end,i+3):i+1,b=this.ring[j];let g;if(b.P&&a.P){const d=this.rel(b.P,a.P);g=mulP(d,P)}else g=b.turn?rot3(b.turn,P):vel?rot3(vel,P):P;
      const m=this.hop(a,b,pts,P,g,[]);this.dbg=`hop ${i}-${j}: ${pts.length}>${m.length}`;if(m.length<6)return'lost on the way';const q=this.pose(g,m,null);this.dbg+=` fit ${q.k}`;if(q.k<6||q.k<m.length*.35)return'lost on the way';pts=[];for(let k=0;k<q.k;k++)pts.push(m[q.id[k]]);vel=known?null:this.step(q.P,P);P=q.P;a=b;i=j}
    if(this.P&&this.good>=12){const c=centre(P),d=centre(this.P),e=Math.hypot(c[0]-d[0],c[1]-d[1],c[2]-d[2]),an=angleBetween(P,this.P);if(e>.16||an>.07){if(r.n<40&&++this.odd<2)return'disagrees';this.pts=[]}}
    else if(!this.P&&r.n<25&&!(this.wait&&this.agree(this.wait,P)))return this.wait=P,'unsure';
    this.wait=null;this.odd=0;const near=(p,q)=>Math.abs(p.u-q.u)<7&&Math.abs(p.v-q.v)<7;for(const o of this.pts){if(pts.length>=MAX)break;if(o.model&&o.age>20&&pts.length>60)continue;if(!pts.some(p=>near(p,o)))pts.push(o)}
    const q=this.pose(P,pts,this.up),keep=[];for(let k=0;k<q.k;k++)keep.push(pts[q.id[k]]);if(keep.length<7)return'too few';this.pts=keep;this.P=q.P;this.ring[end].P=q.P;this.good=keep.length;this.lostFor=0;return'ok'}
  rel(A,B){const c=[B[0],B[4],B[8],0,B[1],B[5],B[9],0,B[2],B[6],B[10],0],t=centre(B);c[3]=t[0];c[7]=t[1];c[11]=t[2];return mulP(A,c)}
  agree(A,B){const c=centre(A),d=centre(B);return Math.hypot(c[0]-d[0],c[1]-d[1],c[2]-d[2])<.35}
}
