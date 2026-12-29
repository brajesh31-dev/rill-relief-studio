const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/rill-relief-studio/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","archive.html","studio.html","method.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id),read=id=>l(id).textContent();
  await page.locator("#map rect").first().waitFor({state:"visible"});
  async function receipt(count,regions,indices) {
    assert.equal(await read("count"),count+" / 25");
    assert.equal(await read("fraction"),count*4+"%");
    assert.equal(await read("regions"),String(regions));
    const tiles=await page.locator("#map g").evaluateAll(gs=>gs.map(g=>{
      const r=g.querySelector("rect"),box=r.getBoundingClientRect();
      return {cell:Number(g.dataset.cell),level:Number(g.dataset.level),
        region:Number(g.dataset.region),active:r.dataset.active==="true",
        fill:getComputedStyle(r).fill,strokeWidth:getComputedStyle(r).strokeWidth,
        x:Number(r.getAttribute("x")),y:Number(r.getAttribute("y")),width:box.width,height:box.height};
    }));
    assert.equal(tiles.length,25);
    assert.deepEqual(tiles.filter(t=>t.active).map(t=>t.cell),indices);
    assert.equal(new Set(tiles.filter(t=>t.active).map(t=>t.region)).size,regions);
    for(const t of tiles){
      assert.equal(t.x,20+(t.cell%5)*44);
      assert.equal(t.y,20+Math.floor(t.cell/5)*44);
      assert.ok(t.width>0&&t.height>0);
      assert.equal(t.strokeWidth,t.active?"2px":"1px");
      if(t.active) assert.ok(t.region>0&&t.fill!=="rgb(232, 226, 213)");
      else assert.ok(t.region===0&&t.fill==="rgb(232, 226, 213)");
    }
    assert.equal(await page.locator("#levels td").count(),25);
  }
  const rill=[0,1,2,5,6,7,10,11,17,18,19,23,24];
  await receipt(13,2,rill);
  assert.equal(await page.locator('[data-cell="0"] rect').getAttribute("fill"),"#3e4f34");
  assert.equal(await page.locator('[data-cell="12"] rect').getAttribute("fill"),"#e8e2d5");
  const saved=await l("map").innerHTML();
  await l("source").selectOption("drift");
  await l("threshold").focus();
  await page.keyboard.press("End");
  assert.equal(await l("map").innerHTML(),saved);
  const apply=page.getByRole("button",{name:"Apply relief"});
  if(width<=390) await apply.tap(); else await apply.click();
  await receipt(5,5,[0,4,12,20,24]);
  assert.equal(await read("applied"),"drift / 5");
  assert.equal(await read("history"),"1");
  assert.equal(await page.locator('[data-cell="24"]').getAttribute("data-region"),"5");
  await page.locator("summary").click();
  assert.ok(await page.locator("#levels").isVisible());
  assert.equal(await page.locator("#levels td").last().textContent(),"5 · region 5");
  await fit(page,width,motion);
  await l("threshold").focus();
  await page.keyboard.press("Home");
  await apply.click();
  await receipt(17,5,[0,1,3,4,5,6,8,9,12,15,16,18,19,20,21,23,24]);
  await l("undo").click();
  await receipt(5,5,[0,4,12,20,24]);
  await l("reset").click();
  await receipt(13,2,rill);
  assert.equal(await read("history"),"0");
  assert.ok(await l("undo").isDisabled());
  await fit(page,width,motion);
  await page.goto(url+"archive.html");
  await page.getByRole("link",{name:"Open Square enclosure ↗"}).click();
  await page.waitForURL("**/bench.html#basin");
  await page.locator("#map rect").first().waitFor({state:"visible"});
  await receipt(16,1,[0,1,2,3,4,5,9,10,14,15,19,20,21,22,23,24]);
  assert.equal(await l("threshold").inputValue(),"4");
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]
  });
  try {
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [1280,768,390,320]) {
      for(const motion of ["reduce","no-preference"]) await journey(browser,url,width,motion);
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
