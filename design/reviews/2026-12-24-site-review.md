# Site review, 24 December 2026

**What was reviewed.** The preview of branch `mute-design`, compared with the live site. The preview was redeployed at least three times while I was testing. The commit reviewed is `fe5562a`, the last one online when I finished. Accent text, text sizes, page heights and the timeline were measured again on that commit. The Notes page was reviewed again on `f029bf0`. Section 7 lists what has been fixed since. Anything that only existed in an earlier build is left out.

**How to read the evidence.** "Seen" means I looked at it in Chrome. "Measured" means a script read the value in the browser. "Read in the code" means I read the source. "Old" means the problem is also on the live site today. "New" means the redesign introduced it.

**Coverage: 23 of 23 chosen pages, in both languages and both themes, at 360, 768, 1280, 1440 and 1920 pixels.** The 23 are 11 main pages, 5 project pages, 6 individual notes and one address that does not exist. The other 58 of the 64 notes were only checked for a working link and for the text of their card in the index. Every page was loaded and measured at every width; I looked closely at a selection of the screenshots, not at all of them.

---

## 1. Verdict

- **Recruiter:** I would not call him from this site today, because the CV I download asks for a 2027 apprenticeship and a summer 2026 job, contains "[to add]", and contradicts the site.
- **Designer:** the home page has a real identity, but the inner pages are the old card template under a purple banner, and the most memorable object on the site explains nothing to its main audience.
- **Decision: publish after fixes.** The CV, the claims about AI, the privacy text and the "Silence it" button come first; most of the serious content problems are already live, so waiting does not protect him from them.

---

## 2. The first 30 seconds

I opened `/en` at 1440 × 900 as a recruiter, before reading any code.

| Question | What I understood |
|---|---|
| Who is he? | A computer-engineering student at EFREI Paris who works in Python and web development. Clear. |
| What does he want? | A developer apprenticeship, and internships before it. Clear, but it is the last line of the column, below two buttons. |
| From when? | "2028". No month, no length, no work-study rhythm. "Internships sooner" has no date at all. |
| Best proof? | Probably "Ecosystem", but I only learned that from a caption about an agent being "silenced". Nothing on the first screen says "this is my main project and here is what it does". |

**What stayed unclear**

- What "researcher is silenced" means, who Mute is, and why there is a grey device on a student's portfolio.
- Whether the moving map shows a real system. It sits directly above "Live from GitHub", so I assumed it was live. It is a scripted animation that picks the failing agent at random.
- What year of study he is in. The site says "Promo 2029"; the CV says second year of the engineering programme, started in 2023.
- What he built himself and what an AI built.

**Does the map explain anything to an outsider?** No. A visitor who does not know agents, circuit breakers or Rainbow Six Siege sees 23 dots, of which one has a name, and has to decode a metaphor (the jammer) for a metaphor (the circuit breaker). The sentence "cuts off an agent that fails five times in a row, so it can't drag the other 22 down" is good, but it is small text under the animation. The map takes about half of the first screen and competes with the only sentence I needed.

**Would I call him?** Not yet. **The one thing that would change my answer:** a correct, current CV with start date, length and rhythm, and one project where he states exactly which part he wrote and can explain without help. The Chatbot page is already close to that.

---

## 3. Negative

### 3.1 What isn't working

**1. Both CV PDFs are out of date, unfinished and contradict the site.** BLOCKING. Seen in both PDFs. Old: the live files are identical.
- The heading asks for "Summer 2026 job / developer internship, apprenticeship 2027". The site says 2028. Summer 2026 is over.
- The portfolio link reads "[to add]" / "[a ajouter]", and the portfolio project reads "[link coming]" / "[lien a venir]".
- The French CV has no accents at all: "Etudiant ingenieur", "Competences", "Francais".
- It says Cyberpix has "hand-drawn" / "faits main" sprites. The site says the sprites come from itch.io and "are not made by us". One of the two is false.
- Ecosystem, his main project, is missing.
- It publishes his home address and phone number to anyone, on the site and in a public repository.
- *Who it hurts:* every recruiter, because the CV is the file that gets forwarded.
- *Smallest fix:* remove the two download buttons today. Then regenerate both PDFs from the same facts as the site, with accents, and without the street address.

