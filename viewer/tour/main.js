import * as THREE from 'three';
import {GLTFLoader} from '../three/GLTFLoader.js';
// Guided tour of the textured model. Room units: x,y on the floor, z up; 1 unit = 1.568 m.
const $=i=>document.getElementById(i),D=window.SCENE,cv=$('v'),U=1.568,EYE=D.walk.eye,phone=matchMedia('(pointer:coarse)').matches;
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'}),scene=new THREE.Scene(),C=new THREE.PerspectiveCamera(56,1,.03,90);scene.background=new THREE.Color(0xdfe3e2);R.setPixelRatio(Math.min(devicePixelRatio||1,phone?1.5:2));
let dirty=9,stop=false;const size=()=>{R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;dirty=3};addEventListener('resize',size);size();
const g=D.walk,W=Uint8Array.from(atob(g.bits),c=>c.charCodeAt(0)),free=(x,y)=>{const i=Math.floor((x-g.x0)/g.c),j=Math.floor((y-g.y0)/g.c);if(i<0||j<0||i>=g.nx||j>=g.ny)return false;const k=i*g.ny+j;return W[k>>3]>>(k&7)&1};
// walks keep some distance from furniture where there is room
const W2=Uint8Array.from(atob(g.wide),c=>c.charCodeAt(0)),tight=(x,y)=>{const k=Math.floor((x-g.x0)/g.c)*g.ny+Math.floor((y-g.y0)/g.c);return!(W2[k>>3]>>(k&7)&1)},squeeze=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/(g.c*.5))||1;let t=0;for(let i=0;i<=n;i++)if(tight(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))t++;return t*L/(n+1)};
const nearest=(x,y,R=40)=>{if(free(x,y))return[x,y];let b=null,m=1e9;for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const X=x+a*g.c,Y=y+c*g.c,d=a*a+c*c;if(d<m&&free(X,Y)){m=d;b=[X,Y]}}return b};
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(g.c*.5));for(let i=0;i<=n;i++)if(!free(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};
function route(a,b){a=nearest(...a);b=nearest(...b);if(!a||!b)return null;if(clear(a,b)&&squeeze(a,b)<.25)return[a,b];
 const id=(p)=>Math.floor((p[0]-g.x0)/g.c)*g.ny+Math.floor((p[1]-g.y0)/g.c),pt=k=>[g.x0+(Math.floor(k/g.ny)+.5)*g.c,g.y0+(k%g.ny+.5)*g.c],s=id(a),e=id(b),G=new Float32Array(g.nx*g.ny).fill(1e9),F=new Int32Array(g.nx*g.ny).fill(-1),H=[[0,s]];G[s]=0;
 const push=v=>{H.push(v);let i=H.length-1;while(i&&H[(i-1)>>1][0]>H[i][0]){const p=(i-1)>>1;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=H[i][0])break;[H[c],H[i]]=[H[i],H[c]];i=c}}return r};
 const eb=pt(e);while(H.length){const[,k]=pop();if(k===e)break;const p=pt(k);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){if(!u&&!v)continue;const q=[p[0]+u*g.c,p[1]+v*g.c];if(!free(...q))continue;const n=k+u*g.ny+v,c=G[k]+Math.hypot(u,v)*g.c*(tight(...q)?4:1);if(c<G[n]-1e-6){G[n]=c;F[n]=k;push([c+Math.hypot(q[0]-eb[0],q[1]-eb[1]),n])}}}
 if(F[e]<0)return null;let P=[b],k=F[e];while(k>=0&&k!==s){P.push(pt(k));k=F[k]}P.push(a);P.reverse();const O=[P[0]];let i=0;while(i<P.length-1){let j=P.length-1;const Z=[0];for(let k=i+1;k<P.length;k++)Z.push(Z[k-i-1]+squeeze(P[k-1],P[k]));while(j>i+1&&!(clear(P[i],P[j])&&squeeze(P[i],P[j])<=Z[j-i]+.03))j--;O.push(P[j]);i=j}return O}
