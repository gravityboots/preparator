# The Low Cholesterol Preparator 9000™ — context for Claude Code

The owner is a B.Tech CSE (sem 3) student at PES University. This repo builds a static exam-prep site for OS, DSA, CN,
DLCD, MFDS and CIE (EIE-1) into `dist/`, which Cloudflare Pages builds from this repo (`bash build.sh`, output `dist`).
Each subject has a dropdown in the floating top bar: Unit 1–4 pages (DSA: each has a step-through Codes & algorithms section) (CIE: Unit 1–5, no ESA), extras (DSA **Official MCQs**, MFDS **Official Questions** (CWPs & FAQs), DLCD **CWPs**),
**Quiz** and **ESA PYQs**. It started as ten single-file books (CIE added later as three DSL books) made in a claude.ai session; those books are still the
build's intermediate step and get cut into per-unit pages.

## Owner's preferences (follow these)
- Simplicity and efficiency first: concise without losing anything examinable.
- Takeaway cards = **one line**; clicking expands to a short explanation plus an interactive/animated visual **only if it helps**.
- Same design language everywhere: IBM Plex Sans body, IBM Plex Mono code, **Golos Text 500** for headings, topic headers
  and the bar (`--head-font`; `--serif` is redefined to it). **Dark by default**: OLED black page, anthracite greys for cards and
  fields (tokens on `html:root[data-theme]` in theme.css). Light mode = the bar's Lucide sun/moon button: only the second token block
  (`[data-theme="light"]`), saved in localStorage `lcp-theme`, applied in `<head>` by pages.py. Put every colour in a token, never in a rule.
  Title joke: hovering the bar's title swaps "Cholesterol" for "Cortisol" (`.sw` in theme.css, width difference from shell.js).
- UI: Docker-site style — dark blurred floating bar (title left, subjects right, dropdowns grow out of the bar); the page
  scrolls under the bar from the very top. Sticky side outline with **no box** (same layer as the content); the main content has no box either, just margins equal
  to the bar's, on a plain page (the owner tried a green background glow and dropped it as distracting). Borderless filled surfaces; hairlines only
  where they carry meaning (tables, inputs, right/wrong state).
- Visuals: small text (12px SVG labels), never overlap or overflow (also at 390px).
- Code is in the owner's naming style: container pointer `p`, `temp`, `cur`, `prev`, `key`, no trailing underscores, course function names kept.
- Show changes visually (headless screenshot) before declaring done; don't leave half-updated widgets (they check every one).
- Never commit `materials/` (course PDFs). Low-priority question banks are transcribed, not solved.
- ESA papers ARE solved (CWP style): numericals fully worked with a boxed answer, theory about one point per mark.

