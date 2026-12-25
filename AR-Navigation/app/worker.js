// Runs beside the page so the camera picture never stutters: finds the position in single pictures.
import * as ort from './ort/ort.wasm.min.mjs';import {readMap,makeFinder} from './finder.js';
const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer()};let F=null;
(async()=>{try{ort.env.wasm.wasmPaths=new URL('./ort/',import.meta.url).href;ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,Math.max(1,(navigator.hardwareConcurrency||2)-2)):1;ort.env.logLevel='error';
  const o={executionProviders:['wasm']},[a,b,m]=await Promise.all([get('./xfeat.onnx'),get('./mm.onnx'),get('./map.bin')]);postMessage({t:'step',v:.5});const net=await ort.InferenceSession.create(new Uint8Array(a),o),mm=await ort.InferenceSession.create(new Uint8Array(b),o);postMessage({t:'step',v:.8});const M=readMap(m);F=makeFinder(ort,net,mm,M);
  await F.details(new Float32Array(320*320).map((_,i)=>(i*7919)%255),320,320);postMessage({t:'ready',threads:ort.env.wasm.numThreads})}catch(e){postMessage({t:'fail',why:String(e&&e.message||e)})}})();
onmessage=async e=>{const q=e.data;try{const g=new Float32Array(q.gray.length);for(let i=0;i<g.length;i++)g[i]=q.gray[i];const r=await F.locate({...q,gray:g});delete r.id;postMessage({t:'found',id:q.id,r})}catch(x){postMessage({t:'found',id:q.id,r:{n:0,error:String(x)}})}};