const smooth=P=>{let q=P;for(let r=0;r<3;r++){const n=[q[0]];for(let i=1;i<q.length-1;i++){const m=(a,b)=>[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75],c=m(q[i-1],q[i]),d=m(q[i+1],q[i]);clear(c,d)?n.push(c,d):n.push(q[i])}n.push(q[q.length-1]);q=n}return q};
// ---- camera state
const S={x:0,y:0,z:EYE,yaw:0,pitch:0,fov:56},T={yaw:0,pitch:0,fov:56},orb={a:-1.1,e:.95,d:10.5},mid=[.6,.9];let top=false,move=null,tour=null,keys={},vel=[0,0],last='';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),ease=t=>t*t*t*(t*(6*t-15)+10),mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const vfov=f=>{const a=innerWidth/innerHeight;return a>=1.2?f:Math.min(82,2*Math.atan(Math.tan(f*Math.PI/360)*Math.min(1.5,1.2/a))*180/Math.PI)};
// from above, everything over door height is cut away; it closes again as the camera comes down to eye level
const cut=new THREE.Plane(new THREE.Vector3(0,-1,0),0);
const place=()=>{C.position.set(S.x*U,S.z*U,-S.y*U);C.rotation.set(S.pitch,S.yaw-Math.PI/2,0,'YXZ');C.fov=vfov(S.fov);C.updateProjectionMatrix();const open=S.z>EYE+.03;cut.constant=(S.z>1.6?1.72:mix(2.5,1.72,(S.z-EYE)/(1.6-EYE)))*U;R.clippingPlanes=open?[cut]:[]};
const above=()=>{const d=orb.d*Math.max(1,1.35/(innerWidth/innerHeight)),r=d*Math.cos(orb.e);return{x:mid[0]+r*Math.cos(orb.a),y:mid[1]+r*Math.sin(orb.a),z:d*Math.sin(orb.e),yaw:wrap(orb.a+Math.PI),pitch:-orb.e,fov:50,top:true}};
const jump=p=>{Object.assign(S,{x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch,fov:p.fov});Object.assign(T,{yaw:p.yaw,pitch:p.pitch,fov:p.fov});move=null;setTop(!!p.top);place()};
const setTop=t=>{top=t;$('bo').textContent=t?'Walk inside':'Top view'};
// a walk: look where you are heading, then turn to the view at the end
function go(p,done,pace=1){if(p.top)p=above();vel=[0,0];
 if(p.top||S.z>EYE+.2){setTop(!!p.top);const hi=p.top?S:p,Z=Math.max(S.z,p.z)*.8,dy=wrap(p.yaw-S.yaw);move={t:0,T:4.6*Math.max(pace,.75),a:{...S},p,done,fly:[hi.x,hi.y,Z],dy};return}
 const P=route([S.x,S.y],[p.x,p.y]);if(!P){jump(p);done&&done();return}const L=smooth(P);L[0]=[S.x,S.y];L[L.length-1]=[p.x,p.y];const l=[0];for(let i=1;i<L.length;i++)l.push(l[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));const len=l[l.length-1],m={L,l,len,t:0,a:{...S},p,done},n=100;let Y=[S.yaw];
 for(let i=1;i<=n;i++){const e=i/n,a=at(m,e*len),b=at(m,Math.min(len,e*len+.35)),far=Math.hypot(b[0]-a[0],b[1]-a[1])>.05;const w=len<2||e>.6?p.yaw:e<.06||!far?Y[i-1]:Math.atan2(b[1]-a[1],b[0]-a[0]);Y.push(Y[i-1]+wrap(w-Y[i-1]))}
 for(let r=0;r<120;r++)Y=Y.map((v,i)=>i&&i<n?(Y[i-1]+2*v+Y[i+1])/4:v);m.Y=Y;
 // steady pace: time is shared between walking and turning, so a sharp turn slows the walk instead of whipping round
 const K=[0];for(let i=1;i<=n;i++)K.push(K[i-1]+Math.hypot(len/n/.85,(Y[i]-Y[i-1])/.62)+1e-6);m.K=K;m.T=Math.max((K[n]+.5)*pace,.9);move=m}
