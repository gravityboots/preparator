# The Low Cholesterol Preparator 9000™

Exam prep for PES University B.Tech CSE semester 3: OS, DSA, CN, DLCD and MFDS. Each subject has Unit 1–4 pages
(one-line takeaway cards that open into detail and interactive visuals, cheatsheets, code), a quiz built from the
course question banks, and every end-semester paper with a worked solution for each question. DSA adds the Official MCQs (the PESU quizzes, solved);
MFDS adds the class-work problems.

## Build

```sh
bash build.sh                          # → dist/
python3 -m http.server -d dist 8000    # preview at http://localhost:8000
```

The build needs only Python 3 and `beautifulsoup4` (`requirements.txt`; build.sh installs it if missing).
Optional: `gcc` for `python3 pipeline/dsacode.py check content/dsa/code12.txt`, Playwright for `tools/test.py`.

## Deploy (Cloudflare Pages, Git integration)

Workers & Pages → Create → Pages → **Connect to Git** → this repo:

| Setting | Value |
|---|---|
| Production branch | `main` |
| Framework preset | None |
| Build command | `bash build.sh` |
| Build output directory | `dist` |

Every push to `main` deploys; other branches get preview URLs. (A direct-upload project can't be switched to Git, so
this is a new Pages project; move any custom domain over afterwards.)

## Layout

```
content/      everything examinable, edit here
  books.py      book list + subjects (dropdowns, unit names, extras)
  <subj>/       unit sources (u12/u34 .txt or .legacy.html + .py), quiz/ sources, esa.txt + esa_ans.txt (solutions), img/
web/          served as-is: theme, page shell, quiz engine, visual toolkit, widgets, favicon
pipeline/     build: books → unit pages, quiz pages, ESA pages, landing
tools/        test.py (headless check), qx.py / esax.py (one-off PDF → text extractors; read materials/)
materials/    raw course files, git-ignored
dist/         build output, git-ignored
```

Bowl icon by Ameya SK from Noun Project.
