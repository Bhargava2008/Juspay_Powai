// Is the carpet really visible where an arrow should lie? Fixed furniture is known from the office model;
// chairs, bags and people move, so for those the live picture is compared with the carpet that should be there.
// the outline of what is painted, a little fattened: [ahead, sideways]
const ARROW=[-1,-.5,0,.5,1].flatMap(t=>[.34,-.34].map(w=>[.15*(.63-.752*Math.abs(t)+w),.15*t*1.02])),RING=[[0,0],...[0,1,2,3,4,5,6,7].map(k=>[.285*Math.cos(k*Math.PI/4),.285*Math.sin(k*Math.PI/4)])];
export function makeSight(cast,map,g){
  const nx=g.nx*2,ny=g.ny*2,c=g.c/2,lo=new Uint8Array(nx*ny),hi=new Uint8Array(nx*ny);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){let a=255,b=0;for(let u=-2;u<3;u++)for(let v=-2;v<3;v++){const p=i+u,q=j+v;if(p<0||q<0||p>=nx||q>=ny)continue;const t=map[p*ny+q];if(t<a)a=t;if(t>b)b=t}lo[i*ny+j]=a;hi[i*ny+j]=b}
  let gain=0,best=0;const S=6,memo=new Map();
  // d: colour picture (r,g,b,a), w,h; P: pose; f: focal in pixels; cx,cy: middle of the lens. list: [x,y,dir,kind,strength,size]. gives 0..1 for each
  return function sight(d,w,h,P,f,list,cx=w/2,cy=h/2,time=0){
    const C=[-(P[0]*P[3]+P[4]*P[7]+P[8]*P[11]),-(P[1]*P[3]+P[5]*P[7]+P[9]*P[11]),-(P[2]*P[3]+P[6]*P[7]+P[10]*P[11])],out=[],T=[];
    for(const a of list){const R=(a[3]?.27:.165)*a[5],co=Math.cos(a[2]),si=Math.sin(a[2]),o=[];let inn=0,block=0;
      for(let q=0;q<S*S;q++){const s=((q%S+.5)/S*2-1)*R,t=((Math.floor(q/S)+.5)/S*2-1)*R,x=a[0]+co*t+si*s,y=a[1]+si*t-co*s,z=P[8]*x+P[9]*y+P[11];if(z<.12)continue;const u=(P[0]*x+P[1]*y+P[3])/z*f+cx,v=(P[4]*x+P[5]*y+P[7])/z*f+cy;if(u<1||v<1||u>=w-1||v>=h-1)continue;inn++;
        // the model, a little fattened: rays to its outline
        const i=Math.floor((x-g.x0)/c),j=Math.floor((y-g.y0)/c);if(i<0||j<0||i>=nx||j>=ny)continue;const k=((v|0)*w+(u|0))*4,r=d[k],gg=d[k+1],b=d[k+2],l=(r+gg+b)/3,m=i*ny+j;o.push([l,lo[m],hi[m],Math.max(r,gg,b)-Math.min(r,gg,b)])}
      for(const[t,s]of a[3]?RING:ARROW){const dx=a[0]+(co*t+si*s)*a[5]-C[0],dy=a[1]+(si*t-co*s)*a[5]-C[1],dz=.012-C[2],n=Math.hypot(dx,dy,dz),q2=cast(C[0],C[1],C[2],dx/n,dy/n,dz/n,n-.03);if(q2&&!q2.glass)block++;else if(q2)block+=.34}
      T.push({o,inn,block})}
    // how bright this camera sees the carpet: learned from all the floor in the picture, never from the arrow spots alone (a chair could fill those)
    const V=[],st=Math.max(8,Math.round(Math.max(w,h)/27));for(let v=st>>1;v<h-3;v+=st)for(let u=st>>1;u<w-3;u+=st){const a=(u-cx)/f,e=(v-cy)/f,dx=P[0]*a+P[4]*e+P[8],dy=P[1]*a+P[5]*e+P[9],dz=P[2]*a+P[6]*e+P[10];if(dz>-.12)continue;const t=-C[2]/dz;if(t>4)continue;const i=Math.floor((C[0]+t*dx-g.x0)/c),j=Math.floor((C[1]+t*dy-g.y0)/c);if(i<2||j<2||i>=nx-2||j>=ny-2)continue;const N=Math.hypot(dx,dy,dz),q=cast(C[0],C[1],C[2],dx/N,dy/N,dz/N,t*N-.03);if(q&&!q.glass)continue;
      let s=0,m=0,z=0;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++){const X=u+x*2,Y=v+y*2;if(X<0||Y<0||X>=w||Y>=h)continue;const k=(Y*w+X)*4;s+=d[k]+d[k+1]+d[k+2];z+=3}for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)m+=map[(i+x)*ny+j+y];V.push(Math.log(s/z/(m/9)+1e-3))}
    let most=0,at=0;for(let q=-.7;q<=.5;q+=.03){let k=0;for(const v of V)if(Math.abs(v-q)<.15)k++;if(k>most){most=k;at=q}}const part=V.length?most/V.length:0;
    if(most>=12&&part>.25){let s=0,k=0;for(const v of V)if(Math.abs(v-at)<.17){s+=v;k++}const now=Math.exp(s/k),sure=Math.min(1,(part-.25)/.3)*Math.min(1,most/60);if(!gain||sure>best+.25){gain=now;best=sure}else{gain+=(Math.min(gain*1.3,Math.max(gain*.77,now))-gain)*.12*sure;best=Math.max(best*.995,sure)}}
    list.forEach((a,n)=>{const t=T[n];let v=1;if(!gain)v=0;else if(t.inn>=5&&t.o.length>=5){let bad=0;for(const[l,p,q,s]of t.o){const x=l/gain;if(x<p*.56||x>q*1.6||s>58+l*.16)bad++}t.bad=bad/t.o.length;if(t.bad>.09)v=0}else if(!t.inn)v=0;if(t.block>=1)v=0;out.push(v);t.v=v});sight.last=T;sight.gain=gain;return out}}
