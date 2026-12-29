import test from "node:test";
import assert from "node:assert/strict";
import {GRIDS,DEFAULT,classify,measure,normalize,createBench} from "../site/model.mjs";
function oracle(values,t){
  const active=values.map(v=>v>=t);
  const links=Array.from({length:25},(_,i)=>Array.from({length:25},(_,j)=>{
    const distance=Math.abs(Math.floor(i/5)-Math.floor(j/5))+Math.abs(i%5-j%5);
    return active[i]&&active[j]&&distance<=1;
  }));
  for(let k=0;k<25;k++) for(let i=0;i<25;i++) for(let j=0;j<25;j++)
    links[i][j]=links[i][j]||(links[i][k]&&links[k][j]);
  const roots=active.map((v,i)=>v?links[i].findIndex(Boolean):-1);
  const unique=[...new Set(roots.filter(i=>i>=0))];
  return {active,roots,regions:unique.length,count:active.filter(Boolean).length};
}
function compare(values,t){
  const m=classify(values,t),x=oracle(values,t);
  assert.deepEqual(m.active,x.active);
  assert.equal(m.count,x.count);
  assert.equal(m.regions,x.regions);
  assert.equal(m.fraction,x.count/25);
  for(let i=0;i<25;i++) for(let j=0;j<25;j++){
    const same=x.roots[i]>=0&&x.roots[i]===x.roots[j];
    assert.equal(m.region[i]>0&&m.region[i]===m.region[j],same);
  }
}
test("independent transitive closure for four studies and edge grids",()=>{
  const synthetic=[
    Array(25).fill(0),Array(25).fill(5),
    Array.from({length:25},(_,i)=>i%2===0?5:0),
    Array.from({length:25},(_,i)=>i%6===0?5:0),
    Array.from({length:25},(_,i)=>i===4||i===5?5:0),
    Array.from({length:25},(_,i)=>Math.floor(i/5)===2||i%5===2?5:0)
  ];
  let cases=0;
  for(const values of [...Object.values(GRIDS),...synthetic])
    for(let t=1;t<=5;t++){compare(values,t);cases++;}
  assert.equal(cases,50);
  assert.equal(classify(synthetic[0],1).regions,0);
  assert.equal(classify(synthetic[1],5).regions,1);
  assert.equal(classify(synthetic[2],5).regions,13);
  assert.equal(classify(synthetic[3],5).regions,5);
  assert.equal(classify(synthetic[4],5).regions,2);
  assert.equal(classify(synthetic[5],5).regions,1);
});
test("exact preset and bounded complete state transactions",()=>{
  assert.deepEqual(normalize({source:"__proto__",threshold:-100}),{source:"rill",threshold:1});
  assert.throws(()=>classify([1],3));
  assert.throws(()=>classify(Array(25).fill(6),3));
  assert.throws(()=>classify(Array(25).fill(3),0));
  const b=createBench();
  assert.equal(b.apply(DEFAULT),false);
  assert.ok(b.apply({source:"drift",threshold:5}));
  assert.ok(b.undo());
  assert.deepEqual(b.state,DEFAULT);
  for(let i=0;i<40;i++) b.apply({...DEFAULT,threshold:i%5+1});
  assert.equal(b.depth,32);
  b.reset();
  assert.equal(b.depth,0);
  assert.deepEqual(b.state,DEFAULT);
});
