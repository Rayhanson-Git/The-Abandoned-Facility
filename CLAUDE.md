# Working rules for this repository

## Changes reach main only through a pull request

- Never push to `main`. Every change goes on its own branch and is opened as a pull request.
- After opening a pull request, wait five minutes, then check CodeRabbit's feedback once.
  If it is still reviewing, wait five more minutes and check one more time.
- If CodeRabbit reports a bug that breaks something, or a security problem that can really be exploited,
  fix it on the same branch, push, wait five minutes and check once again.
- If CodeRabbit reports nothing and the checks pass, merge without asking.
- If a finding is unclear, or the fix is not obvious, ask before merging.
- Any new repository gets CodeRabbit set up the same way (a `.coderabbit.yaml` like this one) before its
  first pull request.

## How the project fits together

- `src/story.twee` is the story (Twee 3, Chapbook 2.3.1). `src/style.css`, `src/script.js` and
  `src/head.html` are the stylesheet, the game script and the extra page head.
- `npm run check` must pass before a change is opened: every link resolves, every passage is reachable,
  no unhandled dead ends, every scene picture and sound exists, every `[if]` variable is set somewhere.
- `npm test` runs the self-test; `npm run build` writes the playable page to `dist/`.
- `design/` draws `assets/logo.svg`, `assets/hero.svg` and `assets/social.png`
  (`cd design && npm install && npm run build`). Its output is deterministic; commit the regenerated files.
- `docs/original/` is the class submission exactly as exported from Twine. Do not edit it.
- Do not change the plot or the endings. Public text stays plain, with no emoji, and never says or implies
  that AI made the game. Never commit secrets.