## Layout
```
build.sh                 bash build.sh → dist/ (needs python3 + beautifulsoup4 only)
content/books.py         BOOKS (the two-unit books and how each is built; CIE: cie12, cie34, cie5) + SUBJECTS (dropdowns, unit names,
                         extras; optional esa=False, quiz_note)
                         + EXTRAS (which unit each item of a book's shared "start" sections belongs to)
content/<subj>/u34.txt   DSL books (os, dsa, cn u12+u34, dlcd u12+u34, mfds u12+u34)
content/<subj>/u12.legacy.html + u12.py   OS/DSA 1–2: the owner's original book + patch spec (ones, viz, BOOK=dict(...))
content/cn/u12.txt, u34.txt  CN books in syllabus order; cards on the 2026 ESA mail's topics are `@*` (green outline = likely scenario
                         questions). Start sections (the only Extras) = Understanding sheet (`methods`: one card per method/procedure),
                         Memory sheet (`facts` rows), Formula sheet (KaTeX), Calculators; sheets split per unit by "### Unit N…" headings.
                         Everything on unit pages is in a card (no loose tables/code). u12's calculators live in web/widgets/cn12calc.js
content/cn/num12.txt     CN worked numericals (raw HTML details.q): book `cnnum`, not paged, only %import-ed by the CN quiz
                         (Unit 1 sets from problem sheets/slides/notes = NUM hp; Unit 2 set written here = PRAC, "not official")
content/dsa/code12.txt, code34.txt        DSA "Codes & algorithms" sections (stay on the unit pages)
content/mfds/            la.legacy.html (U1–2 CW via %%OLD:cwN%%), cw12_extra.py, cw_u3.txt, cw_u4.txt (CWP sources),
                         faq_uN.txt (official FAQ sheets, solved here, %%FAQ:mfds/faq_uN.txt:N%% after each unit's CW)
content/dlcd/cw_uN.txt   DLCD CWPs (the four 2026 classwork decks, solved here), pulled in by %%CW:dlcd/cw_uN.txt:N%% in u12/u34.txt;
                         figures content/dlcd/img/cw-*.png (question) and cw-*-s.png (slide solution figures)
content/<subj>/quiz/     quiz sources: uN.txt (hand/migrated, high priority; MFDS/DLCD uN.txt just %import the CWPs/FAQs) + uN.qa/qb/as.txt
                         (tools/qx.py) + uN.sl.txt / uN.nt.txt (questions printed in slides / notes: DSA and DLCD by tools/sx.py,
                         the rest by hand) + uN.slw.txt (MCQs written here from the slides: OS, CN U4, DLCD U4) + DLCD uN.think.txt
                         + MFDS uN.mcq/qb/qa.txt (tools/mfx.py, the official MFDS sheets in materials/MFDS/Extras)
content/cie/             u12.txt, u34.txt, u5.txt (DSL, one section per module M0–M12, "Names, numbers and frameworks" sheet per unit,
                         U4 formula sheet u4-sheet); widgets in web/widgets/cie.js (bmc, vpc, bep, dil, met, pl, fund, rings, nps, plus presets: venn ikigai|cop|dfv, quad pc|scale|disc,
                         chain invention|tuckman|dmodes|ideo|idea2mkt|spiral|effcycle|channels|deck|eap|mind; all three CIE books load it); quiz/: uN.se.txt (self-evaluations,
                         tools/cex.py), u1/u2.qb.txt (professors' bank, minus self-eval repeats), u1/u2.sp.txt (sample paper), uN.slw.txt (written here)
content/dsa/mcq.txt      DSA Official MCQs: the 14 PESU quizzes U1–4 (403, solved here), all high priority, also in the DSA quiz
content/dsa/quiz/practice.txt  archived self-written U3–4 MCQs (PRAC, not hp), quiz only, topics "Practice: …"
content/<subj>/esa.txt   ESA papers (generated by tools/esax.py), figures in content/<subj>/img/ (committed, small PNGs)
content/dsa/esa_mock.txt the 2026 mock paper (descriptive part, typed by hand; shown first; `> note` lines under `===` = paper notes, raw HTML)
content/<subj>/esa_ans.txt  hand-written ESA solutions, keyed by question hash (survives re-running esax)
content/<subj>/esa_tags.txt unit + topic of every ESA question, same keys (tools/esatag.py guessed them, then corrected by hand)
web/                     base.css, vcore.css/js (toolkit V), book.js (filter, open/close, outline highlight), widgets/*.js,
                         theme.css (the whole look, loaded last), shell.js (bar, dropdowns, figure lightbox),
                         quiz.js (quiz engine), favicon/
pipeline/main.py         orchestrates: books → .build/books/ (dsl/patch/mfds/dsacode), then pages.py, quiz.py, esa.py → dist/
pipeline/pages.py        page shell (bar, outline, main panel) + cutting books into unit / CWP pages by their unit bars
pipeline/quiz.py         quiz DSL → JSON embedded in <subj>/quiz.html and dsa/mcq.html
pipeline/esa.py          esa.txt + esa_ans.txt → <subj>/esa.html (section per paper; card = full question, opens to solution)
pipeline/dsl.py patch.py mfds.py dsacode.py favicon.py common.py   book generators (unchanged roles)
tools/test.py            headless check of pages: python3 tools/test.py dist/os/u1.html … ($CHROME or chrome/chromium/brave; playwright, e.g. .build/venv/bin/python)
tools/qx.py + qx_files.py  QA/QB/assignment PDFs → content/<subj>/quiz/uN.<src>.txt (per-file regex settings)
tools/mfx.py             official MFDS MCQ/QB/Q&A sheets → content/mfds/quiz/uN.mcq|qb|qa.txt (.build/venv python: pymupdf)
tools/sx.py              slide quizzes → uN.sl.txt: dsa (key = option coloured on the answer copy), dlcd (2026 pptx decks)
tools/esax.py            ESA PDFs → esa.txt + crops (needs pymupdf + pillow, e.g. in .build/venv)
tools/cex.py             CIE self-evaluation bank (materials/CIE/EIE1-SelfEval-QuestionBank.md) → content/cie/quiz/uN.se.txt (NOTES = key-vs-slide notes)
tools/esatag.py          tags new ESA questions by keyword (appends guesses to esa_tags.txt; --show lists them by topic for review)
tools/esa_todo.py        lists unsolved ESA questions (deduped): python3 tools/esa_todo.py <subj> [start] [count] / --count
materials/               raw course files, git-ignored entirely (its local README lists the folder layout the tools expect); only tools/ read it, never the build
```
dist: `index.html` (landing), `<subj>/u1…u4.html`, `quiz.html`, `esa.html`, `dsa/mcq.html`, `mfds/cwp.html` (Official Questions), `dlcd/cwp.html`, `cie/u5.html` (CIE has no esa.html), `<subj>/img/`, `assets/` (= web/).

