import fs from 'node:fs/promises';
import {fileURLToPath}from'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const target='apps/portal/public';await fs.mkdir(target,{recursive:true});
for(const source of ['apps/web/public','apps/littlebuds/public'])for(const name of await fs.readdir(source)){await fs.cp(source+'/'+name,target+'/'+name,{recursive:true,force:false,errorOnExist:false});}
console.log('Synchronized optimized school assets for the unified project.');
