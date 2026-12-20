// Checks the story: every link resolves, every passage can be reached, nothing is stranded,
// and every variable, scene picture and sound the story uses exists.
// Usage: node scripts/check.mjs [project folder]   (exits 1 and lists the problems if any)
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadStory, links } from './twee.mjs';

const root = process.argv[2] || ROOT;
const story = loadStory(root);
const names = new Set(story.passages.map(p => p.name));
const problems = [];
const listIn = (re, what) => {
  const m = story.script.match(re);
  if (!m) { problems.push(`script.js: could not find ${what}`); return []; }
  return [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]);
};

// 1. Links in passages, and passages the script sends the player to.
const edges = new Map(story.passages.map(p => [p.name, links(p.text)]));
for (const [from, targets] of edges) for (const t of targets) if (!names.has(t)) problems.push(`${from}: link to missing passage "${t}"`);
const scripted = [...story.script.matchAll(/\bgo\('([^']+)'\)|\[to="([^"]+)"\]/g)].map(m => m[1] || m[2]);
for (const t of scripted) if (!names.has(t)) problems.push(`script.js: sends the player to missing passage "${t}"`);

// 2. Every passage can be reached from the start.
const seen = new Set([story.data.start, ...scripted]);
for (const queue = [...seen]; queue.length;) for (const t of edges.get(queue.shift()) || []) if (!seen.has(t)) { seen.add(t); queue.push(t); }
for (const n of names) if (!seen.has(n)) problems.push(`${n}: no link leads here`);

// 3. Passages with no way out must be deaths, which the script gives retry buttons.
const fatal = listIn(/const fatal=\[([^\]]*)\]/, 'the fatal list');
const endings = listIn(/const ending=\[([^\]]*)\]/, 'the ending list');
for (const n of [...fatal, ...endings]) if (!names.has(n)) problems.push(`script.js: lists missing passage "${n}"`);
for (const [n, t] of edges) if (!t.length && !fatal.includes(n)) problems.push(`${n}: dead end (no links, not a death the script handles)`);
for (const n of endings) if (!edges.get(n)?.includes(story.data.start)) problems.push(`${n}: ending without a way back to the main menu`);

// 4. Every passage has a scene in the script's places table, and every scene has its picture.
const places = JSON.parse(story.script.match(/^const places=(\{.*\});$/m)?.[1] || '{}');
for (const n of names) if (!places[n]) problems.push(`${n}: missing from the places table in script.js`);
for (const n of Object.keys(places)) if (!names.has(n)) problems.push(`places table names missing passage "${n}"`);
for (const [scene] of Object.values(places)) if (!existsSync(join(root, 'media/scenes', scene + '.jpg'))) problems.push(`scene "${scene}" has no media/scenes/${scene}.jpg`);
for (const [, file] of story.style.matchAll(/url\((media\/[^)]+)\)/g)) if (!existsSync(join(root, file))) problems.push(`style.css: missing ${file}`);

// 5. Sounds: every key the script plays is a track with a file.
const tracks = JSON.parse(story.script.match(/^const tracks=(\[.*\]);$/m)?.[1] || '[]');
for (const t of tracks) if (!existsSync(join(root, 'media/audio', t + '.mp3'))) problems.push(`track "${t}" has no media/audio/${t}.mp3`);
for (const [, k] of story.script.matchAll(/playLine\('([a-z]+)'\)/g)) if (!tracks.includes(k)) problems.push(`script.js: plays unknown track "${k}"`);

// 6. Variables read in [if ...] are set somewhere: in a passage's vars section or by the script.
const declared = new Set();
for (const p of story.passages) {
  const vars = p.text.split(/^--$/m);
  if (vars.length > 1) for (const [, v] of vars[0].matchAll(/^(\w+):/gm)) declared.add(v);
}
for (const [, v] of story.script.matchAll(/\bset\('(\w+)'/g)) declared.add(v);
for (const f of listIn(/const flags='([^']*)'/, 'the flags list').join(' ').split(' ')) declared.add(f);
for (const p of story.passages) for (const [, cond] of p.text.matchAll(/^\[if ([^\]]+)\]$/gm))
  for (const [v] of cond.matchAll(/[A-Za-z_]\w*/g)) if (!declared.has(v)) problems.push(`${p.name}: [if] reads "${v}", which nothing sets`);

if (problems.length) {
  console.error(`${problems.length} problem(s):\n` + problems.map(p => '  - ' + p).join('\n'));
  process.exit(1);
}
const linkCount = [...edges.values()].reduce((a, t) => a + t.length, 0);
console.log(`OK: ${names.size} passages, ${linkCount} links, ${endings.length} endings, all reachable and resolved.`);
