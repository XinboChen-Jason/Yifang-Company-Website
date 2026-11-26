import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, extname, relative } from 'node:path';
import { createHash } from 'node:crypto';

const contract = JSON.parse(await readFile(new URL('./contract.json', import.meta.url), 'utf8'));
const root = resolve('dist');
const html = await readFile(resolve(root, 'index.html'), 'utf8');
const plain = s => s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const body = plain(html);
const compact = body.replace(/\s/g, '');
async function files(dir) {
  const result = [];
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = resolve(dir, item.name);
    if (item.isDirectory()) result.push(...await files(path));
    else result.push(path);
  }
  return result;
}

test('approved company identity and legal footer are present', () => {
  assert.match(html, /<title[^>]*>[^<]*易方/);
  assert.ok(body.includes(contract.brand));
  assert.ok(body.includes(contract.legalEntity));
  assert.ok(compact.includes(contract.slogan.replace(/\s/g, '')));
  assert.ok(body.includes(contract.englishSlogan));
  assert.ok(/<footer\b/i.test(html), 'Legal identity must be in an actual footer.');
});

test('six approved capability families and twenty four services are rendered', () => {
  assert.equal(contract.capabilities.length, 6);
  assert.equal(contract.capabilities.flatMap(x => x.points).length, 24);
  for (const group of contract.capabilities) {
    assert.ok(body.includes(group.title), 'Missing family: ' + group.title);
    for (const point of group.points) assert.ok(body.includes(point), 'Missing service: ' + point);
  }
});

test('navigation is Chinese and each approved section has an anchor target', () => {
  const navs = [...html.matchAll(/<nav\b[^>]*>([\s\S]*?)<\/nav>/gi)];
  assert.ok(navs.length, 'A semantic navigation is required.');
  const navigationText = plain(navs.map(x => x[1]).join(' '));
  for (const item of contract.navigation) {
    assert.ok(navigationText.includes(item.label), 'Missing navigation: ' + item.label);
    assert.ok(new RegExp('id=["\u0027]' + item.id + '["\u0027]').test(html), 'Missing target: ' + item.id);
  }
  assert.doesNotMatch(navigationText, /CAPABILITIES|APPROACH|ABOUT|CONTACT|SYSTEM MAP/i);
  assert.doesNotMatch(navigationText, /关于易方|联系信息/);
  for (const id of ['about', 'contact']) assert.ok(new RegExp('<section\\b[^>]*id=["\u0027]' + id + '["\u0027]').test(html), 'Both footer sections must remain present.');
});

test('hero has brand proposition without a duplicate method panel', () => {
  const hero = html.match(/<section\b[^>]*id=["\u0027]home["\u0027][^>]*>([\s\S]*?)<\/section>/i);
  assert.ok(hero, 'Hero section id="home" required.');
  const text = plain(hero[1]);
  assert.ok(text.replace(/\s/g, '').includes(contract.slogan.replace(/\s/g, '')));
  assert.doesNotMatch(text, /SYSTEM MAP|方法示意|业务输入|系统结构/);
  assert.doesNotMatch(text, /拆问题[\s\S]*建结构[\s\S]*交付并运行/);
  assert.equal((compact.match(/从问题，到可运行的系统/g) || []).length, 1);
});

