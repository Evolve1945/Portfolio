# Mute, the product page: the log

**Feedback on 11:** "cosmic" meant a gradient going down to a real dark purple, #250536. The typeface was wrong. "UI" meant something like the sites of Apple, Logitech or Razer, linked to Mute.

**The page is built like a product page.** One object, one message per screen. The object is Mute's jammer.
1. The opening scene stays still while you scroll. The jammer is closed and the text at the back is loud: "Every portfolio makes noise." Its antennas rise and the text is cut away around it: "Mute cuts it." Silence: "What is left is the work."
2. Projects: Ecosystem as the main feature with its real dashboard, the four others as large tiles.
3. Five failures, then silence: the circuit breaker to try.
4. Tech specs: the skills. Versions: the years. "Available 2028.": contact.

**Colour.** A gradient from the mauve of Mute's badge through violet to #250536. The light theme runs the other way, from #250536 to a pale lilac.

**Typeface.** Back to Special Gothic Expanded One, from versions 08 to 10. No stars.

**The jammer.** 40 frames rendered from the 3D model in `design/render`, relit as a dark studio shot: `node render/jobs.mjs`, `node render/render.mjs f`, `python render/cut.py`, then `node build.mjs`. The model is ours, the design of the object is Ubisoft's: the page says so at the bottom.

**Flaws found and fixed.** The jammer image covered the links at the end of the page. "FR EN" collided. "Caractéristiques" was wider than small phones. The metal was overexposed. On phones the handles left the screen.

**Known limits.** Checked in Chrome only. The big name on the gradient has a contrast of 3.7 to 1 at its weakest point, enough for very large letters only. The frames weigh 2.7 MB in all. `render/raw` is a working folder and can be deleted.
