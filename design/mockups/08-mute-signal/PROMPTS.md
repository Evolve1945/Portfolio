# Mute, signal denial: the log

**In one sentence:** a wall of heavy type is everything I could say, and a cut in it, with a different edge on every row, shows the calm mauve and the one thing that matters.

Files: `index.html` (English), `fr.html` (French), `identity.html`. They are generated: edit `template.html`, `identity.template.html` or the texts in `build.mjs`, then run `node design/mockups/08-mute-signal/build.mjs`. `bash design/mockups/08-mute-signal/check.sh` tests the layout.

## Decisions

**First screen.** Three compositions, in `process/first-screens.html?v=1`, `2` and `3`.
1. A stepped block inside the wall. Clear, but the block looks like a card laid on a texture.
2. Two straight strips. The strongest name, but it reads as a poster and the edge has no character.
3. The noise stops at a different place on every row, and the rest of the screen is silent. **Chosen**: the edge is the identity and it survives in greyscale. The large name was taken from 2.

**Typeface.** Six tested with the real name and tagline in both languages: Special Gothic Expanded One, Anybody, Archivo Expanded, Bricolage Grotesque, Familjen Grotesk, Hanken Grotesk. Special Gothic Expanded One is chosen: it is wide and square, so its rows close into a wall. Bricolage, Familjen and Hanken are too narrow to build one. Anybody's shapes are distracting at small sizes.

**Mark.** Three outlines cut out of four rows all looked like stock icons: a filter, a text-align button, a frame. The fourth is the zone itself as one solid shape. See `process/marks.html`.

**Colour.** Palette 1, Dusty mauve. Mauve is never a detail colour: it is what lies behind the wall, so it only appears where noise is cut.

**The decision no template would make.** The page has no background in the usual sense. Its real ground is mauve, everything dark is a wall in front of it, and the page ends when the wall runs out.

## Round 1, flaws
1. "summarizer" ran under the zone.
2. "Web" was cut off in the skills zone.
3. The code sat in an ordinary two-column block, outside the rule.
4. The agent screenshot was too small to read.
5. The phone had no menu.
6. The French wall contained English words.
7. "Multilingual" was listed as a certain skill without saying which languages.
Fixed: text follows the zone's real outline. Code is a dark slab whose key line is the cut. The screenshot is cropped to the busiest agents.

## Round 2, flaws
1. The French notes ran out of their zone.
2. Note titles touched the edge.
3. A line of code was cut on the right.
4. On tablets the type was so large that the page was 17,600 pixels tall.
5. Two credit lines were clipped at 1024 pixels.
6. A project name hidden under the open zone could still take keyboard focus.
Fixed, and `check.html` written so that these faults cannot return unseen.

## Round 3, flaws
1. The project names in the open zone were timid beside the main name.
2. Silenced skills had a contrast of 2.5 to 1 in dark and 2.0 to 1 in light. Now 4.6 to 1 in both.
3. Hovering a word on the wall turned it mauve, against the colour rule. It is now underlined.
4. On the identity page the introduction overflowed, the banner melted into the page and the CV was half empty.
5. Pieces of a covered project name showed below the open zone.

## Known limits
- Commit counts (Ecosystem 149 of 155, Chatbot 89 of 180, Web 9 of 13) come from the 07 version, checked on GitHub on 24 December 2026. Only Web was counted again here, from the local copy.
- The agent screenshot is from July 2026. Many of its agents show zero tasks.
- The wall is decoration, hidden from screen readers. Its text comes from the case studies, code and commits.
- Checked in Chrome only.