test('contact stays private and owner-approved identities are confined to TEAM', async () => {
  assert.ok(body.includes(contract.contactPlaceholder));
  assert.doesNotMatch(html, /(?:href|src)=["\u0027](?:mailto:|tel:)|微信二维码/i);
  // The owner explicitly requested the named TEAM section on 2026-11-25.
  // All original private hashes still apply outside that exact section;
  // only these two named identities are exempt inside it, never contacts.
  const team = html.match(/<section\b[^>]*id=["\u0027]team["\u0027][^>]*>([\s\S]*?)<\/section>/i);
  assert.ok(team, 'The approved team information requires its own section.');
  const publicHashes = new Set(contract.team.map(member => createHash('sha256').update(member.name).digest('hex')));
  for (const member of contract.team) {
    for (const value of [member.name, member.position, member.role]) assert.ok(plain(team[1]).includes(value));
  }
  assert.doesNotMatch(html.replace(team[0], ''), /创始人|FOUNDER/i);
  for (const file of await files(root)) {
    if (!['.html', '.js', '.css', '.json', '.svg', '.txt', '.xml'].includes(extname(file).toLowerCase())) continue;
    const content = await readFile(file, 'utf8');
    for (const forbidden of contract.privateIdentityHashes) {
      const scanned = file === resolve(root, 'index.html') && publicHashes.has(forbidden.sha256) ? content.replace(team[0], '') : content;
      for (let i = 0; i <= scanned.length - forbidden.length; i++) {
        if (createHash('sha256').update(scanned.slice(i, i + forbidden.length)).digest('hex') === forbidden.sha256)
          assert.fail('Private identity emitted in: ' + relative(root, file));
      }
    }
  }
});

test('meaningful site content exists in HTML without client rendering', () => {
  for (const value of ['业务能力', '合作方式', '联系我们', '联系信息', contract.legalEntity]) assert.ok(body.includes(value));
  assert.ok(body.length > 400, 'Core company content must be present before JavaScript.');
  assert.doesNotMatch(html, /<iframe\b|<form\b/i, 'No unapproved embeds or data collection.');
});

test('static output contains only website assets and subpath local references', async () => {
  const all = await files(root);
  for (const file of all) {
    const path = relative(root, file).replaceAll('\\', '/');
    assert.doesNotMatch(path, /(?:^|\/)(?:private|inbox|materials|runs|\.runtime|node_modules|\.git)(?:\/|$)/i);
    assert.doesNotMatch(path, /\.(?:zip|pdf|docx|pptx|xlsx|pem|key)$/i);
    assert.doesNotMatch(path, /二维码|名片|创始人|探索过程/);
  }
  for (const match of html.matchAll(/(?:src|href)=["\u0027]([^"\u0027]+)["\u0027]/g)) {
    const value = match[1];
    if (value.startsWith('/') && !value.startsWith('//'))
      assert.ok(value.startsWith(contract.basePath), 'Local reference escapes Pages subpath: ' + value);
    assert.doesNotMatch(value, /^https?:\/\/(?:fonts\.googleapis|fonts\.gstatic|unpkg|cdn\.jsdelivr)\./i);
  }
});

test('industry stories have shareable static routes and a complete local link graph', async () => {
  for (const route of ['cases', 'cases/manufacturing', 'cases/global-trade']) {
    const page = await readFile(resolve(root, route, 'index.html'), 'utf8');
    assert.equal((page.match(/<h1\b/g) || []).length, 1, 'Each story requires one main title.');
    assert.match(plain(page), /方案示例|行业场景/);
    assert.doesNotMatch(page, /<iframe\b|<form\b/i);
    assert.match(page, /<link[^>]+rel="canonical"/);
  }
  const origin = 'https://xinbochen-jason.github.io';
  for (const file of (await files(root)).filter(file => extname(file) === '.html')) {
    const content = await readFile(file, 'utf8');
    const route = relative(root, file).replaceAll('\\', '/').replace(/index\.html$/, '');
    for (const [, reference] of content.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (/^(?:data:|mailto:|tel:)/.test(reference)) continue;
      const url = new URL(reference.replaceAll('&amp;', '&'), origin + contract.basePath + route);
      if (url.origin !== origin) continue;
      assert.ok(url.pathname.startsWith(contract.basePath), 'Page escapes project base: ' + reference);
      const targetPath = resolve(root, decodeURIComponent(url.pathname.slice(contract.basePath.length)), url.pathname.endsWith('/') ? 'index.html' : '');
      const target = await readFile(targetPath);
      if (url.hash) assert.ok(target.toString('utf8').includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), 'Missing anchor: ' + reference);
    }
  }
});
