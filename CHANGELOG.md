# Changelog

## Unreleased

### Changed
- New look: the field recorder. Each passage sits in one solid instrument panel. A tuning dial across its
  top moves one notch per chapter, choices are numbered keys with a light that comes on under the
  pointer, the main action is an orange key, and puzzles sit in recessed screens inside the panel. The
  title screen, endings and death screens use the same panel, and panels, the map and the status line
  share its rounded hull.
- The story text is set in Public Sans instead of Arial.
- New logo and browser tab icon: the lit door at the end of the pier, in place of the fish.
- The README banner and social preview are now the game's own title picture with its title panel, in
  place of a drawn scene. The README has screenshots and a table of controls.
- Links to the live game, the share preview and the credits now use GitHub's own addresses.
- Motion pass on the existing look. When the scene changes, the old picture dissolves from the top down
  instead of cutting. Each passage draws its chapter line, raises its headline and brings the text in
  one line after another, and the choices slide in with a small bounce. Choices and buttons give a
  little when pressed.
- Panels shrink away when they close instead of vanishing, and a click on the dimmed area around a
  panel now closes it, the same as Escape.
- One layered shadow scale for panels, the map and the status line, in place of single heavy blurs.
- A solved console swells once and sends out a ring of light. The status line slides in from the side.
- Thin scroll bars in the game's own colours, shown in panels on hover.
- All of it stays off with reduced motion and with the game's own motion switch.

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
