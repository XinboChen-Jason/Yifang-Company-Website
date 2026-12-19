import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { create } from 'fontkitten';
import subsetFont from 'subset-font';

// Partition the existing variable fonts locally. No external font service.
const sources = ['noto-sans-sc-subset', 'noto-sans-sc-cases'];

function pageCharacters(html) {
  // Search placeholders and feedback from the inline controls are also rendered.
  const labels = Array.from(html.matchAll(/\bplaceholder="([^"]+)"/g), m => m[1]);
  for (const script of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    labels.push(...(script[1].match(/[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]+/gu) ?? []));
  }
  const text = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<[^>]+>/g, ' ');
  return new Set(Array.from(text + labels.join(''), c => c.codePointAt(0)));
}

function fontFace(file, points) {
  if (!points.length) return '';
  const ranges = [];
  for (const point of points) {
    const last = ranges.at(-1);
    if (last && point === last[1] + 1) last[1] = point;
    else ranges.push([point, point]);
  }
  const range = ranges.map(([lo, hi]) =>
    'U+' + lo.toString(16) + (lo === hi ? '' : '-' + hi.toString(16))
  ).join(',');
  return '@font-face{font-family:"Yifang SC";font-weight:400 700;font-display:swap;' +
    'src:url(/fonts/' + file + ') format("woff2");unicode-range:' + range + '}';
}

async function slice(dir, original, points) {
  if (!points.length) return '';
  const bytes = await subsetFont(original, String.fromCodePoint(...points), {
    targetFormat: 'woff2', preserveNameIds: [0, 8, 9, 13, 14],
  });
  const included = new Set(create(bytes).characterSet);
  if (points.some(p => !included.has(p))) throw Error('Incomplete font subset');
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
  const file = 'sc-' + hash + '.woff2';
  await writeFile(join(dir, 'fonts', file), bytes);
  return fontFace(file, points);
}

async function generate(dir) {
  const paths = (await readdir(dir, { recursive: true })).filter(p => p.endsWith('.html'));
  const pages = new Map();
  const frequency = new Map();
  for (const path of paths) {
    const html = await readFile(join(dir, path), 'utf8');
    const chars = pageCharacters(html);
    for (const c of chars) frequency.set(c, (frequency.get(c) ?? 0) + 1);
    pages.set(path, { html, chars, css: ':root{--local-sc:"Yifang SC"}' });
  }

  // Share the landing page and common glyphs across visits. Rare characters
  // from a single case shouldn't cost a download on all the other cases.
  const home = pages.get('index.html').chars;
  const assigned = new Set();
  for (const name of sources) {
    const original = await readFile(join(dir, 'fonts', name + '.woff2'));
    const landing = [], common = [], rare = [];
    for (const point of create(original).characterSet.sort((a, b) => a - b)) {
      if (point === 0xffff || assigned.has(point)) continue;
      assigned.add(point);
      if (home.has(point) || point < 128) landing.push(point);
      else if (frequency.get(point) >= 4) common.push(point);
      else rare.push(point);
    }
    const shared = await slice(dir, original, landing) + await slice(dir, original, common);
    for (const page of pages.values()) {
      page.css += shared;
      page.css += await slice(dir, original, rare.filter(c => page.chars.has(c)));
      // Preserve the original glyphs for text such as search input and UI
      // messages that isn't visible in the page at build time.
      page.css += fontFace(name + '.woff2', rare.filter(c => !page.chars.has(c)));
    }
  }
  for (const [path, { html, css }] of pages) {
    await writeFile(join(dir, path), html.replace('</head>', '<style>' + css + '</style></head>'));
  }
}

export const splitFonts = () => ({
  name: 'local-font-slices',
  hooks: { 'astro:build:done': ({ dir }) => generate(fileURLToPath(dir)) },
});
