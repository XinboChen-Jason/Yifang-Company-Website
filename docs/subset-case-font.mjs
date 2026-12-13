// Extend the original local Chinese webfont without changing the hero font.
import { createHash } from 'node:crypto';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import subsetFont from 'subset-font';

const source = 'https://fonts.gstatic.com/s/notosanssc/v41/k3kXo84MPvpLmixcA63oeALhKYiJ-Q7m8w.ttf';
const sourceSha256 = '6cbd3ac22ef454e4e9bcfb67369ea94297002a218e9abebc90852534afee096a';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const original = await readFile(process.argv[2]);
if (hash(original) !== sourceSha256) throw Error('Expected the pinned Noto Sans SC v41 variable font.');
const primary = JSON.parse(await readFile('docs/font-assets.json','utf8')).fonts[0];
const missing = new Set();
for (const file of await readdir('src',{recursive:true})) {
  if (!/\.(ts|astro)$/.test(file)) continue;
  const text=await readFile('src/'+file,'utf8');
  for (const char of text.match(/[\u2010-\u203f\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/gu)||[]) {
    if (!primary.characters.includes(char)) missing.add(char);
  }
}
const characters = [...missing].sort().join('');
const bytes = await subsetFont(original, characters, {
  targetFormat:'woff2', variationAxes:{ wght:{min:400,max:700} }, preserveNameIds:[0,7,8,9,13,14]
});
const path = 'public/fonts/noto-sans-sc-cases.woff2';
await writeFile(path,bytes);
await writeFile('docs/case-font.json',JSON.stringify({
  source,sourceSha256,path,characters,bytes:bytes.length,sha256:hash(bytes),license:primary.license.path
},null,2)+'\n');
console.log({characters:missing.size,bytes:bytes.length});