**2. "Silence it" silences the neighbours too.** SERIOUS. Measured on `/en` at 1440, 7 tries out of 7. New.
- I chose one agent and pressed "Silence it". Between 4 and 7 agents were silenced each time. Example: I asked for "coder" and got "Silenced: coder, tester, documenter, vision."
- This shows the opposite of the project's point. The real breaker isolates one agent so that the others keep working.
- *Who it hurts:* the technical reader, the only one who understands the map.
- *Smallest fix:* when the button is used, cut only the chosen agent. Keep the area effect for dragging, and say that it is a toy.

**3. The map does not explain itself.** SERIOUS. Seen in both languages. New.
- At rest, 22 of 23 dots have no name. The role of an agent appears only after a click.
- Nothing says it is a simulation. The code picks the failing agent at random (read in the code).
- *Smallest fix:* replace the title "System map" with one plain sentence, for example "My project Ecosystem: 23 AI programs that work together. When one fails, it is cut off and the others continue." Add the word "Simulation" and a direct link to the project. Today the only link goes to a technical note.

**4. The new Notes page is clear but far too long.** SERIOUS. Measured on commit `f029bf0`. New.
- The picture cards replaced the old list, and every one of the 64 now has a real summary in both languages (107 to 168 characters in English). This part is good.
- The page grew from 7,487 to 17,456 pixels at 1440, and from 13,651 to 29,212 on a 360-pixel phone in French. The first card comes after three text boxes and a graph.
- The filter works: "Reliability" shows its 9 cards and returns to the first one. On a phone the nine filters scroll sideways (1,081 pixels in a 360-pixel strip), and only the cut-off edge hints at it.
- Cards can be reached and read by keyboard, and all are visible with reduced motion.
- On `f029bf0`, 21 note pages still opened with "tags: [...] created: ..." as a large heading. This is fixed, see section 7.
- *Smallest fix:* show the 8 best cards first, and the rest on request.

**5. The page for a wrong address is the framework's default.** MINOR. Seen on `/en/…` and `/fr/…`. Old.
- White page, English text even under `/fr`, no header, no link home.
- *Smallest fix:* add a not-found page with the site header and a link home, in both languages.

**6. The journey timeline hides what has not been scrolled to.** MINOR. Measured at 1440 and 360. New.
- On arrival one project of five is visible, above an empty column. The space between points is now 76 pixels (56 on the live site), so the gaps are fine; the hiding is the problem. In print, 4 of 5 projects are blank.
- Scrolling slowly, fast, to the end and back up works. With reduced motion everything is visible.
- *Smallest fix:* show future points at reduced strength instead of invisible, and show all of them in print.

### 3.2 Technical

**7. Every page tells search engines that it is a copy of the home page.** SERIOUS. Measured on all 22 existing pages, in both languages. Old.
- The canonical address is always `/en` or `/fr`, and the language alternates point to the home page too. Search engines are being told to ignore the projects and notes.
- *Who it hurts:* anyone searching for his name with a project or a skill.
- *Smallest fix:* build the canonical and the alternates from the current path instead of in the shared layout.

**8. Six pages share the home page's title.** MINOR. Measured: journey, RNCP, notes, now, CV and contact. Old.
- Those six, the five project pages and the six notes I opened also share the home description. The privacy page is missing from the sitemap.
- *Smallest fix:* reuse the titles and introductions that already exist in `messages/`.

**9. No preview image when the link is shared.** MINOR. Measured. Old.
- The site announces a large image card but provides no image, so a link on LinkedIn has no picture.
- *Smallest fix:* one 1200 × 630 image.

**10. Three of the six notes I opened scroll sideways on a phone.** MINOR. Measured three times at 360 pixels. Old for the two I compared.
- Widths: "Inspiration Sources" 575, "Agent Mesh" 384, "Dashboard" 380.
- *Smallest fix:* let long inline code and links break.

**11. Two links inside notes lead nowhere.** MINOR. Measured. I did not check whether the live site has the same links.
- `http://localhost:11435` only exists on his own computer, and `https://api.perplexity.ai` returns 404.
- *Smallest fix:* show them as text.

### 3.3 Readability

**12. Project pages are walls of text whose section titles are smaller than the text.** SERIOUS. Measured on `/en/projects/ecosystem`. Old.
- Page height is 9,135 pixels at 1440 and 12,386 at 360. Section titles are 12.8 pixels; paragraphs are 16.
- A recruiter cannot scan it: "What I built" looks like a caption.
- *Smallest fix:* section titles at 22 to 24 pixels in the serif font, a three-line summary at the top (problem, my part, result), and half the text removed.

