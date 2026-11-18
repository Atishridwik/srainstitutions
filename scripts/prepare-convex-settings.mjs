import fs from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {spawn} from 'node:child_process';
const path='packages/platform/src/service.ts';let source=await fs.readFile(path,'utf8');
const start=source.indexOf('export function formatTime('),end=source.indexOf('export async function createEnquiry(');
if(start>=0&&end>start){
  await fs.writeFile('packages/platform/src/settings.ts','import {z} from "zod";\nimport {text,safeLink} from "./validation";\n'+source.slice(start,end));
  source=source.slice(0,start)+source.slice(end);
  source='import {settingsSchema,formatTime} from "./settings";\nexport {settingsSchema,formatTime} from "./settings";\n'+source;
  await fs.writeFile(path,source);
}
await fs.mkdir('.data',{recursive:true});
const file='.data/convex-auth.env';
try{await fs.access(file)}catch{await fs.writeFile(file,'BETTER_AUTH_SECRET='+randomBytes(48).toString('base64')+'\nALLOW_LOCAL_AUTH=true\n',{mode:0o600,flag:'wx'});}
const child=spawn(process.execPath,['node_modules/convex/bin/main.js','env','set','--deployment','honorable-ladybug-976','--from-file',file],{stdio:'inherit',windowsHide:true});
child.on('exit',code=>process.exitCode=code||0);
