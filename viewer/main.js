import * as THREE from 'three';
import {GLTFLoader} from './three/GLTFLoader.js';
const U=1.568,q=new URLSearchParams(location.search),V=(x,y,z)=>new THREE.Vector3(x*U,z*U,-y*U),$=i=>document.getElementById(i);
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:q.has('cmp')});document.body.prepend(R.domElement);R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new THREE.Scene();S.background=new THREE.Color(0xdfe3e2);const C=new THREE.PerspectiveCamera(62,1,.03,80);
const spots={'Entrance':[6.2,-1,-1,.15,-.1],'Main aisle':[2.2,-.6,-1,.12,-.12],'Welcome board':[5.35,-.75,-.75,-.66,-.25],'Glass partition':[2.6,.95,-.3,-1,-.02],'Lounge':[-2.75,.95,-1,-.3,-.18],'Foosball':[-1.4,.95,-1,.55,-.4],'Pegboard':[-3.75,1.45,-1,.02,-.02],'PC corner':[-3.8,1.75,0,1,-.5],'Poster':[.42,2.66,.03,1,-.6],'Whiteboard':[-1.75,1.75,-.08,1,-.1],'Meeting room':[2.6,.95,.25,1,-.08]};
let yaw=0,pitch=0,top=false,orb={a:.6,e:.95,d:17},cen=V(.4,.9,0),keys={},root;
function look(d){yaw=Math.atan2(-d.x,-d.z);pitch=Math.asin(d.y/d.length())}
function go(n){const s=spots[n];setTop(false);C.position.copy(V(s[0],s[1],1));look(V(s[2],s[3],s[4]))}
const clip=new THREE.Plane(new THREE.Vector3(0,-1,0),1.72*U);
function setTop(t){top=t;R.clippingPlanes=t?[clip]:[];$('top').textContent=t?'Walk inside':'Top view'}
for(const n in spots){const b=document.createElement('button');b.textContent=n;b.onclick=()=>go(n);$('spots').append(b)}
$('top').onclick=()=>top?go('Main aisle'):setTop(true);
function size(){R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}addEventListener('resize',size);size();
let drag=null,moved=0;const el=R.domElement;el.style.touchAction='none';
el.onpointerdown=e=>{drag=[e.clientX,e.clientY];moved=0;el.setPointerCapture(e.pointerId)};
el.onpointermove=e=>{if(!drag)return;const x=e.clientX-drag[0],y=e.clientY-drag[1];moved+=Math.abs(x)+Math.abs(y);drag=[e.clientX,e.clientY];if(top){orb.a-=x*.005;orb.e=Math.max(.15,Math.min(1.55,orb.e+y*.005))}else{yaw+=x*.0035;pitch=Math.max(-1.45,Math.min(1.45,pitch+y*.0035))}};
const ray=new THREE.Raycaster();let goal=null;
const inside=p=>{const x=p.x/U,y=-p.z/U;return x>-4.9&&x<6.6&&y<3.45&&(y>-1.62||x<-9)&&!(x<-2.67&&y<-.9)&&!(x>4.38&&y>.22)&&!(x>1.65&&y>1.68)};
el.onpointerup=e=>{drag=null;if(moved<6&&!top&&root){ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),C);const d=ray.ray.direction,o=ray.ray.origin;if(d.y<-.03){const p=o.clone().addScaledVector(d,-o.y/d.y);if(inside(p)&&p.distanceTo(o)<14)goal=p.setY(U)}}};
el.addEventListener('wheel',e=>{if(top)orb.d=Math.max(5,Math.min(30,orb.d*(1+e.deltaY*.001)));else{C.fov=Math.max(25,Math.min(80,C.fov+e.deltaY*.02));C.updateProjectionMatrix()}},{passive:true});
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code=='KeyT')$('top').click()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>keys={});
const clock=new THREE.Clock();
function frame(){const dt=Math.min(clock.getDelta(),.05);if(top){C.position.set(cen.x+orb.d*Math.cos(orb.e)*Math.sin(orb.a),orb.d*Math.sin(orb.e),cen.z+orb.d*Math.cos(orb.e)*Math.cos(orb.a));C.up.set(0,1,0);C.lookAt(cen)}else{C.rotation.set(pitch,yaw,0,'YXZ');const f=(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0),s=(keys.KeyD||0)-(keys.KeyA||0);yaw+=((keys.ArrowLeft||0)-(keys.ArrowRight||0))*dt*1.6;if(f||s){goal=null;const v=(keys.ShiftLeft?4.5:2)*dt,p=C.position,a=new THREE.Vector3((-Math.sin(yaw)*f+Math.cos(yaw)*s)*v,0,(-Math.cos(yaw)*f-Math.sin(yaw)*s)*v);for(const k of['x','z']){const n=p.clone();n[k]+=a[k];if(inside(n)||!inside(p))p.copy(n)}}else if(goal){C.position.lerp(goal,1-Math.exp(-4*dt));if(C.position.distanceTo(goal)<.02)goal=null}}R.render(S,C);requestAnimationFrame(frame)}
const done=g=>{root=g.scene;root.traverse(o=>{if(o.isMesh){const m=o.material;if(m.map){m.map.anisotropy=R.capabilities.getMaxAnisotropy();m.map.needsUpdate=true}if(m.transparent)m.depthWrite=false}});S.add(root);$('load').remove();window.ready=true;if(!q.has('cmp')){go('Entrance');frame()}};
const L=new GLTFLoader(),b=$('glb');if(b&&b.textContent.length>99){const s=atob(b.textContent.trim()),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);b.remove();L.parse(a.buffer,'',done,e=>$('load').textContent='Could not load the model: '+e)}else L.load('../Powai-Office.glb',done);
if(q.has('cmp')){for(const e of document.querySelectorAll('.ui'))e.style.display='none';window.sheet=async(a,b)=>{const vs=(await(await fetch('../check/views.json')).json()).slice(a,b),c=document.createElement('canvas'),w=620,h=349;c.width=w*4;c.height=h*Math.ceil(vs.length/2);const x=c.getContext('2d');R.setPixelRatio(1);R.setSize(w,h);C.fov=2*Math.atan(531/2404.67)*180/Math.PI;C.aspect=w/h;C.updateProjectionMatrix();for(let i=0;i<vs.length;i++){const v=vs[i];C.position.set(...v.pos);C.up.set(...v.up);C.lookAt(v.pos[0]+v.fwd[0],v.pos[1]+v.fwd[1],v.pos[2]+v.fwd[2]);R.render(S,C);const X=(i%2)*2*w,Y=(i>>1)*h,I=new Image();I.src='../check/f/'+v.frame;await I.decode();x.drawImage(I,X,Y,w,h);x.drawImage(R.domElement,X+w,Y,w,h);x.fillStyle='#ff0';x.font='bold 22px sans-serif';x.fillText('video '+v.t+'s',X+8,Y+24);x.fillStyle='#d00';x.fillText('model',X+w+8,Y+24)}document.body.innerHTML='';document.body.style.overflow='auto';c.style.width='100%';document.body.append(c);return c.height}}
window.dbg={C,go,setTop,orb};
