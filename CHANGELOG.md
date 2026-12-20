# Changelog

## Unreleased

### Changed
- Links to the live game, the share preview and the credits now use GitHub's own addresses.

## 2026-12-20: public repository

The story, plot and endings are unchanged.

### Fixed
- Removed two stray leading spaces in the source of the "A lift for two" and "Twelve names" passages.
- The credits, the title screen and the closing panel now show my name as Harvey Rayhanson.

### Changed
- The story is kept as Twee 3 (`src/story.twee`) with the stylesheet and script in their own files,
  instead of one exported HTML file.
- Pictures, sounds and the font now ship as separate files that load when needed. The page went from
  9.9 MB to about 335 kB. Each sound loads the first time it plays; if one cannot load, that sound is
  skipped and the game carries on.
- The page declares its language (English) for screen readers and browsers.

### Added
- A fish logo, used as the browser tab icon, plus a README banner and a social preview image, all drawn
  in SVG by `design/artwork.mjs` in the game's own colours and font.
- A page description and social preview tags, so links to the game show a title, summary and image.
- `scripts/check.mjs`: checks that every link resolves, every passage can be reached, every passage
  without links is a death the game handles, every ending leads back to the menu, every scene picture
  and sound exists, and every variable an `[if]` reads is set somewhere.
- `scripts/test.mjs`: a self-test for the Twee reader and the checker, including a broken link and a
  dead end that the checker must catch.
- CI on Linux, macOS and Windows, and a GitHub Pages deploy.

### Checked
- Played every route in a browser: all seven endings, both extra routes into the "Twelve names" ending, New
  Game+, and a death with its retry. Every passage was opened at desktop and phone width. No broken
  links, unreachable passages, unhandled dead ends, script errors or sideways scrolling were found.

## 2026-12-15: Director's Cut 3.2 (class submission)

The version submitted for MTEC 1102, kept unchanged in `docs/original/`.
