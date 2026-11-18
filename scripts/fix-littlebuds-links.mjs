import fs from 'node:fs/promises';
const files=['apps/littlebuds/src/app/layout.tsx','apps/littlebuds/src/app/not-found.tsx'];
for(const file of files){let text=await fs.readFile(file,'utf8');text='import Link from "next/link";\n'+text;text=text.replace(/<a /g,'<Link ').replace(/<\/a>/g,'</Link>');await fs.writeFile(file,text)}
