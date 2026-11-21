import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const target = path.join(root, 'apps/portal/public');
const required = [
  'apps/web/public/images/campus/logo.webp',
  'apps/web/public/images/campus/logo-320.webp',
  'apps/web/public/images/sra-international-favicon.png',
  'apps/web/public/images/sra-international-favicon.ico',
  'apps/web/public/images/sra-institutions-favicon.svg',
  'apps/web/public/images/campus/front-1440.webp',
  'apps/littlebuds/public/images/logo.jpeg',
  'apps/littlebuds/public/images/sra-little-buds-logo-320.webp',
  'apps/littlebuds/public/images/sra-little-buds-favicon.png',
  'apps/littlebuds/public/images/sra-little-buds-favicon.ico',
  'apps/admin/public/fonts/inter.woff2',
  'apps/admin/public/images/logo.webp',
];

// Check the source tree so caches cannot hide missing deployment inputs.
for (const file of required) await fs.access(path.join(root, file));

await fs.mkdir(path.join(target, 'fonts'), {recursive: true});
for (const app of ['web', 'littlebuds']) {
  await fs.cp(path.join(root, `apps/${app}/public/images`), path.join(target, 'images'), {recursive: true});
}
const fontSource = path.join(root, 'apps/littlebuds/public/fonts');
for (const file of await fs.readdir(fontSource)) {
  if (/\.woff2$|-OFL\.txt$|^poppins-800-normal\.ttf$/.test(file)) {
    await fs.copyFile(path.join(fontSource, file), path.join(target, 'fonts', file));
  }
}
// Remove retired generated copies left in local portal builds.
for (const file of await fs.readdir(path.join(target, 'fonts'))) {
  if (/^(?:inter|poppins)-\d+-(?:normal|italic)\.ttf$/.test(file) && file !== 'poppins-800-normal.ttf') {
    await fs.rm(path.join(target, 'fonts', file));
  }
}

await fs.copyFile(path.join(root, 'apps/admin/public/fonts/inter.woff2'), path.join(target, 'fonts/inter.woff2'));
await fs.copyFile(path.join(root, 'apps/admin/public/images/logo.webp'), path.join(target, 'images/logo.webp'));
console.log('Synchronized optimized school assets for the unified project.');
