import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={environment:'Local production build on port 3005, Chrome, no network or CPU throttling. These are lab observations, not field Core Web Vitals or Lighthouse scores.',pages:[]};
for(const [width,height] of [[1440,900],[390,844]]) {
  const context=await browser.newContext({viewport:{width,height}});
  const page=await context.newPage();
  await page.addInitScript(()=>{
    window.measurements={lcp:0,cls:0};
    new PerformanceObserver(list=>{for(const e of list.getEntries())window.measurements.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.measurements.cls+=e.value;}).observe({type:'layout-shift',buffered:true});
  });
  await page.goto('http://127.0.0.1:3005',{waitUntil:'networkidle'});
  const measurements=await page.evaluate(()=>({...window.measurements,resourceBytes:performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,0)}));
  const publicAxe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  const simplify=v=>v.map(e=>({id:e.id,impact:e.impact,nodes:e.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
  report.pages.push({app:'public',width,height,measurements,violations:simplify(publicAxe.violations)});
  const config=JSON.parse(await fs.readFile('.data/local-config.json','utf8'));
  await page.goto('http://localhost:3002/login',{waitUntil:'networkidle'});
  await page.getByLabel('Email address').fill('admin@example.test');
  await page.getByLabel('Password',{exact:true}).fill(config.password);
  await page.getByRole('button',{name:'Sign in',exact:true}).click();
  await page.waitForURL('http://localhost:3002/');await page.waitForTimeout(600);
  const adminAxe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  report.pages.push({app:'admin',width,height,violations:simplify(adminAxe.violations)});
  await context.close();
}
await fs.writeFile('docs/quality-results.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));await browser.close();
