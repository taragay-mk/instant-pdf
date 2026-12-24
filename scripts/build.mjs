import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const srcPath = path.join(rootDir, 'src', 'bookmarklet.js');
const indexPath = path.join(rootDir, 'index.html');
const readmePath = path.join(rootDir, 'README.md');

function encodeBookmarklet(code) {
  return (
    'javascript:' +
    code
      .replace(/%/g, '%25')
      .replace(/#/g, '%23')
      .replace(/ /g, '%20')
      .replace(/"/g, '%22')
      .replace(/</g, '%3C')
      .replace(/>/g, '%3E')
  );
}

function escapeHtmlAttr(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceMarkerBlock(content, markerName, replacement, filePath) {
  const startMarker = `<!-- ${markerName}:start -->`;
  const endMarker = `<!-- ${markerName}:end -->`;
  const pattern = new RegExp(`(${startMarker})[\\s\\S]*?(${endMarker})`);

  if (!pattern.test(content)) {
    throw new Error(`Missing markers ${startMarker} ... ${endMarker} in ${filePath}`);
  }

  return content.replace(pattern, () => `${startMarker}${replacement}${endMarker}`);
}

const source = fs.readFileSync(srcPath, 'utf8');

const result = await esbuild.transform(source, {
  loader: 'js',
  minify: true,
  charset: 'ascii',
  target: 'es2017',
  supported: { 'template-literal': false },
});

const minified = result.code.trim();

if (!minified) {
  throw new Error('Minified output is empty');
}

if (/[\r\n]/.test(minified)) {
  throw new Error('Minified output must be a single line');
}

const bookmarkletUri = encodeBookmarklet(minified);

// Verify generated javascript: URL parses cleanly and round-trips identically
const parsed = new URL(bookmarkletUri);
if (parsed.protocol !== 'javascript:' || parsed.hash !== '') {
  throw new Error('Generated bookmarklet URI failed URL validation');
}
const decoded = decodeURIComponent(parsed.pathname + parsed.search);
if (decoded !== minified) {
  throw new Error('Bookmarklet URI round-trip mismatch');
}
new Function(decoded);

// Update index.html
const indexHtml = fs.readFileSync(indexPath, 'utf8');
const htmlAttr = escapeHtmlAttr(bookmarkletUri);
const updatedIndex = replaceMarkerBlock(
  indexHtml,
  'bookmarklet',
  `\n      <a id="bookmarklet" class="btn" href="${htmlAttr}">Instant PDF</a>\n      `,
  indexPath
);
if (updatedIndex !== indexHtml) {
  fs.writeFileSync(indexPath, updatedIndex, 'utf8');
}

// Update README.md
const readmeMd = fs.readFileSync(readmePath, 'utf8');
const updatedReadme = replaceMarkerBlock(
  readmeMd,
  'bookmarklet',
  `\n\`\`\`text\n${bookmarkletUri}\n\`\`\`\n`,
  readmePath
);
if (updatedReadme !== readmeMd) {
  fs.writeFileSync(readmePath, updatedReadme, 'utf8');
}

console.log(`Built bookmarklet (${minified.length} B JS -> ${bookmarkletUri.length} B URI)`);
console.log(`Updated index.html: ${updatedIndex !== indexHtml}`);
console.log(`Updated README.md: ${updatedReadme !== readmeMd}`);
