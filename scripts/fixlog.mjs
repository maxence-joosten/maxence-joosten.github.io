// Fills the "Recent fixes" list on the home page from fixes.json (written by hand),
// newest four first. The newest fix with "minus"/"plus" lines gets its diff shown.
// Run after editing fixes.json:  node scripts/fixlog.mjs
import { readFile, writeFile } from 'node:fs/promises';

const COUNT = 4;
const PAGE = new URL('../index.html', import.meta.url);
const MANUAL = new URL('../fixes.json', import.meta.url);

const manual = JSON.parse(await readFile(MANUAL, 'utf8')).fixes;

const fixes = [...manual]
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, COUNT);

// The newest fix that has a diff gets it shown under its line.
const open = fixes.find((f) => f.plus?.length);
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '\u2019');
const code = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rows = fixes.map((f) => {
  const link = `<a href="${f.href}"><time class="when" datetime="${f.date}">${f.date}</time><span class="trail__what">${esc(f.title)}</span><span class="trail__where">${esc(f.where)}</span></a>`;
  if (f !== open) return `          <li>${link}</li>`;
  const lines = [...(f.minus ?? []).map((l) => `<span class="ln ln--minus">${code(l)}</span>`), ...f.plus.map((l) => `<span class="ln ln--plus">${code(l)}</span>`)].join('');
  return `          <li class="trail__open">${link}\n<pre class="trail__diff" aria-label="The change"><code>${lines}</code></pre></li>`;
}).join('\n');

const html = await readFile(PAGE, 'utf8');
const next = html.replace(/(<!-- fixlog:start -->)[\s\S]*?(\s*<!-- fixlog:end -->)/, `$1\n${rows}$2`);
if (next === html) { console.log('fix list already up to date'); process.exit(0); }
await writeFile(PAGE, next);
console.log(fixes.map((f) => `${f.date}  ${f.where}  ${f.title}`).join('\n'));