const at=(m,s)=>{let i=1;while(i<m.l.length-1&&m.l[i]<s)i++;const f=(s-m.l[i-1])/Math.max(m.l[i]-m.l[i-1],1e-6);return[m.L[i-1][0]+(m.L[i][0]-m.L[i-1][0])*f,m.L[i-1][1]+(m.L[i][1]-m.L[i-1][1])*f]};
const turn=dt=>{const k=1-Math.exp(-dt*14);S.yaw+=wrap(T.yaw-S.yaw)*k;S.pitch+=(T.pitch-S.pitch)*k;S.fov+=(T.fov-S.fov)*k};
const HOLD=4.2;
function tick(dt){const frozen=tour&&tour.paused;
 if(move){if(!frozen){const m=move;m.t+=dt;const u=Math.min(m.t/m.T,1);let e=u*u*(3-2*u);if(m.K){const K=m.K,n=K.length-1,c=e*K[n];let i=1;while(i<n&&K[i]<c)i++;e=clamp((i-1+(c-K[i-1])/(K[i]-K[i-1]))/n,0,1);if(u>=1)e=1}else e=ease(u);
  if(m.fly){const f=m.fly,g=1-e;S.x=g*g*m.a.x+2*g*e*f[0]+e*e*m.p.x;S.y=g*g*m.a.y+2*g*e*f[1]+e*e*m.p.y;S.z=g*g*m.a.z+2*g*e*f[2]+e*e*m.p.z;S.yaw=m.a.yaw+m.dy*e;S.pitch=mix(m.a.pitch,m.p.pitch,e)}
  else{const q=at(m,e*m.len),v=e*(m.Y.length-1),i=Math.min(m.Y.length-2,Math.floor(v));S.x=q[0];S.y=q[1];S.z=mix(m.a.z,m.p.z,e);S.yaw=mix(m.Y[i],m.Y[i+1],v-i);S.pitch=mix(m.a.pitch,m.p.pitch,e)*(1-Math.min(1,Math.min(e,1-e)*5)*.5)}
  S.fov=mix(m.a.fov,m.p.fov,e);T.yaw=S.yaw;T.pitch=S.pitch;T.fov=S.fov;if(u>=1){S.yaw=T.yaw=wrap(S.yaw);move=null;m.done&&m.done()}}}
 else if(top){if(!frozen){if(tour)orb.a+=dt*.07;orb.a+=((keys.arrowright?1:0)-(keys.arrowleft?1:0))*dt;Object.assign(S,above());T.yaw=S.yaw;T.pitch=S.pitch;T.fov=S.fov}}
 else{turn(dt);const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),r=(keys.d?1:0)-(keys.a?1:0);T.yaw+=((keys.arrowleft||keys.q?1:0)-(keys.arrowright||keys.e?1:0))*dt*1.3;const sp=keys.shift?1.9:1,n=Math.hypot(f,r)||1,c=Math.cos(S.yaw),s=Math.sin(S.yaw),k=Math.min(1,dt*7);vel[0]+=((f*c+r*s)/n*sp-vel[0])*k;vel[1]+=((f*s-r*c)/n*sp-vel[1])*k;const dx=vel[0]*dt,dy=vel[1]*dt;if(Math.hypot(dx,dy)>1e-5){if(free(S.x+dx,S.y+dy)){S.x+=dx;S.y+=dy}else if(free(S.x+dx,S.y))S.x+=dx;else if(free(S.x,S.y+dy))S.y+=dy}}
 if(tour&&!frozen&&!move){tour.hold+=dt;const p=tour.L[tour.i],k=tour.hold/HOLD;if(!top)S.yaw=T.yaw=p.yaw+Math.sin(Math.min(k,1)*Math.PI*2)*.07;if(k>=1)step(1)}
 if(tour){const b=$('seg').children;for(let i=0;i<b.length;i++)b[i].firstChild.style.width=(i<tour.i?100:i>tour.i||move?0:Math.min(100,tour.hold/HOLD*100))+'%'}
 place();const k=[S.x,S.y,S.z,S.yaw,S.pitch,S.fov].map(v=>v.toFixed(4)).join();if(k!==last){last=k;dirty=2}}
