const grid=rows=>Object.freeze(rows.flat());
export const GRIDS=Object.freeze({
  rill:grid([[5,4,3,2,1],[4,4,3,1,0],[3,3,2,1,0],[1,2,3,4,5],[0,1,2,4,5]]),
  ridge:grid([[0,1,3,1,0],[1,3,5,3,1],[2,4,5,4,2],[1,3,5,3,1],[0,1,3,1,0]]),
  basin:grid([[5,4,4,4,5],[4,2,1,2,4],[4,1,0,1,4],[4,2,1,2,4],[5,4,4,4,5]]),
  drift:grid([[5,2,0,3,5],[2,1,0,1,2],[0,0,5,0,0],[2,1,0,1,2],[5,3,0,2,5]])
});
export const DEFAULT=Object.freeze({source:"rill",threshold:3});
export const PRESETS=Object.freeze({
  rill:DEFAULT,ridge:Object.freeze({source:"ridge",threshold:4}),
  basin:Object.freeze({source:"basin",threshold:4}),
  drift:Object.freeze({source:"drift",threshold:3})
});
export function normalize(s={}){
  const n=Number(s.threshold);
  return {
    source:Object.hasOwn(GRIDS,s.source)?s.source:DEFAULT.source,
    threshold:Number.isFinite(n)?Math.max(1,Math.min(5,Math.round(n))):3
  };
}
function neighbors(i){
  const row=Math.floor(i/5),col=i%5;
  return [row>0?i-5:-1,row<4?i+5:-1,col>0?i-1:-1,col<4?i+1:-1].filter(x=>x>=0);
}
export function classify(values,threshold){
  if(values.length!==25||values.some(v=>!Number.isInteger(v)||v<0||v>5))
    throw new RangeError("Expected 25 integer relief levels 0–5");
  if(!Number.isInteger(threshold)||threshold<1||threshold>5)
    throw new RangeError("Expected threshold 1–5");
  const active=values.map(v=>v>=threshold),region=Array(25).fill(0);
  let regions=0;
  for(let i=0;i<25;i++){
    if(!active[i]||region[i]) continue;
    regions++;
    region[i]=regions;
    const stack=[i];
    while(stack.length){
      for(const j of neighbors(stack.pop())){
        if(active[j]&&!region[j]){
          region[j]=regions;
          stack.push(j);
        }
      }
    }
  }
  const count=active.filter(Boolean).length;
  return {active,region,count,regions,fraction:count/25};
}
export function measure(raw){
  const s=normalize(raw),values=GRIDS[s.source];
  return {...s,values,...classify(values,s.threshold)};
}
export function createBench(input=DEFAULT){
  let current=normalize(input),history=[];
  return Object.freeze({
    get state(){return {...current};},
    get depth(){return history.length;},
    apply(draft){
      const next=normalize(draft);
      if(JSON.stringify(next)===JSON.stringify(current)) return false;
      history.push(current);
      if(history.length>32) history.shift();
      current=next;
      return true;
    },
    undo(){
      if(!history.length) return false;
      current=history.pop();
      return true;
    },
    reset(){current=normalize(input);history=[];}
  });
}