## Book DSL (content/*/u*.txt, compiled by pipeline/dsl.py)
Header lines `TITLE: COURSE: H1: INTRO: SPLIT: a | b ;; c | d  FILTER: FOOT: JS: x.js,y.js (from web/widgets/)  CSS:`
- `=== id | Unit heading | blurb` unit bar: `start` = both units, `unitN`/`uN` = unit, `cwN` = CWP page
- `## id | Section title | tag | rail label` section · `### sub` heading
- `@ Title | when-tag | one-line summary | vizname args` card (`@* ` = ESA-focus card, green outline, class `esa`); then `- bullet` lines, `+ formula/html` lines, `+| a | b` table rows inside the card (first row = header; leave the first header cell empty with `+| | A | B`), a ```` ```+ ```` … ```` ``` ```` fenced block inside the card
- `:: topic :: remember` facts rows · `| a | b` table · `> lead` · `! note` · `!! warn` · `$ label | formula ;; line`
- `~ vizname args` wide widget (`~ vizname args | Title | one-liner` = collapsed full-width card with a green border, for the big helpers) · `% raw html` · fenced ```` ```file label ```` code
- Inline: `` `code` `` `**bold**` `^(sup)` `_(sub)` `[[pill]]`. Don't use a bare `|` inside card text (use `∣`).
Unit pages: hero = SUBJECTS unit name + the book's SPLIT blurb (the unit's own bar is dropped, its byline kept). Rail and
page have two groups: **Content** (the unit's sections) and **Extras**. A book's "start" sections (last-minute sheet, formula
sheet, calculators) are written once per book but split per unit at build time (`unit_extras` in pages.py): "h4 Unit N: …"
subheadings split the sheets, EXTRAS in books.py assigns each widget/formula/calculator (the build fails on an unassigned
one; rows/widgets under an "h4 Unit N:" heading need no entry). CN practice numericals and DSA/MFDS cheatsheets also go to Extras.
Cross-page `#id` links are rewritten.
Legacy calculator scripts carry guards (an early return when the calculator's element is missing) so a page without a given calculator doesn't break the rest.

## Quiz DSL (content/<subj>/quiz/*.txt, content/dsa/mcq.txt; pipeline/quiz.py)
`=== N` unit · `## Topic` · `? question {hp easy|medium|hard SRC 5m}` · `+ more text` · 4-space = code/table
(in the answer after a `>` line) · `a) …` / `*b) key` · `= explanation` · `> answer para` · `>> raw html` · `! img/x.png`
· `%import <book> <section-glob> {meta}` pulls worked `details.q` from a built book (CN numericals, OS programs, MFDS CWPs/FAQs;
the card's `data-topic` wins over the section title) · `#! src: Label | file; file | note` = where the following questions come from
(required: every question needs one above it; shown as the topic's source label and in the quiz page's Sources list).
SRC: PREP, MCQ, CW, NUM, FAQ (all hp), SE (CIE self-evaluations: hp + of) · QA, QB, AS, SL (slides), NT (notes) (transcribed, copied unmodified) · SLW (MCQs written
here from the slides, not hp) · PRAC (archived practice, not hp), SP (sample paper). Meta `of` = official: a subject with any gets an "Official only" Priority chip
(CIE: self-evaluations + professors' bank + sample paper; other subjects have none, so no chip). Keys worked out here (bank gave none) say so in the `=` line. Ids = hash of question text (progress survives rebuilds); repeats are kept with an occurrence-numbered id, so counts are exact.
Engine: units + topic dropdowns, high-priority only, difficulty (source label or estimate; user rating overrides), type,
count, practice/exam mode, written questions self-marked, My mistakes; localStorage `prep-quiz-<subj>` shared by quiz and Official MCQs.

## ESA format (content/<subj>/esa.txt + esa_ans.txt; pipeline/esa.py)
`=== id | title | subtitle` paper · `@ 1.a | marks | first line` · `+ para` · 4-space pre · `! img/esa-….png`.
Edit by hand freely, but re-running tools/esax.py overwrites it (and the esa-*.png crops).
Tags (`esa_tags.txt`): `= <unit> | <topic>` lines declare the topics in filter order (book section names; unit 0 = "Other": older-syllabus
or other-course topics, and Verilog for DLCD), then `<qkey> <unit> | <topic>  # start of the question`. The build fails on an undeclared
topic and prints how many questions have no tag. Each card shows "Unit N · topic" (`.ctop`) above its label; the page has unit chips
with topic dropdowns (the quiz's look, `unit_filter()` in esa.py) that `book.js` combines with the text filter (empty papers and their
outline links hide). `book.js` adds a Hide/Show topics button to any page with `.ctop` tags (localStorage `lcp-ctop`).
Cards: the full question is always visible (figures as click-to-enlarge side thumbnails; image-only questions full width
at 0.6× crop size); opening a card shows the solution. `esa.py` prints solved/missing per subject at build time.
Solutions (`esa_ans.txt`): `## <qkey> [<qkey> …]  # note` then `> para`, `- bullet`, 4-space pre, `= boxed answer`,
`>> raw html`. qkey = sha1 of the normalised question text (whitespace/punctuation ignored; image names for image-only
questions), so repeats across papers share one solution (list several keys on one `##` line to alias reworded repeats).
esax.py: page headers/logos are filtered (logo = same image digest repeated in a file); images are ordered by their
vertical centre (tall matrices start above their label); lines just above-right of a label belong to it; a question whose
text has bracket glyphs (⎡⎢⎧…) or inline formula images is cropped whole as `esa-…-<label>-q1.png`. If esax output
changes, re-key solutions by paper index + label (old keys can stay on the `##` line; unknown keys are harmless).

## CWP format (content/mfds/cw_u4.txt, faq_uN.txt, content/dlcd/cw_uN.txt; pipeline/mfds.py typed())
`#T topic` · `#Q label | question` · question extras `q:` paragraph (html), `qm:` monospace line, `i: img/x.png | alt` (thumbnail
beside the question) · solution `p:` para (html), `m:` monospace, `a:` boxed answer, `n:` note, `f: img/x.png | alt` figure, `h:` raw html.
DLCD: one section per topic (`cwN-<slug>`). MFDS (Official Questions page): no topic sections, one `cwN-cwp` and one `cwN-faq` section per
unit (head() in mfds.py). Every card of both carries a "Unit N · topic" `.ctop` tag and its topic as `data-topic` (qhtml() in mfds.py). Books using it have kind `mfds` in books.py. DLCD cards carry class `dcw` (not `cw`:
vcore.css has an old `details.q.cw img` rule). Notes (`n:`) record where the slide key is wrong or differs.

## Code-section DSL (content/dsa/code12.txt, code34.txt; pipeline/dsacode.py)
`=== id | title | tag | rail label` (id `uN-code`, inserted after `uN-sheet`) · `> lead` · `### Group · course files` (a `> note` right under it
is a group note; `[text](#id)` links allowed, cross-page ones are rewritten) · `@ Op title | course file | one-liner | id` (card `#op-<id>`)
→ `1. step` numbered algorithm steps (plain English, the code's variable names) → `! remember` lines → `- bullets` (structure cards) →
```` ```c ```` code where a line ending `//@2` / `//@2,4` / `//@2-4` belongs to those steps (marker stripped on render).
Per group ```` ```hide ```` deps, ```` ```test ```` main (ASan); `~ name | Title | one-liner` = the group's green walkthrough card.
Cards: steps left, code right, ◀ ▶ / arrow keys / click a step or a line lights that step's lines (web/widgets/algo.js).
Algorithm-only topics (the notes give no code: AVL, splay, heapsort, Josephus, skiplist search, Euler test, suffix tries, myfilter/myreduce)
have steps and no code: don't write code for them. Each algorithm lives in one unit only (binary trees: Unit 3; Unit 2's tree group is a pointer note).
Always run `python3 pipeline/dsacode.py check content/dsa/codeXX.txt` after editing (expects 0 failures; it also flags markers naming
missing steps and lists steps with no code line).
Walkthroughs (web/widgets/dsv.js engine, dsw12.js / dsw34.js sims, all three loaded on every DSA unit page by dsacode.inject): each
`DSV.def(name, {procs:[{label, card, in:[[label, default, size]], run(values, T)}]})` re-implements its card's code in JS on the editable
example and records frames with `T.s(step, text)` (`'card:step'` for another card on the page); `T.view` returns panels (DSV.list / arr /
tree / heapTree / graph / mat / trie / kv / note), `T.vars` the variable chips; text markup `{value|name}`. Tabs: Diagram, Algorithm (the
frame log), Code (the card's code with the frame's step lit). Keep a sim's steps in sync when a card's steps are renumbered.

## Maths (MFDS): TeX rendered by KaTeX
- Write `\( … \)` inline and `\[ … \]` display (never `$`: ESA text has dollar amounts). `pages.page()` loads KaTeX 0.16.11 (jsDelivr, SRI) plus
  `web/math.js` only on pages whose HTML contains TeX. math.js renders lazily (closed `<details>` on first open), cuts display formulas at
  top-level `\qquad` and before `\xrightarrow` so the pieces wrap, and re-cuts at `\quad`/`⇒`/later `=` when a piece still overflows (phones); whatever still overflows is scaled down (to 55%) and a
  ≤4px KaTeX spill is clipped, so formula boxes never scroll (redone on resize). Keep `aligned`/`array` blocks narrow: math.js can't cut
  inside an environment, so write wide multi-row work as one `t:`/`$`/`.tx-m` line per row. `tools/test.py` reports `tex` (formulas,
  KaTeX errors, raw TeX, boxes that scroll at 1280 and 390 px).
  quiz.js calls `mathify()` after rendering. `dsl.fmt()` keeps TeX spans out of the inline rules.
- Display lines: `t:` (CWP/FAQ typed format, `qt:` in the question), `$ ` (esa_ans.txt and quiz DSL). Each line is one formula; a line
  continues the previous one only while a `\begin{…}` is open or it ends with `\\`. Never a bare `|` in DSL lines (`\mid`, `\lvert`, `\lVert`);
  in raw-HTML lines (`p:`, `>>`) write `\lt`/`\gt`. `#Q` lines are HTML-escaped (write `<` there, not `&lt;`).
- `cw_u3.txt` is now in the typed format (`b: text` puts a badge on a question; badge text is part of the quiz id), no longer frozen PDF text.
- Quiz ids hash the question text: `content/<subj>/quiz/pins.json` maps new ids to old ones (`tools/pin.py snapshot|apply <subj>`;
  apply realigns by text when a file's question count changed, and appends changed ESA keys to their `##` lines).
- The MFDS quiz banks, esa.txt and the class work were retyped by hand (garbled extractions rebuilt from the PDFs): re-running
  tools/mfx.py, qx.py or esax.py would undo that.

## Visual toolkit V (web/vcore.js)
Widgets are lazy: `<div class="viz" data-v="name" data-a="args">` → `V.r[name](el, arg)`. Use `V.svg(el,w,h)` (never raw
`V.S('svg')`), `V.box`, `V.edge`, `V.tree`, `V.step`, `V.calc`. Text `.t` 12px / `.t.s` 10.5px; boxes `.b` stroke 1, rx 4.
DLCD's two big helpers live in dlcd.js: `sc` (single-cycle processor, slides' Fig. 7.12 without j: clickable Control Unit / ALU,
wire hover values, step phases) and `mfsm` (multicycle processor: Fig. 7.27 datapath + control above the Fig. 7.39 FSM, optional S9–S11, one stepper drives both); both use `.scp` CSS in theme.css
and `bigview()` (the "Larger view" full-window overlay that moves the widget node and back).
DLCD Units 1–2 gate-level diagrams (dlcd.js `Lckt`: a netlist of gates/muxes/boxes with hand-placed wires, evaluated until stable, so latches work;
click an input box to flip it; 1-wires green, Z dashed, X red; class `lgd` + `.scp` look): mux/dec, enc, tri, latch (all 8 types), reg4, fa, eqc, adder
(ripple chain), shift (barrel), mult (AND array), alu. `aluSvg()` is the one ALU drawing, shared with the `sc` widget's ALU tab.

## Gotchas (don't reintroduce)
- Asset file names must not look like trackers: tracker blocklists (EasyPrivacy, used by Brave Shields and uBlock) block e.g. `/stat.js?`
  (and asset URLs carry `?v=<hash>`), which silently killed the MFDS stats widgets — hence `widgets/prob.js`. Avoid names like stat,
  stats, track, analytics, pixel, counter, ads.
- `site` is a stdlib module: the page module is `pipeline/pages.py` (imported as `site` in main.py).
- Book ids (os12 … mfds34) are file names in .build/books and the `data-book` of their pages.
- Legacy books (content/<subj>/u12.legacy.html) hold only content + calculator scripts: their old in-book quiz (data, engine, markup,
  rail links) and the CSS copied from base.css were removed; pages.py passes their inline scripts through unchanged (book.js does
  filtering). The DSA book keeps an empty `<style>` for dsacode.py.
- dsl.py always emits a `<style>` because dsacode.py appends its CSS to the first `<style>`.
- The window scrolls (no inner scroll container); the bar is fixed and content passes under it. book.js highlights the
  outline from the viewport. bg.js is gone.
- ESA card CSS needs `details.q.tx.esa>summary` (vcore's `details.q.tx>summary{display:block}` otherwise wins).
- MFDS Q&A Units 1–2 answers are references to the PDF (matrices don't survive extraction); Unit 3 answers are transcribed.

## Known caveats / open items
- DLCD units follow the 2026 slide folders: U1 Boolean/K-maps/comb blocks (incl. encoders)/latches+FFs (incl. conversions)/sync logic;
  U2 FSMs, arithmetic, number systems; U3 counters+shift registers, memory+logic arrays, MIPS architecture, parallelism; U4 single-cycle,
  multicycle, pipelined. Sequential timing (setup/hold/skew/metastability) isn't in any 2026 deck; it stays on Unit 2 beside FSMs.
  DLCD u1.qa/u1.qb.txt were re-filed by hand (FSM + timing questions under `=== 2`, cookie parallelism under `=== 3`) — re-running
  tools/qx.py on them undoes that.
- DLCD books written mostly from Harris & Harris; CN 1–2 one-liners written from card titles.
- DSA Official MCQs: answers are worked out here (the PESU pages show none); where the unofficial compiled
  U1–2 PDF key disagreed the explanation has a disclaimer. Source pastes: materials/DSA/U1–U4 MCQs.txt.
- MFDS Unit 2 CW 5.3 uses 5.2's matrix (the official PDF has no matrix either).
- Generated quiz/ESA text is regex-extracted: expect some wrapped-line and table glitches; fix in the .txt files.
  Hand fixes inside generated files are lost on re-extraction: OS u3.qb.txt (194 keys worked here), DLCD u2.qb.txt (30 keys read from the PDF's
  bare "Answer: B" lines), CN u3.qb.txt (1 key). Fix tables that survive re-runs: KEYS/DLKEYS in sx.py, KEYFIX in mfx.py.
- MFDS Extras: the Chi-square and Python hands-on sheets (lab work) are not in the quiz; FAQ notes record sheet typos (U1 FAQ 6 has no matrix,
  U1 FAQ 17 is R⁴→R³, U2 FAQ 33's "symmetric" matrix is not symmetric, U2 FAQ 11's first vector differs from the official key).
  (Spaced-out bold words used to be mistaken for table rows; `prose()` in esax.py keeps such sentences as text.)
- A few ESA solutions state an assumption where the paper is ambiguous (DLCD 16-bit instruction format, missing
  starting points in some gradient-descent questions).
- ESA unit/topic tags were assigned here (papers don't map question numbers to units); multi-part questions get the topic of their main part.
- CIE: written from the 2026 module PDFs (the Unit 1–2 class decks are the same slides). The portal's M9 and M10 self-evaluations
  serve the same 15 questions: cex.py keeps them once (165 distinct). Self-eval keys that differ from the slides (M1.7 DPIIT, M1.8 Seelig
  order, M4.9 DISC wording) keep PESU's key with a note. The 2025 professors' bank uses older terms (hustler/hacker, DISC "Stabilize,
  Cautious"); 71 of its 84 questions repeat self-eval ones and are dropped. Sample-paper A–R Q16 has no fitting option (both false): no key.
  Written MCQs had their keys swapped to balanced positions (A–R and numeric-option questions untouched).