// ---- pointer: drag to look, click the floor to walk, wheel or pinch to zoom
const pts=new Map();let down=null,pinch=0;const lim=v=>clamp(v,-1.3,1.2),zoom=k=>{if(top)orb.d=clamp(orb.d*k,4,16);else T.fov=clamp(T.fov*k,25,72)};
const rc=new THREE.Raycaster(),ray=(x,y)=>{if(top)return null;rc.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),C);const d=rc.ray.direction;if(d.y>-1e-3)return null;const t=-C.position.y/d.y,p=[(C.position.x+d.x*t)/U,-(C.position.z+d.z*t)/U];return Math.hypot(p[0]-S.x,p[1]-S.y)<9?p:null};
cv.addEventListener('pointerdown',e=>{cv.focus();cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);down=[e.clientX,e.clientY,0];cv.classList.add('drag');shut()});
cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o){if(!phone&&!tour){const p=ray(e.clientX,e.clientY),q=p&&nearest(p[0],p[1],6),r=$('ring');if(q){r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';r.style.opacity=.75}else r.style.opacity=0}return}
 const dx=e.clientX-o[0],dy=e.clientY-o[1];pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size>1){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d;down&&(down[2]=99);return}
 if(down)down[2]+=Math.abs(dx)+Math.abs(dy);if(down&&down[2]>5){if(tour)endTour();if(move&&!halt())return;if(top){orb.a-=dx*.005;orb.e=clamp(orb.e+dy*.004,.35,1.5);return}const k=C.fov*Math.PI/180/innerHeight*1.15;T.yaw=T.yaw+dx*k;T.pitch=lim(T.pitch+dy*k);$('ring').style.opacity=0}});
