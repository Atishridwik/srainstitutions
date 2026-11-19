import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import{randomBytes}from'node:crypto';
const account=JSON.parse(await fs.readFile('.data/superadmin-account.json','utf8'));
const browser=await chromium.launch({channel:'chrome',headless:true});
const owner=await browser.newPage();const results={};
try{
 await owner.goto('http://localhost:3006/login');await owner.getByLabel('Username',{exact:true}).fill(account.username);await owner.getByLabel('Password',{exact:true}).fill(account.password);await owner.getByRole('button',{name:'Log in',exact:true}).click();await expect(owner.getByRole('heading',{name:'Super Admin',exact:true})).toBeVisible({timeout:30000});
 results.ownerLogin=true;await fs.mkdir('docs/dual-school',{recursive:true});await owner.screenshot({path:'docs/dual-school/superadmin.png',fullPage:true});
 console.log('Super Admin login verified.');
 const context=await browser.newContext();const applicant=await context.newPage();const username='qa_'+Date.now().toString(36),password=randomBytes(5).toString('base64url')+'!';
 await applicant.goto('http://localhost:3002/register');await applicant.getByLabel('Username',{exact:true}).fill(username);await applicant.getByLabel('Password',{exact:true}).fill(password);await applicant.getByRole('button',{name:'Create account',exact:true}).click();await expect(applicant.getByRole('heading',{name:'You’re on the waitlist'})).toBeVisible({timeout:30000});
 expect((await applicant.request.get('http://localhost:3002/api/manage/enquiries')).status()).toBe(403);results.waitlistDeniesAccess=true;
 const accounts=await (await owner.request.get('http://localhost:3006/api/access?accounts=1')).json();const pending=accounts.find(row=>row.username===username);expect(pending.status).toBe('pending');
 const approve=await owner.request.post('http://localhost:3006/api/access',{headers:{Origin:'http://localhost:3006'},data:{id:pending.id,status:'approved',role:'admin',school:'international'}});expect(approve.ok()).toBe(true);
 await applicant.reload();await expect(applicant.getByRole('heading',{name:'Admissions overview'})).toBeVisible({timeout:30000});results.approvalGrantsSchool=true;
 expect((await applicant.request.get('http://localhost:3007/api/manage/enquiries')).status()).toBe(403);
 expect((await applicant.request.get('http://localhost:3006/api/access?accounts=1')).status()).toBe(403);
 expect((await applicant.request.post('http://localhost:3006/api/access',{headers:{Origin:'http://localhost:3006'},data:{id:pending.id,status:'approved',role:'superadmin'}})).status()).toBe(403);results.crossSchoolAndRoleEscalationDenied=true;
 for(const[school,port]of[['international',3001],['littlebuds',3008]]){
   const form=await browser.newPage();await form.goto(`http://localhost:${port}${school==='international'?'/admission-enquiry':'/#admissions'}`);
   if(school==='international'){await form.getByLabel('Parent’s Name').fill('Fictional Cross-school QA');await form.getByLabel('Mobile Number').fill('9'+String(Date.now()).slice(-9));await form.getByLabel('Seeking Admission For').selectOption('2');}
   else{await form.getByLabel('Parent / Guardian name').fill('Fictional Little Buds QA');await form.getByLabel('Mobile number',{exact:false}).fill('9'+String(Date.now()).slice(-9));await form.getByLabel('Interested programme').selectOption('LKG');}
   await form.getByRole('checkbox').check();await form.waitForTimeout(1600);await form.getByRole('button',{name:/Register interest/i}).click();await expect(form.getByRole('status')).toContainText('Your enquiry has been received.',{timeout:20000});
   const reference=(await form.getByRole('status').innerText()).split('Reference: ')[1];const admin=school==='international'?3002:3007;
   const persisted=await owner.request.get(`http://localhost:${admin}/api/manage/enquiries/${reference.trim()}`);console.log(school+' enquiry lookup: '+persisted.status()+', reference length '+reference.length);if(!persisted.ok())console.log(await persisted.text());expect(persisted.ok()).toBe(true);
   expect((await owner.request.get(`http://localhost:${school==='international'?3007:3002}/api/manage/enquiries/${reference}`)).status()).toBe(404);
   await owner.request.delete(`http://localhost:${admin}/api/manage/enquiries/${reference}`,{headers:{Origin:`http://localhost:${admin}`}});results[school+'PersistenceAndIsolation']=true;await form.close();
 }
 await owner.request.post('http://localhost:3006/api/access',{headers:{Origin:'http://localhost:3006'},data:{id:pending.id,status:'suspended',role:'admin',school:'international'}});
 expect((await applicant.request.get('http://localhost:3002/api/manage/enquiries')).status()).toBe(403);results.suspensionImmediate=true;
 await context.close();console.log(JSON.stringify(results));await fs.writeFile('docs/dual-school/access-results.json',JSON.stringify(results,null,2));
}finally{await browser.close()}
