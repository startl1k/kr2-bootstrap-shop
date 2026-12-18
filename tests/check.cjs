const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const pages = ['index.html', 'catalog.html', 'product.html', 'order.html', 'reviews.html', 'faq.html', 'about.html', 'services.html', 'contacts.html'];
for (const file of pages) {
 const html = fs.readFileSync(path.join(root, file), 'utf8');
 for (const token of ['bootstrap@5.3.3', 'css/custom.css', 'skip-link', '#main-content', 'images/logo.svg', 'Все права защищены.', 'support@tihostore.ru']) {
  assert.ok(html.includes(token), file + ': missing ' + token);
 }
 assert.equal([...html.matchAll(/<h1\b/g)].length, 1, file + ': one h1');
 assert.ok(!html.includes('onerror='));
 for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  const target = match[1];
  if (/^(https?:|mailto:|tel:)/.test(target)) continue;
  assert.ok(fs.existsSync(path.resolve(root, target.split(/[?#]/)[0])), file + ': ' + target);
 }
 for (const target of ['index', 'catalog', 'reviews', 'faq', 'about', 'services', 'contacts', 'order']) {
  assert.ok(html.includes('href="' + target + '.html"'), file + ': navigation to ' + target);
 }
}
const catalog = fs.readFileSync(path.join(root, 'catalog.html'), 'utf8');
assert.equal([...catalog.matchAll(/class="[^"]*\bcatalog-item\b/g)].length, 12);
const js = fs.readFileSync(path.join(root, 'js/main.js'), 'utf8');
assert.ok(js.includes('textContent'));
assert.ok(!js.includes('innerHTML'));
console.log('PASS 9 Bootstrap pages, navigation, 12 catalog cards, local resources and safe text output');
