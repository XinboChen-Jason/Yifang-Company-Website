// Produce the exact first frame once, outside the production build. The live
// surface uses the same shader sources and mesh, including the dust seed.
import { chromium } from 'playwright-core';
import { stripTypeScriptTypes } from 'node:module';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const source = file => readFile(resolve('src/scripts', file), 'utf8');
const code = stripTypeScriptTypes(await source('field.ts')).replace('export function createField', 'function createField');
const sources = { field: await source('field.vert.glsl'), dust: await source('dust.vert.glsl'), fragment: await source('light.frag.glsl') };
const path = resolve('public/motion');
await mkdir(path, {recursive:true});
const browser = await chromium.launch({
  executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless:true, args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage();
  await page.addScriptTag({content:code});
  for (const [name, compact, extent] of [['field',false,1200],['field-mobile',true,820]]) {
    const still = await page.evaluate(({sources,compact,extent}) => {
      const surface = document.createElement('canvas');
      surface.width = surface.height = extent;
      const draw = window.createField(surface, sources, compact);
      if (!draw) throw Error('No WebGL renderer for first frame.');
      draw(0);
      return surface.toDataURL('image/webp',compact ? .88 : .83);
    }, {sources,compact,extent});
    if (!still.startsWith('data:image/webp;base64,')) throw Error('WebP export unavailable');
    const bytes = Buffer.from(still.split(',')[1], 'base64');
    console.log(name,bytes.length);
    await writeFile(resolve(path, name+'.webp'),bytes);
  }
} finally {
  await browser.close();
}
