import {restore,serialize,tick} from './living.mjs';
self.onmessage=({data})=>{try{const s=restore(data.state),n=Math.min(2400,Math.max(1,Math.floor(data.months)));for(let i=0;i<n;i+=12){tick(s,Math.min(12,n-i));if(i%120===0)self.postMessage({progress:Math.min(n,i+12),total:n});}self.postMessage({state:serialize(s)});}catch(e){self.postMessage({error:e.message});}};
