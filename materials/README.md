# materials/ — raw course files (not committed)

Everything here except this README is git-ignored: slides, notes, question banks and past papers stay on your
machine. The build never reads `materials/`; the one-off extractors in `tools/` turn files into text under `content/`:

- `tools/qx.py` + `tools/qx_files.py`: `<SUBJ>/QA`, `QB`, `Assignments` → `content/<subj>/quiz/uN.qa|qb|as.txt`
- `tools/mfx.py`: `MFDS/Extras` official MCQ / QB / Q&A sheets → `content/mfds/quiz/uN.mcq|qb|qa.txt`
- `tools/sx.py dsa|dlcd`: quiz/MCQ slides (`DSA/Slides`, `DLCD/Extras/*/*.pptx`) → `content/<subj>/quiz/uN.sl.txt`
- `tools/esax.py`: `<SUBJ>/PYQs/*.pdf` → `content/<subj>/esa.txt` + figure crops in `content/<subj>/img/`

Layout used by those tools (one folder per subject, upper case):

```
materials/
  OS/   Notes/ Slides/ QA/ QB/ Assignments/ PYQs/
  DSA/  Notes/ Slides/ Assignments/ PYQs/  DSA_Unit_{1,2}_MCQs….pdf (already in content/dsa/mcq.txt)
  CN/   Notes/ Slides/ QA/ QB/ Assignments/ (Wireshark labs, not quiz material) PYQs/
  DLCD/ Notes/ Slides/ QA/ QB/ Assignments/ PYQs/
  MFDS/ Notes/ Slides/ QA/ QB/ Assignments/ CWPs/ PYQs/
  CIE/  (not in the site yet)
```

If a new file arrives, add an entry to `tools/qx_files.py` (or re-run `tools/esax.py <subj>`), rebuild, and skim the output.
