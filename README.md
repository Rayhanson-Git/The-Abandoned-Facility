<div align="center">

<img src="assets/logo.svg" width="96" height="96" alt="The Abandoned Facility logo: a small fish with one larger orange fin">

# The Abandoned Facility

**A choice-driven mystery on a flooded North Atlantic radio station, playable in the browser.**

[![CI](https://github.com/Rayhanson-Git/The-Abandoned-Facility/actions/workflows/ci.yml/badge.svg)](https://github.com/Rayhanson-Git/The-Abandoned-Facility/actions/workflows/ci.yml)
[![Deploy](https://github.com/Rayhanson-Git/The-Abandoned-Facility/actions/workflows/deploy.yml/badge.svg)](https://github.com/Rayhanson-Git/The-Abandoned-Facility/actions/workflows/deploy.yml)
[![Play](https://img.shields.io/badge/play-in%20the%20browser-ff8954?style=flat-square)](https://rayhanson-git.github.io/The-Abandoned-Facility/)
[![Twine](https://img.shields.io/badge/Twine-Chapbook%202.3.1-90e2dc?style=flat-square)](https://klembot.github.io/chapbook/)
[![License](https://img.shields.io/badge/license-MIT-061014?style=flat-square)](LICENSE)

[About](#about) · [How to play](#how-to-play) · [Features](#features) · [The story](#the-story) · [How it is built](#how-it-is-built) · [Project structure](#project-structure) · [Run locally](#run-locally)

<a href="https://rayhanson-git.github.io/The-Abandoned-Facility/"><img src="assets/hero.svg" width="100%" alt="A flooded radio station at night, with a lit door at the end of a pier, beside the title The Abandoned Facility"></a>

</div>

## About

The Abandoned Facility is an interactive story I wrote and built in Twine for MTEC 1102 at City Tech. You
cross to a radio station that went dark six years ago, because your sister's voice is coming from it. The
last ferry leaves at dawn. What you find, who you trust and what you broadcast decide which of seven
endings you reach.

This repository holds the Director's Cut: the story as Twee source, a build that turns it into a playable
page, a checker that proves every passage connects, and the original file I handed in for class in
[`docs/original/`](docs/original/).

## How to play

Play it at **[rayhanson-git.github.io/The-Abandoned-Facility](https://rayhanson-git.github.io/The-Abandoned-Facility/)**.
It runs in any modern browser, on a computer or a phone. Headphones help.

- Choose a line to act. Number keys 1 to 9 pick a choice outside puzzles.
- **M** opens the station blueprint. **R** opens the radio once you have made contact. **E** opens the
  evidence board.
- Field notes keep track of what you have found. Hints adapt to the move you are on.
- The game saves to your browser. Use the menu to save to a slot, load, replay a chapter or review the
  endings you have found.

## Features

- 76 passages and seven endings, across four chapters and an epilogue.
- Eight puzzles inside the story: a radio signal, a door code, water tanks, a tape order, a pairs
  sequence, the rescue lift, a card reader and a power switch.
- A radio for tracing the voice and an evidence board for linking what you find.
- A station map that follows you, plus a full blueprint.
- 21 scene illustrations, an ambient score synthesised in the browser, recorded surf, weather and
  cutscenes.
- Save slots, checkpoints, chapter select, an endings gallery and New Game+.
- Settings for music, weather and effects volume, radio voices, sound captions, motion, large text and
  the minimap. Motion also follows the system's reduced-motion setting.

## The story

North Sound, Station 09, six years after it went silent. A ferry drops you at the pier in the rain with
one night to find out why your sister's voice is on the air. The station is half under water and the
power grid is failing.

## How it is built

```mermaid
flowchart LR
  A["src/story.twee<br>style.css · script.js"] --> B["scripts/check.mjs<br>links, reachability, assets"]
  A --> C["scripts/build.mjs"]
  V["vendor/chapbook-2.3.1.html"] --> C
  M["media/<br>scenes · audio · font"] --> C
  C --> D["dist/index.html"]
  D --> E["GitHub Pages"]
```

I wrote the story in Twine with the Chapbook 2.3.1 story format. Here it is kept as Twee 3, so every
passage is plain text that can be read and reviewed. One JavaScript file adds the puzzles, saves, radio,
evidence board, map, Web Audio score and canvas weather on top of Chapbook.

`scripts/build.mjs` writes the story into the Chapbook runtime and copies the media beside it. Pictures
and sounds load as they are needed, so the page is about 335 kB instead of the 9.9 MB single file Twine
exports.

`scripts/check.mjs` fails the build if a link points nowhere, a passage cannot be reached, a passage has
no way out and is not a death, a scene picture or sound is missing, or an `[if]` reads a variable nothing
sets. CI runs it, the self-test and the build on Linux, macOS and Windows.

`design/artwork.mjs` draws the logo, the banner and the social preview from code, in the game's own
colours and font, and gives the same files on every run.

## Project structure

```text
src/
  story.twee        the story: 76 passages in Twee 3
  style.css         the game's stylesheet
  script.js         puzzles, saves, radio, map, audio and menus
  head.html         page description, favicon and social preview tags
media/
  scenes/           21 scene illustrations
  audio/            18 sound clips
  fonts/            Barlow Condensed
scripts/
  build.mjs         builds dist/index.html
  check.mjs         checks links, reachability and assets
  test.mjs          self-test for the reader and the checker
  twee.mjs          reads Twee 3
vendor/             the Chapbook 2.3.1 runtime
design/             draws assets/ (logo, banner, social preview)
assets/             logo.svg, hero.svg, social.png
docs/original/      the HTML file submitted for class
```

## Run locally

You need Node.js 20 or newer. The game itself has no dependencies.

```bash
git clone https://github.com/Rayhanson-Git/The-Abandoned-Facility.git
cd The-Abandoned-Facility
npm run check
npm test
npm start
```

`npm start` builds the game and serves it at http://localhost:8000. To redraw the artwork:

```bash
cd design && npm install && npm run build
```

To read or edit the passages in Twine, import `src/story.twee` (Library, Import). The stylesheet and
script stay in `src/style.css` and `src/script.js`, so preview the game with `npm start` rather than
inside Twine.

## Credits

Story, game design and code by Harvey Rayhanson ([@Rayhanson-Git](https://github.com/Rayhanson-Git)).
Built on Chapbook by Chris Klimas. Barlow Condensed by the Barlow Project Authors (SIL Open Font License
1.1). Surf adapted from "Sea waves.wav" by Ganesh Mohan T (CC BY-SA 4.0). The full credits are in the
game's Credits panel.

## License

The code and story are MIT licensed; see [LICENSE](LICENSE) for the third-party parts and their licenses.
