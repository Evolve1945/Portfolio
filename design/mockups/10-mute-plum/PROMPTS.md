# Mute, plum: the log

**Feedback on 09:** keep text at the back, add some dark purple with a palette that works in light and dark, add other useful UI.

**Text at the back.** It lives only inside the dark shapes, as one giant faint line per step, never behind a paragraph. The step someone points at, or reaches with the keyboard, goes silent. A first try used letters the same size as the project names: they fought each other.

**Purple.** Three tried in both themes, in `palettes.json`: Plum, Wine, Ink violet. Plum is chosen. Wine reads as burgundy. Ink violet, the blue one, is the one that looks generated. What avoids that look: a red-leaning, dull purple, flat areas, no gradient, no glow, one pink taken from the badge family.
The same plum, `#35183f`, is the background in dark and the shapes in light.
Pink means "silence" or "still open", nothing else: the silenced agent, the 2028 step. The mute button turns pink while pointed at.
To see another palette: `node design/mockups/10-mute-plum/build.mjs 2` (or 3), then run it again without a number to come back.

**Added.** "Mute the details" keeps the essential for someone in a hurry. "The path so far" shows five years as steps, the last one open.

**Flaws found and fixed.** The first steps of the path were narrower than their text on phones and small laptops. One line claimed the systems run with the laptop closed: false, Ecosystem runs locally.

**Known limits.** Checked in Chrome only. The identity page still describes version 08.
