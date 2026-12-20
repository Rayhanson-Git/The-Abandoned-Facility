// Reads the story source: Twee 3 passages plus the stylesheet and script in src/.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));

/** Parse Twee 3 text into passages: { name, tags, text }. */
export function parseTwee(source) {
  const passages = [];
  for (const block of source.split(/^(?=:: )/m)) {
    if (!block.startsWith(':: ')) {
      if (block.trim()) throw new Error('Text before the first passage header');
      continue;
    }
    const nl = block.indexOf('\n');
    const header = (nl < 0 ? block : block.slice(0, nl)).slice(3).trim();
    const m = header.match(/^(.*?)(?:\s+\[([^\]]*)\])?(?:\s+\{.*\})?$/);
    const name = m[1].trim();
    if (!name) throw new Error(`Passage with no name: ":: ${header}"`);
    if (passages.some(p => p.name === name)) throw new Error(`Duplicate passage: ${name}`);
    passages.push({ name, tags: m[2] ? m[2].trim().split(/\s+/) : [], text: nl < 0 ? '' : block.slice(nl + 1).replace(/\n+$/, '') });
  }
  return passages;
}

/** The whole story: metadata, story passages, stylesheet and script. */
export function loadStory(root = ROOT) {
  const all = parseTwee(readFileSync(join(root, 'src/story.twee'), 'utf8'));
  const special = n => all.find(p => p.name === n);
  const title = special('StoryTitle')?.text.trim();
  const data = JSON.parse(special('StoryData')?.text || 'null');
  if (!title || !data?.ifid || !data.start) throw new Error('StoryTitle and StoryData (ifid, start) are required');
  return {
    title, data,
    passages: all.filter(p => p.name !== 'StoryTitle' && p.name !== 'StoryData'),
    style: readFileSync(join(root, 'src/style.css'), 'utf8'),
    script: readFileSync(join(root, 'src/script.js'), 'utf8'),
  };
}

/** Every [[link]] target in a passage, in Chapbook's three forms. */
export function links(text) {
  const out = [];
  for (const [, inner] of text.matchAll(/\[\[(.*?)\]\]/g)) {
    if (inner.includes('->')) out.push(inner.slice(inner.lastIndexOf('->') + 2).trim());
    else if (inner.includes('<-')) out.push(inner.slice(0, inner.indexOf('<-')).trim());
    else out.push(inner.trim());
  }
  return out;
}

// Twine escapes these five characters in published story data.
export const escapeHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
