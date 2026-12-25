# Mute, three colours: the log

**Feedback on 14:** liked. Play on three colours; better hover animation; the jammer is a good idea but needs a reason to be there; bring back the movement of the network on the live site and merge the two.

**Three colours.** Night #250536, mauve #c296b4, bone #efe3ea. Lines, quiet text and the text at the back are one of the three laid over another. In light, night and bone change places.

**Why the jammer is here.** Ecosystem cuts off an agent that fails five times in a row, so it can't harm the others: a circuit breaker. That is what Mute does to a signal. The map plays it: an agent fails, its errors reach its neighbours and shake them, the jammer comes, the agent is silenced, the healthy ones make room and keep working, then it answers again. A link leads to the note on the real one.

**The network.** Same rules as `src/components/systems/system-canvas.tsx`: free drift at the same speed, links that appear by distance, dots that answer the pointer. The 23 dots are now the 23 agents, and each gives its name when the pointer comes near.

**The visitor's turn.** Drag the jammer, or click anywhere. Then everything in range is silenced, and after nine seconds the story goes on. Pause stops all movement. People who ask for less motion get a still map.

**Hover.** The project's colour crosses its row with a stepped front, the name steps aside, the arrow arrives and the other projects step back. Buttons use the same sweep.

**Flaws found and fixed.** The zone silenced eight agents while the text said the others kept working. The arrow looked like a syringe. The antennas touched the agent's name.

**Known limits.** Mockup only, checked in Chrome only. Links lead to the live site, still in its old colours. The Chatbot is dated 2023, `src/data/projects.ts` says 2025.
