// Builds the site into dist/: copies the HTML pages, shrinks every photo in images/,
// and writes images.json so the page knows which photos to rotate through.
import { readdir, mkdir, copyFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OUT = 'dist';
const OK = /\.(jpe?g|png|webp)$/i;

await rm(OUT, { recursive: true, force: true });
await mkdir(path.join(OUT, 'images'), { recursive: true });
await copyFile('index.html', path.join(OUT, 'index.html'));
await mkdir(path.join(OUT, 'icons'), { recursive: true });
for (const f of await readdir('icons')) await copyFile(path.join('icons', f), path.join(OUT, 'icons', f));
await copyFile(path.join('icons', 'favicon.ico'), path.join(OUT, 'favicon.ico'));
await mkdir(path.join(OUT, 'invite'), { recursive: true });
await copyFile(path.join('invite', 'index.html'), path.join(OUT, 'invite', 'index.html'));

let files = [];
try { files = (await readdir('images')).filter(f => !f.startsWith('.')).sort(); } catch {}

const list = [], taken = new Set();
for (const f of files) {
  if (!OK.test(f)) { console.warn(`Skipped ${f}: use .jpg, .png or .webp (export HEIC photos as JPG)`); continue; }
  let base = path.parse(f).name.replace(/[^\w-]+/g, '-').toLowerCase() || 'photo';
  let name = base + '.jpg', n = 2;
  while (taken.has(name)) name = `${base}-${n++}.jpg`;
  taken.add(name);
  try {
    await sharp(path.join('images', f))
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(path.join(OUT, 'images', name));
    list.push('images/' + name);
  } catch (e) { console.warn(`Skipped ${f}: ${e.message}`); }
}

await writeFile(path.join(OUT, 'images.json'), JSON.stringify(list));
console.log(`Built site with ${list.length} photo(s).`);
