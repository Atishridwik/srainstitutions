import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const target = path.join(root, 'apps/portal/public');
const required = [
  'apps/web/public/images/campus/logo.webp',
  'apps/web/public/images/sra-international-favicon.png',
  'apps/web/public/images/sra-international-favicon.ico',
  'apps/web/public/images/sra-institutions-favicon.svg',
  'apps/web/public/images/campus/front-1440.webp',
  'apps/littlebuds/public/images/logo.jpeg',
  'apps/littlebuds/public/images/sra-little-buds-favicon.png',
  'apps/littlebuds/public/images/sra-little-buds-favicon.ico',
  'apps/admin/public/fonts/inter.woff2',
  'apps/admin/public/images/logo.webp',
];

// Check the source tree so caches cannot hide missing deployment inputs.
for (const file of required) await fs.access(path.join(root, file));

for (const directory of ['apps/web/public', 'apps/littlebuds/public']) {
  const source = path.join(root, directory);
  for (const name of await fs.readdir(source)) {
    await fs.cp(path.join(source, name), path.join(target, name), {recursive: true});
  }
}

await fs.copyFile(path.join(root, 'apps/admin/public/fonts/inter.woff2'), path.join(target, 'fonts/inter.woff2'));
await fs.copyFile(path.join(root, 'apps/admin/public/images/logo.webp'), path.join(target, 'images/logo.webp'));
console.log('Synchronized optimized school assets for the unified project.');
