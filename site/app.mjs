import {PRESETS,createBench,measure} from "./model.mjs";
const $=id=>document.getElementById(id);
const ns="http://www.w3.org/2000/svg";
const colors=["#e1d9c7","#ccc4a8","#aaa781","#8c8a59","#666e43","#3e4f34"];
const preset=location.hash.slice(1);
const bench=createBench(Object.hasOwn(PRESETS,preset)?PRESETS[preset]:PRESETS.rill);
function el(tag,attrs,text){
  const node=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,String(v));
  if(text!==undefined) node.textContent=text;
  return node;
}
function sync(){
  $("source").value=bench.state.source;
  $("threshold").value=String(bench.state.threshold);
  $("threshold-out").textContent=$("threshold").value;
}
function render(msg){
  const m=measure(bench.state),map=$("map"),list=$("levels");
  map.replaceChildren();
  list.replaceChildren();
  for(let i=0;i<25;i++){
    const row=Math.floor(i/5),col=i%5,x=20+col*44,y=20+row*44;
    const active=m.active[i],region=m.region[i],value=m.values[i];
    const tile=el("g",{"data-cell":i,"data-level":value,"data-region":region});
    tile.append(el("rect",{
      x,y,width:40,height:40,fill:active?colors[value]:"#e8e2d5",
      stroke:active?"#1e2920":"#b5ad9e","stroke-width":active?2:1,
      "data-active":active?"true":"false"
    }));
    tile.append(el("text",{
      x:x+20,y:y+25,"text-anchor":"middle",fill:active&&value>=4?"#fff9ec":"#20261f",
      "font-size":16
    },value));
    map.append(tile);
    const td=document.createElement("td");
    td.textContent=value+(active?" · region "+region:" · below");
    if(col===0) list.append(document.createElement("tr"));
    list.lastElementChild.append(td);
  }
  $("count").textContent=m.count+" / 25";
  $("fraction").textContent=(m.fraction*100).toFixed(0)+"%";
  $("regions").textContent=m.regions;
  $("applied").textContent=m.source+" / "+m.threshold;
  $("title-map").textContent=m.source+" relief, "+m.count+" active cells, "+m.regions+" regions";
  $("history").textContent=bench.depth;
  $("undo").disabled=!bench.depth;
  $("status").textContent=msg;
}
$("form").addEventListener("input",()=>{
  $("threshold-out").textContent=$("threshold").value;
  $("status").textContent="Draft changed. Apply to register relief.";
});
$("form").addEventListener("submit",e=>{
  e.preventDefault();
  const changed=bench.apply({source:$("source").value,threshold:$("threshold").value});
  sync();
  render(changed?"Relief registered.":"No change.");
});
$("undo").addEventListener("click",()=>{
  bench.undo();
  sync();
  render("Previous relief restored.");
});
$("reset").addEventListener("click",()=>{
  bench.reset();
  sync();
  render("Opening relief restored.");
});
sync();
render("Opening relief.");
