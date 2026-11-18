import fs from 'node:fs/promises';
import {mediaCatalog} from '../apps/littlebuds/src/lib/media/catalog.ts';
await fs.writeFile('apps/littlebuds/src/app/photo-ratios.css',mediaCatalog.map(item=>`.reference-photo[data-photo="${item.id}"]{--dratio:${item.desktop.width}/${item.desktop.height};--mratio:${item.mobile.width}/${item.mobile.height}}`).join('\n')+'\n');
const inventory=JSON.parse(await fs.readFile('.data/deployment-dry.json','utf8'));
const forbidden=inventory.files.filter(file=>/(^|\/)(\.env[^/]*|\.data|\.cache|\.git|preview)(\/|$)|\.pdf$/i.test(file.path));
if(forbidden.length)throw new Error('Private files entered deployment inventory.');
console.log(`Deployment inventory: ${inventory.fileCount} files; no private environments, credentials, references or PDFs.`);
