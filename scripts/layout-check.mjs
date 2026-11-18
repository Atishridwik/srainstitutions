import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
await fs.mkdir('docs/visual-audit/layout-revision',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext();
const page=await context.newPage();await page.emulateMedia({reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const reports=[];
for(const [width,height] of [[1920,1080],[1440,900],[2560,1440],[3840,2160],[820,1180],[390,844],[320,568]]) {
  await page.setViewportSize({width,height});
  await page.goto('http://localhost:3001',{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);
  const sections=await page.locator('main>section').evaluateAll(nodes=>nodes.map(n=>({id:n.id,width:n.getBoundingClientRect().width,fontSize:getComputedStyle(n).fontSize,height:n.getBoundingClientRect().height})));
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  reports.push({width,height,overflow,sections});
  if(width===1920||width===390){
    const prefix=`docs/visual-audit/layout-revision/${width}`;
    await page.screenshot({path:prefix+'-hero.png'});
    for(const id of ['why-sra','academics','school-day','admission-enquiry','contact']) {
      await page.locator('#'+id).scrollIntoViewIfNeeded();
      await page.evaluate(id=>scrollTo(0,document.getElementById(id).getBoundingClientRect().top+scrollY-(innerWidth>760?104:84)),id);
      await page.waitForTimeout(250);
      await page.screenshot({path:prefix+'-'+id+'.png'});
    }
    await page.screenshot({path:prefix+'-full.png',fullPage:true});
  }
}
await fs.writeFile('docs/visual-audit/layout-revision/results.json',JSON.stringify({reports,errors},null,2));
console.log(JSON.stringify({reports:reports.map(r=>({width:r.width,overflow:r.overflow,fullWidth:r.sections.every(s=>s.width===r.width)})),errors},null,2));
await browser.close();
