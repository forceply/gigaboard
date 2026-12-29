import { expect, test } from "@playwright/test";
import type { ControlledLibrary } from "../../src/controlled.js";
const libraries: ControlledLibrary[] = ["gigaboard","chessground","react-chessboard","lightsquare","cm-chessboard","chessiro","ultrachess"];
const initial = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
for (const library of (process.env["GB_ORDER"] === "reverse" ? [...libraries].reverse() : libraries)) {
  test(`cold controlled ready and memory — ${library}`, async ({ browser }, info) => {
    const samples = [];
    for (let repeat=0;repeat<3;repeat++) {
      const context = await browser.newContext({ viewport:{width:1280,height:900},serviceWorkers:"block" });
      const page=await context.newPage();
      const nonLocalRequests:string[]=[];
      page.on("request", req=>{const u=new URL(req.url()); if ((u.protocol==="https:"||u.protocol==="http:") && u.hostname!=="localhost" && u.hostname!=="127.0.0.1") nonLocalRequests.push(req.url());});
      const cdp=await context.newCDPSession(page);
      await cdp.send("Performance.enable");
      await cdp.send("HeapProfiler.collectGarbage");
      const before=await cdp.send("Performance.getMetrics");
      const t=performance.now();
      await page.goto(`http://localhost:5175/controlled.html?library=${library}`,{waitUntil:"domcontentloaded"});
      await page.waitForFunction(() => window.__controlledBench__ || window.__controlledError__);
      const coldReadyMs=performance.now()-t;
      expect(await page.evaluate(() => window.__controlledError__)).toBeUndefined();
      const state=await page.evaluate(() => ({
        placement:window.__controlledBench__!.placement(),
        mountMs:window.__controlledBench__!.mountMs,
        verification:window.__controlledBench__!.verification,
      }));
      expect(state.placement).toBe(initial);
      await page.evaluate(async ()=>{
        const images=[...document.querySelectorAll<HTMLImageElement>("#board img")];
        await Promise.all(images.map(img=>img.decode()));
        if(images.some(img=>img.naturalWidth<=0)) throw new Error("Undecoded board image");
      });
      const coldAssetReadyMs=performance.now()-t;
      await page.evaluate(() => new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
      await cdp.send("HeapProfiler.collectGarbage");
      const after=await cdp.send("Performance.getMetrics");
      const dom=await cdp.send("Memory.getDOMCounters");
      const heap=(x:typeof after)=>x.metrics.find(m=>m.name==="JSHeapUsedSize")?.value??0;
      samples.push({coldReadyMs,coldAssetReadyMs,mountMs:state.mountMs,verification:state.verification,nonLocalRequests,jsHeapBytes:heap(after),jsHeapDeltaBytes:heap(after)-heap(before),domNodes:dom.nodes,documents:dom.documents});
      await page.evaluate(()=>window.__controlledBench__!.destroy());
      await context.close();
    }
    await info.attach(`cold-controlled-${library}.json`,{contentType:"application/json",body:JSON.stringify({library,samples},null,2)});
  });
}
