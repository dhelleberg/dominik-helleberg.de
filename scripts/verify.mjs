// Run after a production build, including in CI. No network access required.
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { Parser } from 'htmlparser2';
import { parse } from 'yaml';

const read = file => readFileSync(file, 'utf8');
const cms = parse(read('.pages.yml'));
for (const collection of cms.content) {
  assert(existsSync(collection.path), collection.path);
  assert(collection.fields.some(f => f.name === 'body'));
}
assert(existsSync(cms.media.input));
parse(read('.github/workflows/pages.yml'));

const expected = new Set();
const expectedImages = new Set();
for (const collection of cms.content) {
  for (const file of globSync(collection.path + '/*.md')) {
    const [, metadata, ...content] = read(file).split(/^---\s*$/m);
    const data = parse(metadata);
    if (data.draft) continue;
    const slug = file.split('/').pop().slice(0, -3);
    const url = data.source ? new URL(data.source).pathname.replace(/\.html$/, '/')
      : '/' + collection.name + '/' + slug + '/';
    assert(!expected.has(url), 'Duplicate permalink ' + url);
    expected.add(url);
    for (const match of content.join('\n').matchAll(/!\[[^\]]*\]\((\/archive-media\/[^)\s]+)/g)) {
      expectedImages.add(match[1]);
    }
  }
}

const archive = new Set();
const feed = new Set();
const images = new Set();
const files = globSync('dist/**/*.html');
for (const file of files) {
  new Parser({
    onopentag(name, attrs) {
      if (name === 'a' && attrs.class === 'row') archive.add(attrs.href);
      if (name === 'img' && attrs.src.startsWith('/archive-media/')) images.add(attrs.src);
      for (const url of [attrs.src, attrs.href]) {
        if (!url || url.startsWith('#') || /^(https?:|mailto:|data:)/.test(url)) continue;
        const path = decodeURIComponent(new URL(url, 'https://local.test/' + file.slice(5)).pathname);
        const target = 'dist' + path + (path.endsWith('/') ? 'index.html' : '');
        assert(existsSync(target), file + ' links to missing ' + target);
      }
    },
  }).end(read(file));
}
let inGuid = false;
new Parser({
  onopentag(name) { inGuid = name === 'guid'; },
  ontext(text) { if (inGuid) feed.add(new URL(text).pathname); },
  onclosetag() { inGuid = false; },
}, {xmlMode:true}).end(read('dist/rss.xml'));
assert.deepEqual(feed, archive, 'RSS and the archive must list the same posts');
assert.deepEqual(archive, expected, 'Every published Markdown file should appear exactly once');
assert.deepEqual(images, expectedImages, 'Check for lost archive images');
console.log(`Verified ${files.length} pages, ${archive.size} archive and RSS entries, and ${images.size} imported images.`);
