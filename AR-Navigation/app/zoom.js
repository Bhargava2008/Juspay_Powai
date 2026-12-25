// The page is never told how wide the phone's lens is. It is worked out from a few views, keeping the ones that say the most.
import {calibrate} from './geom.js';
export class Zoom{
  constructor(){this.pool=[];this.seen=0;this.f=0;this.sure=0}
  add(r){this.seen++;const own=calibrate([r]);this.pool.push({r,s:own.sure,f:own.focal,k:this.seen});this.pool.sort((a,b)=>b.s-a.s);if(this.pool.length>6)this.pool.length=6;
    // views that clearly speak are used alone; doubtful ones only help while there is nothing better
    const top=this.pool[0].s,use=this.pool.filter(p=>p.s>=Math.min(1.5,top*.35)),c=calibrate(use.map(p=>p.r));this.f=c.focal;this.sure=c.sure;this.used=use.length;
    // two telling views that disagree: not sure yet
    const say=use.filter(p=>p.s>2.2);if(say.length>1){const v=say.map(p=>p.f),d=Math.max(...v)/Math.min(...v)-1;if(d>.05)this.sure=Math.min(this.sure,3)}
    return this.sure>4&&this.pool[0].s>2.2}
}
