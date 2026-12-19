// Publishing is opt-in. A custom domain alone never enables indexing.
const target = process.env.YIFANG_TARGET ?? 'preview';
if (!['preview', 'production'].includes(target)) throw new Error('Unknown YIFANG_TARGET');
export const indexable = target === 'production';
const origin = process.env.YIFANG_ORIGIN;
if (indexable && !origin) throw new Error('Production requires an explicit YIFANG_ORIGIN');

const url = new URL(origin || 'https://modus-co.cn');
if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
  throw new Error('YIFANG_ORIGIN must be an HTTPS origin without a path or credentials');
}
if (indexable && /(^|\.)github\.io\.?$/i.test(url.hostname)) {
  throw new Error('GitHub Pages is reserved for previews');
}
export const site = url.origin;
// Pages serves this project directly at the custom domain's root.
export const base = '/';
