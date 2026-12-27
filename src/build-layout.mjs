/**
 * Puts the shared header and footer (src/partials/*.html) into every public page.
 *
 * The site is served as plain HTML files, so each page needs its own copy in the
 * file. Edit the partial, never the copy: this script replaces everything between
 * <!-- shared:header --> and <!-- /shared:header --> (same for footer), and marks
 * the current page in the menu. Runs as part of `npm run build`, on Vercel too, so it
 * can't live in scripts/ (.vercelignore leaves that folder out).
 */
import { readFile, writeFile } from 'node:fs/promises';

const ROOT = new URL('../', import.meta.url);

/** File -> the address visitors see. Add new public pages here. */
const PAGES = {
  'index.html': '/',
  '404.html': '/404',
  'saas/index.html': '/saas',
  'saas/postpilot/index.html': '/saas/postpilot',
  'saas/reachflow/index.html': '/saas/reachflow',
  'games/index.html': '/games',
  'games/tong-er-adda/index.html': '/games/tong-er-adda',
  'privacy/index.html': '/privacy',
  'data-deletion/index.html': '/data-deletion',
};

const partials = {
  header: await readFile(new URL('src/partials/header.html', ROOT), 'utf8'),
  footer: await readFile(new URL('src/partials/footer.html', ROOT), 'utf8'),
};

/** Marks links to this page, and the menu it sits under, as current. */
function forPage(html, path) {
  return html
    .replaceAll(/<a href="([^"]+)" class="(menu-link|menu-all|footer-link)"/g, (link, href) => (href === path ? `${link} aria-current="page"` : link))
    .replaceAll(/class="nav-item"([^>]*) data-section="([^"]+)"/g, (_, attrs, section) =>
      `class="nav-item${path === section || path.startsWith(`${section}/`) ? ' is-current' : ''}"${attrs}`);
}

for (const [file, path] of Object.entries(PAGES)) {
  const url = new URL(file, ROOT);
  const before = await readFile(url, 'utf8');
  let after = before;
  for (const [name, html] of Object.entries(partials)) {
    const block = new RegExp(`(<!-- shared:${name} -->\\n)[\\s\\S]*?( *<!-- /shared:${name} -->)`);
    if (!block.test(after)) throw new Error(`${file}: the <!-- shared:${name} --> markers are missing`);
    after = after.replace(block, (_, start, end) => start + forPage(html, path) + end);
  }
  if (after !== before) {
    await writeFile(url, after);
    console.log(`updated ${file}`);
  }
}
