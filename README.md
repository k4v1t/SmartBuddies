# SmartBuddies 🤖⭐

> **Just for fun:** SmartBuddies is a family project built for fun. It is not official educational software, it hasn't been checked by teachers or experts, and some questions or answers may contain mistakes.

A learning website where you answer Maths and Science questions, earn points, and get hints from your own robot buddy (**Mark Robot** unless you build your own).

## How it works

1. **Password page** (`index.html`): type the secret password to get in.
2. **Key stage** (`keystage.html`): pick KS1 or KS2.
3. **Year** (`year.html`): Years 1–2 for KS1, Years 3–6 for KS2.
4. **Subject** (`subject.html`): Maths or Science.
5. **Level** (`level.html`): Easy, Medium or Hard.
6. **Quiz** (`quiz.html`): 10 random questions for that year, subject and level, multiple choice. One try per question: +8 (Easy), +10 (Medium) or +12 (Hard) for a right answer, -5 for a wrong one (then the robot shows the right answer). Points can go below 0. Questions and answers are shuffled each time. Your robot gives hints.
7. **Robot workshop** (`robot.html`): build your own robot: name, colour, eyes, eye glow and something on its head. Opens after the password on your first visit; the 🤖 My robot button changes it any time. Some parts are locked at first and unlock with points or goal days (days you reach 100 points); the list is `UNLOCKS` near the top of `js/common.js`.
8. **Points** (`points.html`): today's goal (100 points), points by subject, level, year, and all time, plus robot rewards: what unlocks next and a trophy shelf.

The points box in the top corner shows today's points on every page.

Points are saved **in the browser on that device only**. No accounts and no personal data.

## Files

| File | What it does |
|---|---|
| `questions/questions.csv` | **All the questions.** Edit this in Excel, Numbers or Google Sheets. |
| `tools/build_questions.py` | Checks the questions and builds `js/questions.js` |
| `js/questions.js` | Made automatically: don't edit by hand |
| `js/common.js` | Shared code: password, points, levels, the robot builder, settings |
| `css/style.css` | Colours and look |
| `images/` | Pictures for questions |
| `fonts/` | The Fredoka font, served from the site itself (SIL Open Font License) |
| `privacy.html` | "What we store" page, linked from every page's footer |

## Adding or changing questions

1. Open `questions/questions.csv` and add a row:

   | id | year | subject | level | topic | question | answer | wrong_1 | wrong_2 | wrong_3 | hint | image |
   |---|---|---|---|---|---|---|---|---|---|---|---|
   | y2-maths-easy-11 | 2 | maths | easy | Adding | What is 5 + 5? | 10 | 9 | 11 | 55 | Count all your fingers! | |

   - `subject` is `maths` or `science`; `level` is `easy`, `medium` or `hard`.
   - `id` must be different for every question.
   - For a picture, put it in `images/` and write `images/your-picture.png` in the `image` column.
   - Save it as **CSV** (not .xlsx or .numbers).

2. Run the checker:

   ```bash
   python3 tools/build_questions.py
   ```

   It tells you exactly which row to fix if something is wrong. When it says ✅, the website is updated.

The questions follow the National Curriculum for England (KS1 and KS2), with 10 questions for every year, subject and level to start with.

## Trying it on your computer

Double-click `index.html`, or run a local server:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Privacy

SmartBuddies collects nothing: no accounts, cookies, analytics or adverts, and nothing is loaded from other companies (even the font is served from this site). Points, robots and unlocks are saved only in each visitor's own browser. The `privacy.html` page explains this and has a button to delete everything saved on the device. Keep it that way: don't add analytics, ads, sign-ups, comment boxes or uploads without thinking about privacy first.

## Making sure everyone sees changes

Browsers keep old copies of `css/style.css` and the `js/` files. After changing those, bump the version tag in every `.html` file (for example `?v=2` → `?v=3`) so everyone gets the new files:

```bash
sed -i '' 's/?v=2"/?v=3"/g' *.html
```

## Publishing with GitHub Pages

1. Create an empty repo called `SmartBuddies` on GitHub.
2. Push this folder to it.
3. On GitHub: **Settings → Pages → Deploy from a branch → `main` / root**.
4. The site appears at `https://<your-username>.github.io/SmartBuddies/`.

> Note: the password just keeps casual visitors out. Anyone who looks at the page code can find it, so never put anything private on the site.
