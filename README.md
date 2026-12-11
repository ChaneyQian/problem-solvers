# Problem Solvers

**Play online: <https://chaneyqian.github.io/problem-solvers/>**

Interactive models of mathematics competition problems. Each one lets a student play with the problem
first, form a guess, and then work through the question part by part.

| Solver | Problem | Modes |
|---|---|---|
| [`euclid-2025-q10/`](euclid-2025-q10/) — **Flip Three** | Euclid 2025, Question 10 (coins in a triangle, flip three touching coins) | *Simple game* · *Question mode* with parts (a), (b), (c) |

## Flip Three (Euclid 2025 Q10)

- **Simple game.** Choose 2 to 12 rows and try to turn every coin to tails. Undo, start again, a hint, and
  "watch a solution". Thinking tools: shade the turns used, name the turns `T(r, c)`, show the 1-2-3 labels.
- **Question mode.** The three parts of the contest question.
  - (a) 3 rows: find a sequence of exactly 4 turns. The sequence is written out in the `T(r, c)` names.
  - (b) 4 rows: experiment, give a verdict, then walk through the argument in five steps on the board
    (corner coins force three turns; the six turns round the centre are "all or none").
  - (c) all `n`: experiment with 1 to 12 rows, fill in a table, give the answer by remainders mod 3, then
    see both halves of the proof: the cutting into 3-coin and 6-coin blocks (played block by block), and the
    1-2-3 labelling with its parity count.
- The hint and "watch a solution" solve the position exactly (linear algebra over GF(2)); the page never guesses.
- **Look and feel.** Coins flip with a short animation, throw sparks, and ring (a higher note for heads, a lower one
  for tails); a win sets off confetti and a chime. Connector lines draw themselves when the board appears and light up
  under the pointer. The sounds are synthesised in the browser (Web Audio), so there are no audio files. The two round
  buttons at the top of the board turn sound and particles off; the choice is remembered. "Reduce motion" in the
  system settings switches the animations and particles off.

## Layout

```
index.html                      landing page: a card for every solver (the SOLVERS list in the file)
euclid-2025-q10/index.html      one solver = one self-contained HTML file
tools/test-euclid-2025-q10.mjs  checks that solver's game logic under Node
tools/embed-fonts.py            writes the Computer Modern fonts into every page
```

Every solver is a single HTML file that loads nothing from the network, so it can be opened straight from
disk, sent as a file, or projected in a classroom with no internet.

The pages are set in **Computer Modern**, the LaTeX typeface. The fonts (Computer Modern Unicode: serif,
italic, bold, sans and typewriter, cut down to Latin characters) are embedded in each page as base64 WOFF2
between `/*FONTS-START*/` and `/*FONTS-END*/`. Do not edit that block by hand; run `python tools/embed-fonts.py`
(needs a TeX Live with `cm-unicode`, and `pip install fonttools brotli`).

## Run

Online: <https://chaneyqian.github.io/problem-solvers/> (Flip Three:
<https://chaneyqian.github.io/problem-solvers/euclid-2025-q10/>). Offline: open `index.html`, or any solver's
`index.html`, in a browser.

The site is served by GitHub Pages from the `gh-pages` branch, which is kept identical to `main`. Publish with

```bash
git push origin main main:gh-pages
```

(To drop the second branch, set Settings → Pages → Source to `main` / root on GitHub, then delete `gh-pages`.)

```bash
node tools/test-euclid-2025-q10.mjs
```

## Adding a solver

1. Make a folder named `<contest>-<year>-q<number>/` with its own `index.html`. Keep it self-contained.
2. Put the pure logic between `/*LOGIC-START*/` and `/*LOGIC-END*/` so a test in `tools/` can load it.
   Start the `<style>` with `/*FONTS-START*//*FONTS-END*/` and run `python tools/embed-fonts.py`.
3. Add one entry to the `SOLVERS` list in the root `index.html`, and one row to the table above.

## Credits

Unofficial study aids. Each problem belongs to the contest that set it (Euclid: the CEMC, University of
Waterloo). The wording of the questions and all explanations on these pages are our own.

Fonts: Computer Modern Unicode by Andrey V. Panov, SIL Open Font License 1.1.
