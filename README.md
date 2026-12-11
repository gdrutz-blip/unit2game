# Sana's Movie Night: Unit 2 practice games

Practice games for Grade 8 math, Unit 2: Fractions, Integers, Decimals and Order of Operations (Ontario: B2.1, B2.4, B2.5, B2.6, B2.7).
Students help Sana run the Grade 8 movie night. There is one game for each of the 8 lessons, plus a mid-unit boss and a unit review boss.
This unit has no calculator, so the games have calculator-free reference tools instead.

- Plain HTML, CSS and JavaScript. No frameworks, no build step, no backend.
- No logins and no student data. Stars are saved in `localStorage` on the device only.
  The Content-Security-Policy (`connect-src 'none'`) stops the pages from sending anything anywhere.

## What's here

| Path | What it is |
|---|---|
| `index.html` | Home screen: the movie-night lobby, one tile per game. A tile gets a star once that game is completed. |
| `snack-mix/` | Lesson 1: Snack Mix. Adding and subtracting fractions and mixed numbers. |
| `brownie-pan/` | Lesson 2: Brownie Pan. Multiplying fractions and mixed numbers. |
| `ribbon-cutter/` | Lesson 3: Ribbon Cutter. Dividing fractions and mixed numbers. |
| `fund-tracker/` | Lesson 4: Fund Tracker. Adding integers. |
| `intermission-boss/` | Mid-unit · Boss: Intermission Boss. Mixed review of Lessons 1 to 4, with a “which operation?” question. |
| `rise-and-drop/` | Lesson 5: Rise and Drop. Subtracting integers. |
| `miras-climb/` | Lesson 6: Mira's Climb. Multiplying and dividing integers. |
| `popcorn-stand/` | Lesson 7: Popcorn Stand. Multiplying and dividing decimals. |
| `make-the-target/` | Lesson 8: Make the Target. Order of operations. |
| `premiere-boss/` | Unit review · Boss: Premiere Boss. 10 questions from all 8 lessons, ending with a multi-step fund problem. |
| `teacher/` | Teacher page: how to use the site, games by lesson and expectation, privacy notes. |
| `assets/js/common.js` | Shared code: name list, exact fraction math, answer checking for numbers, fractions (`17/12` or `1 5/12`, lowest terms) and choices, number lines and tables, saved stars, and the round engine (hint after one wrong try, worked solution after two). |
| `assets/js/lessons/l1.js` to `l8.js` | Each lesson's question generators, hints and worked solutions. |
| `assets/js/lessons/boss.js` | The two boss rounds, built from the lesson questions plus “which operation?” and fund questions. |
| `assets/js/play.js` | Starts the round for the game named on the page. |
| `assets/js/tools.js` | Optional reference tools on every game page (closed by default): a 12 × 12 multiplication chart, fraction strips and an integer number line. Set `ENABLED = false` at the top to turn them off for the whole site. |
| `assets/css/style.css` | All styles. |
| `tests/check-questions.js` | Builds thousands of random questions and checks each one (see below). |
| `tests/recompute.js` | A separate answer checker for the test: it reads each question's own numbers and works the answer out again with exact fractions. |

## Put it online with GitHub Pages

1. Merge the pull request into `main`.
2. In the repo, open **Settings → Pages**. Under **Build and deployment**, pick **Deploy from a branch**, then branch `main` and folder `/ (root)`, and press **Save**.
3. After a few minutes the site is at https://gdrutz-blip.github.io/unit2game/.

The empty `.nojekyll` file tells GitHub Pages to serve the files as they are.

## Check the questions

```bash
node tests/check-questions.js        # 400 rounds of every game
node tests/check-questions.js 2000   # more
```

For every question it checks that the stored answer is right (worked out a second way from the question's own numbers), fraction answers are in lowest terms, both `17/12` and `1 5/12` are accepted, an unsimplified or wrong answer is not, no common-mistake message hides the right answer, and nothing shows `NaN` or `undefined`.

## Run it on your computer

Run a tiny local server from this folder (opening the file directly will not follow the game links):

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Adding or changing a question

Each lesson file registers `U2.BANK.lN = make(index, nextName)`, which returns question `index` (0 to 5) of the round.
Most questions are a `new U.Q({ ... })` with a prompt, the answer fields (`num`, `frac` or `choice`), common mistakes with their feedback, a hint and a worked solution. See the comment above `Q` in `common.js`.
Run the test after any change.