const up=e=>{pts.delete(e.pointerId);pinch=0;cv.classList.remove('drag');if(down&&down[2]<=5&&e.type==='pointerup'&&!tour){const p=ray(e.clientX,e.clientY),q=p&&nearest(p[0],p[1],14);if(q){go({x:q[0],y:q[1],z:g.eye,yaw:Math.hypot(q[0]-S.x,q[1]-S.y)>.8?Math.atan2(q[1]-S.y,q[0]-S.x):S.yaw,pitch:clamp(S.pitch,-.2,.15),fov:S.fov},null,.6)}}down=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0008))},{passive:false});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(k==='escape'){shut();endTour();return}if(e.target.tagName==='BUTTON'&&(k===' '||k==='enter'))return;if(k===' '&&tour){pause();return}if('wasdqe'.includes(k)&&k.length===1||k.startsWith('arrow')||k==='shift'){if(k!=='shift'){e.preventDefault();endTour();if(move&&!halt())return}keys[k]=1}});addEventListener('keyup',e=>{delete keys[e.key.toLowerCase()]});addEventListener('blur',()=>keys={});
// ---- places, tour, map
let tm;const say=t=>{$('here').textContent=t;$('here').classList.add('on');clearTimeout(tm);tm=setTimeout(()=>$('here').classList.remove('on'),2600)};
const shut=()=>{$('places').classList.remove('on');$('bp').setAttribute('aria-expanded','false')};
const halt=()=>{if(!move)return true;if(move.fly)return false;move=null;T.yaw=S.yaw;T.pitch=S.pitch;T.fov=S.fov;return true};
const STOPS=[{name:'The whole office',top:true},...D.places],imgs=[];
D.places.forEach((p,i)=>{const b=document.createElement('button'),im=new Image;im.alt='';imgs.push(im);const s=document.createElement('span');s.textContent=p.name;b.append(im,s);b.onclick=()=>{shut();endTour();go(p,()=>say(p.name),.6)};$('places').append(b)});STOPS.forEach(()=>{const t=document.createElement('i');t.append(document.createElement('b'));$('seg').append(t)});
function show(){$('tc').textContent=`${tour.i+1}/${STOPS.length}`;$('tn').textContent=STOPS[tour.i].name}
function step(d){const n=tour.i+d;if(n<0)return;if(n>=STOPS.length){endTour();return}tour.i=n;tour.hold=0;tour.paused=false;$('tp').textContent='Pause';show();go(STOPS[n])}
const pause=()=>{tour.paused=!tour.paused;$('tp').textContent=tour.paused?'Play':'Pause'},endTour=()=>{if(!tour)return;tour=null;halt();$('tour').classList.remove('on');$('bar').style.display=''};
$('bt').onclick=()=>{shut();tour={i:-1,hold:0,paused:false,L:STOPS};$('bar').style.display='none';$('tour').classList.add('on');$('ring').style.opacity=0;step(1)};$('tp').onclick=pause;$('tb').onclick=()=>step(-1);$('tf').onclick=()=>step(1);$('tx').onclick=endTour;
$('bo').onclick=()=>{shut();if(move&&!halt())return;go(top?D.places[0]:{top:true},null,.8)};
$('bp').onclick=()=>$('bp').setAttribute('aria-expanded',String($('places').classList.toggle('on')));$('bm').onclick=()=>$('map').classList.toggle('off');$('bf').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});if(phone)$('map').classList.add('off');
const mc=$('m'),mx=mc.getContext('2d'),B=D.plan.box,ms=460/(B[2]-B[0]);mc.width=460;mc.height=Math.round((B[3]-B[1])*ms);const X=x=>(x-B[0])*ms,Y=y=>mc.height-(y-B[1])*ms;const base=document.createElement('canvas');base.width=mc.width;base.height=mc.height;{const c=base.getContext('2d');const poly=(p,f,s,w)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(X(q[0]),Y(q[1])):c.moveTo(X(q[0]),Y(q[1])));if(f){c.closePath();c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};D.plan.floor.forEach(p=>poly(p,'#ffffff14'));D.plan.things.forEach(p=>poly(p,'#ffffff33'));D.plan.walls.forEach(p=>poly(p.p,null,p.g?'#9fd0d6':'#f5f3ef',p.g?3:5));}
function map(){if($('map').classList.contains('off'))return;mx.clearRect(0,0,mc.width,mc.height);mx.drawImage(base,0,0);for(const p of D.places){mx.beginPath();mx.arc(X(p.x),Y(p.y),6,0,7);mx.fillStyle='#ffffffb0';mx.fill()}const x=X(S.x),y=Y(S.y),h=.5;if(S.z>1.6)return;mx.beginPath();mx.moveTo(x,y);mx.arc(x,y,58,-S.yaw-h,-S.yaw+h);mx.closePath();mx.fillStyle='#f2b54455';mx.fill();mx.beginPath();mx.arc(x,y,9,0,7);mx.fillStyle='#f2b544';mx.fill();mx.lineWidth=3;mx.strokeStyle='#16181a';mx.stroke()}
mc.onclick=e=>{const r=mc.getBoundingClientRect(),x=B[0]+(e.clientX-r.left)/r.width*(B[2]-B[0]),y=B[3]-(e.clientY-r.top)/r.height*(B[3]-B[1]);endTour();if(move&&!halt())return;let b=null,m=.3;for(const p of D.places){const d=Math.hypot(p.x-x,p.y-y);if(d<m){m=d;b=p}}if(b)go(b,()=>say(b.name),.6);else{const q=nearest(x,y,20);q&&go({x:q[0],y:q[1],z:g.eye,yaw:S.yaw,pitch:-.06,fov:56},null,.6)}};
// ---- load the model, make the menu pictures from it, start
const small=()=>{R.setPixelRatio(1);R.setSize(320,180,false);C.aspect=16/9;const keep={...S};D.places.forEach((p,i)=>{Object.assign(S,p);place();C.fov=p.fov;C.updateProjectionMatrix();R.render(scene,C);imgs[i].src=cv.toDataURL('image/jpeg',.8)});Object.assign(S,keep);R.setPixelRatio(Math.min(devicePixelRatio||1,phone?1.5:2));size()};
const fail=e=>{$('lt').textContent='Could not open the 3D model. Try Chrome or Edge.';console.error(e)};
const done=m=>{m.scene.traverse(o=>{if(o.isMesh){const a=o.material;if(a.map){a.map.anisotropy=R.capabilities.getMaxAnisotropy();a.map.needsUpdate=true}if(a.transparent)a.depthWrite=false}});scene.add(m.scene);small();jump(above());$('lb').style.width='100%';$('load').classList.add('gone');window.V.ready=true;if(!phone)say('Drag to turn the model · press Take the tour');
 let t0=performance.now();const loop=t=>{const dt=clamp((t-t0)/1000,0,.05);t0=t;if(!stop){tick(dt);if(dirty>0){dirty--;map();R.render(scene,C)}}requestAnimationFrame(loop)};requestAnimationFrame(loop)};
window.V={S,T,D,STOPS,orb,go,jump,tick,free,route,step,scene,C,R,above,draw(){map();R.render(scene,C)},set stop(v){stop=v},get tour(){return tour},get move(){return move},get top(){return top}};
$('lb').style.width='40%';const L=new GLTFLoader(),el=$('glb');if(el){setTimeout(()=>{const s=atob(el.textContent.trim()),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);el.remove();L.parse(a.buffer,'',done,fail)},30)}else L.load('../../Powai-Office.glb',done,undefined,fail);
