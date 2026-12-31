// Benchmark the built isolated controller; synthetic fixtures, no private game data.
import assert from "node:assert/strict";
import {performance} from "node:perf_hooks";
import { createNotationController } from "../packages/react/dist/notation-controller.js";
const depth=20_000,nodes=[];
for(let i=0;i<=depth;i++){
  nodes.push({id:`m${i}`,parentId:i?`m${i-1}`:null,children:i<depth?[`m${i+1}`,...Array.from({length:4},(_,j)=>`v${i}-${j}`)]:[],...(i?{san:"e4"}:{})});
  for(let j=0;j<4&&i<depth;j++)nodes.push({id:`v${i}-${j}`,parentId:`m${i}`,children:[],san:"d4"});
}
const graph={revision:"r1",rootId:"m0",startingSide:"black",startingFullmove:37,nodes};
const stats=values=>{const sorted=[...values].sort((a,b)=>a-b);return {p50:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)],samples:values.length}};
const admission=[],lookups=[],windows=[],appends=[],heap=[];
for(let run=0;run<5;run++){
  globalThis.gc?.();
  const before=process.memoryUsage().heapUsed,t0=performance.now();
  const c=createNotationController(graph);
  admission.push(performance.now()-t0);heap.push(process.memoryUsage().heapUsed-before);
  assert.equal(c.size,100001);assert.equal(c.lineLength("m0"),20001);
  let digest=0;
  for(let i=0;i<depth;i++) {
    const index=(i*7919)%depth+1,t=performance.now(),p=c.get(`m${index}`);lookups.push(performance.now()-t);
    assert.equal(p.number,37+Math.floor(index/2));digest+=p.ply;
  }
  assert.equal(digest,depth*(depth+1)/2);
  for(let i=0;i<1000;i++){
    const t=performance.now(),window=c.slice("m0",(i*17)%19000,48);windows.push(performance.now()-t);assert.equal(window.length,48);
  }
  let tip="m20000";
  for(let i=0;i<1000;i++){
    const previousRevision=c.revision,id=`new${i}`,t=performance.now();
    c.append({previousRevision,revision:`r${i+2}`,parentId:tip,nodes:[{id,san:"Nf3"}]});appends.push(performance.now()-t);tip=id;
  }
  assert.equal(c.size,101001);
}
console.log(JSON.stringify({runtime:process.version,architecture:process.arch,nodeCount:nodes.length,depth,units:"milliseconds except heapBytes",admission:stats(admission),lookup:stats(lookups),window48:stats(windows),append1:stats(appends),heapBytes:stats(heap),raw:{admission,heap,lookups,windows,appends}},null,2));
