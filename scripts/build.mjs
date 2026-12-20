// Builds the playable game into dist/: index.html (Chapbook runtime + story data) and media/.
// Usage: node scripts/build.mjs
import { readFileSync, writeFileSync, rmSync, mkdirSync, cpSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadStory, escapeHtml } from './twee.mjs';

const story = loadStory();
const { data } = story;
if (data.format !== 'Chapbook' || data['format-version'] !== '2.3.1') throw new Error('The vendored runtime is Chapbook 2.3.1');
const start = story.passages.findIndex(p => p.name === data.start) + 1;
if (!start) throw new Error(`Start passage "${data.start}" not found`);

// A closing tag inside the inline stylesheet or script would end it early.
if (/<\/style/i.test(story.style) || /<\/script/i.test(story.script)) throw new Error('src/style.css or src/script.js contains a closing </style> or </script> tag');

const passages = story.passages.map((p, i) =>
  `<tw-passagedata pid="${i + 1}" name="${escapeHtml(p.name)}" tags="${escapeHtml(p.tags.join(' '))}">${escapeHtml(p.text)}</tw-passagedata>`).join('');
const storyData =
  `<tw-storydata name="${escapeHtml(story.title)}" startnode="${start}" creator="Tweego-compatible build" creator-version="1" ` +
  `format="Chapbook" format-version="2.3.1" ifid="${escapeHtml(data.ifid)}" options="" tags="" zoom="1" hidden>` +
  `<style role="stylesheet" id="twine-user-stylesheet" type="text/twine-css">${story.style}</style>` +
  `<script role="script" id="twine-user-script" type="text/twine-javascript">${story.script}</script>` +
  passages + '</tw-storydata>';

const template = readFileSync(join(ROOT, 'vendor/chapbook-2.3.1.html'), 'utf8');
const head = readFileSync(join(ROOT, 'src/head.html'), 'utf8').trim();
if (template.split('{{STORY_DATA}}').length !== 2 || !template.includes('</title>') || !template.startsWith('<!doctype html><html>')) throw new Error('Unexpected runtime template');
const html = template.replace('</title>', '</title>' + head).replace('{{STORY_DATA}}', () => storyData)
  .replace('<html>', '<html lang="en">');

const dist = join(ROOT, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
cpSync(join(ROOT, 'media'), join(dist, 'media'), { recursive: true });
cpSync(join(ROOT, 'assets/logo.svg'), join(dist, 'favicon.svg'));
cpSync(join(ROOT, 'assets/social.png'), join(dist, 'social.png'));
writeFileSync(join(dist, 'index.html'), html);
console.log(`Built dist/index.html: ${story.passages.length} passages, ${(html.length / 1024).toFixed(0)} kB`);
