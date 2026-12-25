# Mute, the quiet version: the log

**Feedback on 08:** "too chaotic, a person should be able to gather the information simply, as much as memorizing."

**What was wrong.** 08 kept the noise on screen the whole time. Half-cut words, zones that changed side, 23 agents and 64 note titles all asked for attention. Mute is the opposite: once he has acted, it is quiet.

**What changed.**
- The noise is shown once, for about half a second when the page opens, then cut. It never comes back. People who ask for less motion never see it.
- What stays is the stepped black edge. It holds the five project names, frames the Ecosystem part and closes the page.
- One reading pattern everywhere: the question on the left, the answer on the right.
- Every project answers the same things in the same order: what it is, my part, what it is built with, where to read more.
- One agent to silence instead of 23. Skills in five lines. One link to the notes instead of 64.

**Flaws found and fixed.** On phones the agent's name was clipped and the email broke in the middle of ".com". The dashboard picture was too small to read, so four of its entries are now text. After the first screen the stepped edge vanished. "Compétences" was too wide on small phones.

**Generated files.** Edit `template.html` or the texts in `build.mjs`, then run `node design/mockups/09-mute-quiet/build.mjs`. `bash design/mockups/09-mute-quiet/check.sh` tests the layout.

**Known limits.** Checked in Chrome only. The identity page still describes version 08. The Chatbot is dated 2023, from its case study; `src/data/projects.ts` says 2025 in its year field.