**13. The giant background text is clutter on most pages.** SERIOUS. Seen on all page types. New.

| Page | Judgement |
|---|---|
| Home, first screen | Defensible. It sets the mood, but it runs behind the introduction and the cut-off fragments ("s, stopword") look like a loading error. |
| Home, skills band and contact band | Skills: acceptable. Contact: it repeats the sentence printed on top of it. |
| About, Projects, Skills, Journey, RNCP, Notes, Now | Clutter. It is the page's own subtitle, enlarged and cut, directly behind that same subtitle. |
| CV, Contact, Privacy | Worst. "The best ways to reach me" is repeated in giant letters behind itself. |
| Project pages | Clutter. It repeats the tagline. |
| Notes | Clutter. It repeats the summary. |
| Missing page | None. |

- Contrast is not the problem: text stays at 5.06:1 or better even on top of it. Attention is.
- *Smallest fix:* keep it on the home page only.

**14. Names on the map overlap and vanish.** MINOR. Measured and seen at 1440. New.
- After "Silence it", "coder" and "documenter" were printed over each other. Where a silenced name runs past the light circle onto purple, contrast is 1.73:1; the minimum is 4.5:1.
- *Smallest fix:* put silenced names on a light label, as already done for the selected agent.

### 3.4 Accessibility

**15. The image viewer leaves the keyboard behind it.** SERIOUS. Measured twice on `/en/projects/ecosystem`. Old.
- After opening a screenshot with Enter, focus stays on the page underneath, and four Tab presses all landed on hidden buttons. Escape does close it.
- *Smallest fix:* use the browser's native `<dialog>` element, or move focus into the viewer and keep it there.

**16. The French site serves English notes without saying so.** MINOR. Measured on `/fr/notes/circuit-breaker`. Old.
- The page is declared French and the English text has no language mark, so a screen reader reads English with French pronunciation. Sighted visitors get no warning either.
- *Smallest fix:* `lang="en"` on the note, and one French line saying that notes are written in English.

**17. There is no "skip to content" link.** MINOR. Measured at 1440. I did not test the live site for it.
- A keyboard user passes 11 controls before the content of every page.

**18. The result of "Silence it" is not announced to screen readers.** MINOR. Measured. New.
- The announcement is switched on only after the jammer has been moved with the arrow keys.
- *Smallest fix:* also switch it on when the button is pressed.

**19. Small naming gaps.** MINOR. Measured with axe, an automated accessibility checker. The live site was not run through axe.
- The header and footer menus have no names to tell them apart. The language switch is called "Language" even in French (read in the code). Wide code blocks were flagged as not reachable by keyboard on Ecosystem and 5 of the 6 notes.

### 3.5 Design

**20. Two different sites are joined together.** SERIOUS. Seen at 1440 in both themes. New.
- The home page has stepped shapes, full-width colour and large project rows. Every inner page is a set of thin-bordered rounded cards under the same purple banner. The same five projects are bold rows on the home page and small generic cards on `/projects`.
- *Smallest fix:* reuse the home page's project rows on `/projects`, and vary the banner colour by section.

**21. There is almost nothing to look at.** SERIOUS. Seen. Old.
- Cyberpix is a video game with no picture of it. Chatbot and Portfolio have none either. `/projects` has no thumbnails. The first of the web project's two pictures is a dark, unreadable mockup, and the second is a photo of a campus.
- *Smallest fix:* one real screenshot or a 10-second clip per project, on the list and on the page.

**22. What he wants was demoted.** SERIOUS. Measured at 1440 × 900. New.
- "Open to a 2028 developer apprenticeship" starts at 719 pixels, below the buttons. On the live site it is at 169 pixels, above the title. The largest text is now a slogan that could belong to anyone.
- *Smallest fix:* move the line back above the title.

**23. The content edge jumps.** MINOR. Measured at 1440.
- The header starts at 72 pixels, inner titles at 164, and the content of CV, Now and Privacy at 356. On those pages the title and its content do not line up.
- *Smallest fix:* one left edge for the title and content of each page.

**24. An empty coloured box in the Chatbot figures.** MINOR. Seen and measured: three figures in a four-column grid. Old, but far more visible with the new colours.
- *Smallest fix:* match the number of columns to the number of figures.

