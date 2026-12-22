# Design System: Speak Bollese (Deep Void Megastructure Showcase)

## 0. Dials
VARIANCE 6 | MOTION 4 | DENSITY 4

## 1. Atmosphere
Rustic heavy machinery at the bottom of a megastructure. Flat grey fog, olive-brown
concrete, near-black iron, one weak lamp. Heavy things move slowly. Nothing glows except eyes.

## 1b. Signature element
**Every lesson is a vault hatch, and finishing it swings the hatch open with a Bolle looking out.**
Taken from the round red-brown hatches in the game. Interaction + materiality.
Sustained in: the shaft (lesson map), the hatch wheel that turns with lesson progress,
the lesson-complete screen, the sealed hatch at the bottom for future words.

## 2. Palette (sampled from game screenshots)
- Fog #464646: hero background only
- Concrete #2b2720: page wall (textured)
- Iron #191715: plates, panels
- Seam #4a4336: edges and dividers
- Tan #a8977a: secondary text (chitin, lit concrete)
- Bone #e6dcc5: primary text, primary button (the game's arrow and hands icon)
- Rust #a5583a: the single accent. Wrong answers, words that are rusting, focus-critical marks
Right and wrong are always said in words as well as tone. No green, no bright red, no pure black.

## 3. Typography
- Bollese words, headings: Bebas Neue (condensed caps, matches the in-game Bolle poster)
- Everything else: Barlow (drawn from industrial signage and plates)
- Never Inter, never serif

## 4. Components
- Buttons: bone plate or iron plate, square corners, 2px press on :active. No glow.
- Panels: iron plate with corner bolts. Used for the question and the lexicon, not for every block.
- Inputs: label above, message below, on-screen keys for - + ^ < > @ %
- Empty and error states say what to do next

## 5. Layout
Split hero, staggered hatches down a shaft, 1180px max width, single column under 768px,
min-height 100dvh, tap targets 44px or more.

## 6. Motion
CSS transform/opacity only. Hatch door swings on its hinge. Eyes blink.
One centipede (canvas) every so often, behind the content, off by default under reduced motion,
and the footer switch turns it on or off for anyone.

## 7. Banned
Emojis, neon, glows, gradient text, bouncing chevrons, confetti, identical card rows,
marketing verbs, invented grammar presented as established.
Game screenshots never go in this repo: they contain player names and chat.
