# SmartBuddies 🤖⭐

A learning website where you answer Maths and Science questions, earn points, and get hints from **Mark Robot**.

## How it works

1. **Password page** (`index.html`): type the secret password to get in.
2. **Key stage** (`keystage.html`): pick KS1 or KS2.
3. **Year** (`year.html`): Years 1–2 for KS1, Years 3–6 for KS2.
4. **Subject** (`subject.html`): Maths or Science.
5. **Quiz** (`quiz.html`): multiple choice. One try per question: +10 points for a right answer, -5 for a wrong one (then Mark shows the right answer). Points can go below 0. Questions and answers are shuffled each time. Mark gives hints.
6. **Points** (`points.html`): today's goal (100 points), points by subject, by year, and all time.

The points box in the top corner shows today's points on every page.

Points are saved **in the browser on that device only**. No accounts and no personal data.

## Files

| File | What it does |
|---|---|
| `js/questions.js` | **All the questions.** Add new ones here. |
| `js/common.js` | Shared code: password, points, Mark Robot, settings |
| `css/style.css` | Colours and look |
| `images/` | Pictures for questions |

## Adding a question

Open `js/questions.js`, find the year and subject, and add:

```js
{
  question: "What is 5 + 5?",
  choices: ["8", "9", "10", "11"],
  answer: "10",
  hint: "Count all your fingers!",
},
```

For a picture, put it in `images/` and add `image: "images/your-picture.png",`.

## Trying it on your computer

Double-click `index.html`, or run a local server:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Publishing with GitHub Pages

1. Create an empty repo called `SmartBuddies` on GitHub.
2. Push this folder to it.
3. On GitHub: **Settings → Pages → Deploy from a branch → `main` / root**.
4. The site appears at `https://<your-username>.github.io/SmartBuddies/`.

> Note: the password just keeps casual visitors out. Anyone who looks at the page code can find it, so never put anything private on the site.