**38. The "Built with AI assistance" badge looks like a link.** MINOR. Measured on `/en/projects/ecosystem` in both themes. New.
- It is printed in the same peach as the links on that banner (#f7d3b5), next to a neutral "Advanced" badge. It is not clickable. The dot in the "RK." logo also keeps the accent colour.
- *Smallest fix:* give the badge the neutral colour of its neighbour.

**Does it look generated by AI, and where?** The home page mostly does not. The inner pages do, in these places:
- identical rounded cards with a tiny monospace label above each title;
- the 01 / 02 / 03 boxes explaining the notes page;
- four-number strips that count things nobody asked about ("9 RAG memory collections");
- the dash in almost every sentence: 105 in the project file alone;
- sentences built on "not X, but Y": "The point was never a demo: it was…", "not a grid of cards, but a place that…";
- project pages that all follow the same six headings, whatever the project.

**What would a hiring designer mock?** The page subtitle printed twice, once in giant letters. A game project without a picture. A game gadget as the centrepiece of a professional site.

**What would they remember a day later?** Purple, and a strange grey device. Not his name's link to a skill.

### 3.6 Content and credibility

**25. The role of AI is presented honestly on one project and played down on another.** SERIOUS. Seen, and read in the public repository.
- Ecosystem is honest: "I didn't write every line".
- The Portfolio page says AI "mostly acted as a guide and a debugging aid". The same page ends by hoping to build these components without "heavy assistance". The redesign commits on this branch are co-signed by Claude. All of this is one click away.
- The footer says the jammer is "my own 3D model". It is written as code, in work that arrived with those co-signed commits. I cannot tell who wrote it. If an AI did, the sentence must say so.
- *Who it hurts:* him, in the interview, when someone opens the repository.
- *Smallest fix:* one plain paragraph, the same everywhere: what AI wrote, what he decided, what he can rewrite unaided.

**26. The public repository says that part of the project text is guesswork.** SERIOUS. Read in the public files. Old.
- `TASKS.md` tells him that the "challenges", "limits" and next steps "are my best guess — correct them to what actually happened". The box is not ticked. `projects.ts` carries a similar comment.
- Later commits show that Chatbot and Cyberpix were corrected from an interview. I found no such trace for the web project.
- *Smallest fix:* have him confirm every "Problems I hit" section, then remove these notes from the public repository.

**27. The numbers for the main project disagree.** SERIOUS. Seen. Old.

| Fact | Values on the site |
|---|---|
| Agents | 23 (home, project figures), 12 ("a 12-agent orchestrator", same project page), 18 (Agent Mesh note), 11 (Watchdog note) |
| Dashboard views | 35 (project page), 29 (Dashboard note) |
| Pipeline engine | Already built ("a pipeline engine (DAG) chains dependent tasks") and still to do ("Next: a task-dependency DAG"), same page |

- *Smallest fix:* correct the project page first, then put a date on old notes or remove them.

**28. The privacy page is wrong about cookies.** SERIOUS. Measured on both sites. Old.
- It says "This site sets no cookies" and that nothing is stored on the device. Each page sets a cookie named `NEXT_LOCALE`, and the theme button saves a value in the browser.
- They are harmless. The false statement is not.
- *Smallest fix:* "One technical cookie remembers your language, and your browser stores your theme choice."

**29. His Russian has two levels.** SERIOUS. Seen. Old.
- About says "French & Russian (native)". Home, Skills, the CV page and the PDFs say C1. Languages are easy to test, so this makes the rest look careless.
- *Smallest fix:* choose one.

**30. Skill levels are not supported by their proof.** SERIOUS. Seen on `/en/skills`. Old.
- Python is rated "Confident", with Cyberpix as proof, but the Cyberpix page says his friend "wrote most of the code". The CV says Python is "intermediate".
- C is "Practiced" on the site and "basics" on the CV. C, SQL, Java, algorithms and Linux have no proof at all, although the page promises one for each and the home link says "every skill and its proof".
- *Smallest fix:* remove Cyberpix as proof of Python, align the levels with the CV, and drop the word "every".

**31. The request is too vague to act on.** SERIOUS. Seen on home and contact. Old.
- No start month, contract length, work-study rhythm or internship dates. A bac in 2023 and "Promo 2029" make six years, with no explanation.
- *Smallest fix:* one line, for example: "Apprenticeship from September 2028, [length], [rhythm]. Internship: [months], [weeks]."

**32. Weak numbers are displayed as achievements.** MINOR. Seen.
- "Stars 0" appears on the project pages. "304 commits I wrote" means nothing without knowing how much of them AI produced. Chatbot displays 180+ commits; its GitHub panel shows that 89 are his.
- *Smallest fix:* remove stars and the commit count.

**33. His real work experience is buried.** MINOR. Seen on `/en/cv`. Old.
- Eight months selling at Galeries Lafayette, using foreign languages daily, is worth more to a recruiter than an RNCP grid. The page gives it two words and no date.
- *Smallest fix:* add the dates and one line each.

**34. Language mistakes and untranslated parts.** MINOR. Seen. All old, except where the text is new.

| Where | Now | Should be |
|---|---|---|
| FR, about | "en entamment de vrais projets" | "en entamant" |
| FR, about | "je souhaite me spécialiser. — avec l'idée" | Remove the full stop |
| FR, Ecosystem | "Claude et leurs différents modèles" | "ses différents modèles" |
| EN, Ecosystem | "Claude and their different models" | "its different models" |
| EN, Ecosystem | "replayed until reaching success" | "retried until they succeed" |
| EN, about | "a programming mentor whom I check in with" | "a mentor I check in with" |
| FR, web project | "les contraintes du module imposées" | "les contraintes imposées par le module" |
| FR, skills | "Présentées en compétence puis sous-compétence puis preuve" | "Chaque compétence, avec sa preuve" |
| EN, skills | "BC03 · Mise en œuvre" and four other French headings | Translate |
| FR, home and projects | "Web project", "2D game", "live · daily" | "Projet web", "Jeu 2D", "mis à jour chaque jour" |

- Jargon with no explanation: RNCP, NSI, TI402, RAG, TF-IDF, DAG, dead-letter queue, "git trace", "digital garden".

### 3.7 What people won't like

**35. Some sentences and books work against him.** MINOR. Seen on About and Now. Old.
- "The harder parts to the mid-level, the overflow to me" reads as giving away the hard work.
- "School material moves slower than the tech it teaches" will annoy a school partner or a tutor.
- "Before eventually building something of my own" tells an employer that he will leave.
- The reading list opens with "The 48 Laws of Power" and "The Art of Seduction". Many managers see manipulation, not strategy.
- *Smallest fix:* cut the first three, and keep three books, starting with "Deep Work".

**36. The Rainbow Six Siege reference needs explaining, and still gives nothing back.** MINOR. Seen. New.
- Non-players do not know who "Mute" is; the only explanation is in the footer. Some recruiters will see a shooter's gadget first and the engineering second.
- *Smallest fix:* say "signal jammer" on the map and keep the game credit in the footer.

**37. The "Now" page is five months old.** MINOR. Seen: "Last updated 2026-07-25". Old.
- *Smallest fix:* update it or remove it from the menu.

---

## 4. Positive

- **The home page is recognisable.** The stepped purple shape and the large coloured project rows do not look like the usual student template. The live site does.
- **Cyberpix and Chatbot are honest in a rare way.** He credits his friend for the code, says what is missing and what stopped him. This is the most convincing writing on the site and the model for the rest.
- **The circuit-breaker code and its note match.** The excerpt is short, readable and explains why only one retry passes. This is the best technical proof he has. It deserves a link from the first screen.
- **The basics of motion and colour are done properly.** Pause works, reduced motion gives a still picture, and I found no text below the contrast minimum outside the map.
- **The current link style is right.** Peach links measure between 5.3:1 and 12.4:1 on dark areas, plum links at least 7.28:1 on light ones, and the underline means colour is not the only signal. The active language is bold and underlined as well. Keep this and stop changing it.
- **The larger small text costs nothing.** The smallest text is 12.8 pixels (some was 11.2 on the live site). On 13 page types in both languages, at 360, 768 and 1280, it causes no sideways scrolling, and no short label breaks in two at 360.
- **The map works by keyboard and touch.** Arrow keys move between agents and move the jammer, focus is visible, and targets are 36 × 36 pixels.
- **It is fast and stable.** On a simulated slow phone the main content appeared in about 1.5 seconds, twice, with no layout shift. The live site took 1.4. Page weight rose from 413 to 558 KB, of which the jammer picture is 176 KB.
- **The language switch keeps you on the same page, and the email button also copies the address.** Both save a recruiter time.

---

## 5. The ten changes to make first

| # | Change | Findings | Effort |
|---|---|---|---|
| 1 | Remove the CV downloads now, then publish two corrected PDFs without the street address | 1 | Medium |
| 2 | Write one honest paragraph about AI and use it everywhere, including the jammer credit | 25 | Small |
| 3 | Correct the contradictions: agents, views, pipeline engine, Russian, skill levels, cookies | 27, 28, 29, 30 | Small |
| 4 | Move the apprenticeship line above the title and add month, length and rhythm | 22, 31 | Small |
| 5 | Make "Silence it" cut one agent, label the map as a simulation, and explain it in one plain sentence | 2, 3, 36 | Small |
| 6 | Confirm each "Problems I hit" section with him, then remove the working notes from the public repository | 26 | Medium |
| 7 | Shorten the Notes page: the 8 best cards first, the rest on request | 4 | Small |
| 8 | Remove the background text from every page except home | 13 | Small |
| 9 | Give every page its own canonical address, title and description | 7, 8 | Small |
| 10 | Rework the project pages: larger section titles, a short summary, one real picture each, and the home page's rows on the list | 12, 20, 21 | Large |

---

## 6. Not tested, and why

- **A real screen reader.** I checked names, roles and announcements in the page, not with NVDA or VoiceOver.
- **Real phones, Safari and Firefox.** Everything ran in Chrome on Windows. Touch and phone sizes were simulated.
- **Dragging the jammer with a finger.** I tested mouse, keys and tapping only.
- **200% zoom** was simulated with a half-size window on four pages (home in both languages, Skills, Ecosystem). None scrolled sideways. The other pages were not tested this way.
- **The two LinkedIn links.** LinkedIn blocks automatic checks (code 999), so I cannot say whether the profiles open. The other external links were opened by script; the failures are in finding 11.
- **Whether an email arrives.** I checked the address, the subject and the copy, and sent nothing.
- **The private Ecosystem code.** Its claims were compared only with each other and with the published excerpts.
- **The full text of 58 of the 64 notes.**
- **Whether the text on every background is comfortable for people with low vision.** Contrast was measured on 13 page types of the English site; the French pages were covered only by the automated checker.

---

## 7. Update: what was fixed after the review

Rudolf asked for the display and missing-content problems to be fixed, without touching any sentence. These changes are online on the preview since commit `3d5b8a2`, and were tested there in Chrome. The live site is unchanged.

| Finding | Change | Test result |
|---|---|---|
| 2, 18 | "Silence it" cuts off only the chosen agent, and the result is announced to screen readers | 10 of 10 tries, 5 of them with reduced motion |
| 14 | Silenced names have a light plate behind them. Names can still overlap after dragging the jammer onto a group | Seen |
| 4 | The metadata block no longer appears in notes | 64 of 64 notes |
| 5 | Unknown addresses show a page with the site header, footer and links, in the right language | 5 of 5 addresses, status 404 |
| 6 | Hidden timeline points and note cards are printed | 0 hidden in print |
| 7, 8 | Each page has its own address, title and description; privacy is in the sitemap | 44 of 44 pages |
| 9 | A sharing image exists in both languages | 2 of 2 images |
| 10, 11 | Notes no longer scroll sideways at 360 pixels; links to his own computer are plain text | 64 of 64 notes |
| 12 | Section titles on project pages went from 12.8 to 24 pixels. The length of the text is unchanged | Measured |
| 15 | The keyboard stays in the image viewer, and focus returns to the picture on closing | Seen, 4 ways to use it |
| 16 | English notes are marked as English on the French site, and a French line says so (done in the design session) | Read in the code; the marking was tested on 64 of 64 notes |
| 19 | The header menu has a name and the language switch is named in the page's language | Measured |
| 23 | Title and content line up on CV, Now, Contact, Journey and Privacy | 5 of 5 pages |
| 24, 38 | The empty Chatbot box is gone; the AI badge has a neutral colour | Seen; the badge was read in the code only |

**Finding 1, partly fixed:** both old CV PDFs and their buttons are gone from the preview and from the live site. New PDFs are still needed, and older versions remain in the public GitHub history.

**Still open:** 3, 4 (page length), 13, 17, 20, 21, 22, 25 to 37.
