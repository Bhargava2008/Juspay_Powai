// test helper: runs the whole tour without waiting, checks it, returns a report and mid-walk views
window.film=()=>{V.stop=true;document.getElementById('bt').click();const dt=1/60,log=[],mids=[];let i=-1,mv=null,r={},t=0,py=V.S.yaw,px=V.S.x,pz=V.S.y,arrived=null;const wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
 while(V.tour&&t<900){if(V.tour.i!==i||V.move&&V.move!==mv){i=V.tour.i;mv=V.move;r={stop:V.STOPS[i].name,sec:mv?+mv.T.toFixed(1):0,how:mv?.fly?'fly':'walk',maxTurn:0,maxSpeed:0,blocked:0,tight:0};log.push(r);arrived=null}
  const m=V.move,h=m&&!m.fly&&m.t<m.T*.5;V.tick(dt);t+=dt;if(h&&m.t>=m.T*.5)mids.push({...V.S,name:'to '+r.stop});
  r.maxTurn=Math.max(r.maxTurn,Math.abs(wr(V.S.yaw-py))/dt*57.3);r.maxSpeed=Math.max(r.maxSpeed,Math.hypot(V.S.x-px,V.S.y-pz)/dt*1.568);if(r.how==='walk'&&m&&!V.free(V.S.x,V.S.y))r.blocked++;py=V.S.yaw;px=V.S.x;pz=V.S.y;
  if(!V.move&&arrived===null&&V.tour){arrived=1;const p=V.STOPS[i];if(!p.top)r.off=+Math.hypot(V.S.x-p.x,V.S.y-p.y,V.S.z-p.z,wr(V.S.yaw-p.yaw)*.5).toFixed(3)}}
 return{total:Math.round(t),log:log.map(r=>[r.stop,r.how,r.sec+'s',Math.round(r.maxTurn)+'deg/s',r.maxSpeed.toFixed(1)+'m/s','blocked '+r.blocked,'off '+r.off].join(' | ')),mids}}
