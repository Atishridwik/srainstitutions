import {chromium,expect}from'@playwright/test';
import AxeBuilder from'@axe-core/playwright';
import fs from'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true}),context=await browser.newContext(),page=await context.newPage();const results={hosts:[],responsive:[],accessibility:[],errors:[]};
page.on('pageerror',e=>results.errors.push(e.message));
try{
 for(const[port,label,admin]of[[3001,'SRA International School',false],[3008,'SRA Little Buds Academy',false],[3002,'SRA International School',true],[3007,'SRA Little Buds Academy',true],[3006,'SRA Super Admin',true]]){
   const response=await page.goto(`http://localhost:${port}${admin?'/login':''}`);expect(response.ok()).toBe(true);expect(await page.title()).toContain(label.replace(' School',' School'));
   const forbidden=await page.request.get(`http://localhost:${port}/sra-admin-area/api/manage/enquiries`);expect(forbidden.status()).toBe(404);
   const spoof=await page.request.get(`http://localhost:${port}/api/manage/enquiries`,{headers:{'x-sra-school':'international','x-sra-portal':'superadmin'}});expect([401,403,404]).toContain(spoof.status());
   results.hosts.push({port,title:await page.title(),status:response.status(),privateRouteDenied:true});
   for(const[width,height]of[[320,568],[390,844],[768,1024],[1440,900],[1920,1080]]){await page.setViewportSize({width,height});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);results.responsive.push({port,width,overflow});expect(overflow).toBe(false);}
   await page.setViewportSize({width:1440,height:900});await page.screenshot({path:`docs/dual-school/unified-${port}.png`});const scan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();results.accessibility.push({port,violations:scan.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});
 }
 await fs.writeFile('docs/dual-school/unified-host-results.json',JSON.stringify(results,null,2));console.log(JSON.stringify({hosts:results.hosts,viewports:results.responsive.length,violations:results.accessibility,errors:results.errors}));
}finally{await browser.close()}
