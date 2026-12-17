<p align="center">
  <img src="README/logo.png" alt="Open RAADS-R" width="160"/>
</p>

<h1 align="center">Open RAADS-R</h1>

<p align="center">
  Adult autism screening questionnaire in the browser.<br>
  All 80 RAADS-R statements, four clinical subscales and instant scoring.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPLv3-blue.svg" alt="License: GPL v3"/></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript"><img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&amp;logoColor=white" alt="JavaScript"/></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/HTML"><img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&amp;logoColor=white" alt="HTML5"/></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/CSS"><img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&amp;logoColor=white" alt="CSS3"/></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.ru.md">Русский</a>
</p>

**Live demo:** <https://ikhlasulov.github.io/open-raadsr-web/>

## Overview

**Open RAADS-R** is a free, client-side web application that administers the
80 statements of the **Ritvo Autism Asperger Diagnostic Scale-Revised
(RAADS-R)** one question at a time. It runs entirely in the browser: answers
are never transmitted or stored, and the app works offline after the first
visit.

The English text follows the original questionnaire (Appendix 1 of Ritvo et
al., 2011). Scoring follows the published key: four clinical domains and a
total score from 0 to 240, with a cutoff of 65. The interface is available in
English and Russian.

<p align="center">
  <img src="README/start.png" alt="Open RAADS-R start screen" width="900"/>
</p>

## Features

- **Complete RAADS-R**: all 80 statements, the original four response options,
  and the 17 reverse-scored items.
- **Clinical scoring**: total score, four subscale scores (Social Relatedness,
  Circumscribed Interests, Language, Sensory-Motor), subscale thresholds, and
  the total cutoff.
- **Result groups**: a readable five-group scale (No ASD, Asperger's syndrome,
  Level 1/2/3) derived from the total score, with the note that the exact
  assessment is made by a clinician in person.
- **Multilingual interface**: English (original) and Russian (based on the
  psytests.org translation, 2023).
- **Keyboard and mouse**: Windows-style Tab/Enter navigation, Up/Down within
  the answer list, Left/Right between statements.
- **Stable layout**: heights of the intro, question, answer and result blocks
  are reserved across questions and languages, so switching pages or languages
  does not shift controls.
- **Privacy focused**: executes entirely in the browser; no data leaves the
  device.
- **Offline ready**: service worker precaches the whole app shell.
- **Responsive dark UI**: optimized for desktop and mobile viewports.
- **Small first load**: ~32 KB gzip for the app shell and Latin font.

<p align="center">
  <img src="README/test.png" alt="Question screen" width="900"/>
</p>

## Documentation

The clinical basis, scoring key, item assignment, and validation data are
taken from the published RAADS-R literature:

- [Ritvo et al. (2011): international validation study](README/RAADS-R_Ritvo_2011_validation_study.pdf)
  — *J Autism Dev Disord* 41:1076–1089,
  doi:[10.1007/s10803-010-1133-5](https://doi.org/10.1007/s10803-010-1133-5),
  [PMC3134766](https://pmc.ncbi.nlm.nih.gov/articles/PMC3134766/).
- [Andersen et al. (2011): Swedish validation study](README/RAADS-R_Swedish_version_Andersen_2011.pdf)
  — *J Autism Dev Disord* 41:1635–1645,
  doi:[10.1007/s10803-011-1191-3](https://doi.org/10.1007/s10803-011-1191-3).

### Validation data

| Study | Sample | Cutoff | Sensitivity | Specificity |
| --- | --- | --- | --- | --- |
| Ritvo et al. (2011) | 201 ASD vs 578 comparisons | 65 | 97% | 100% |
| Andersen et al. (2011), Swedish | 75 ASD vs 197 comparisons | 72 | 90.7% | 92.9% |

Ritvo et al. (2011): accuracy 98.5%, test–retest reliability *r* = .987
(*n* = 30), Cronbach's alpha for the four clinical subscales .79–.92. Mean
total score 133.83 (SD 37.74) in the ASD group and 25.95 (SD 16.04) in the
comparison group.

<p align="center">
  <img src="README/result.png" alt="Result screen" width="900"/>
</p>

### Scoring

Response options are scored 3 / 2 / 1 / 0 for symptom items and reversed to
0 / 1 / 2 / 3 for asterisked items:

1. True now and when I was young → 3 (0)
2. True now only → 2 (1)
3. True only when I was younger than 16 → 1 (2)
4. Never true → 0 (3)

Asterisked items (17): 1, 6, 11, 18, 23, 26, 33, 37, 43, 47, 48, 53, 58, 62,
68, 72, 77.

Subscales:

| Subscale | Items | Max | Threshold |
| --- | --- | --- | --- |
| Social Relatedness | 1, 3, 5, 6, 8, 11, 12, 14, 17, 18, 20, 21, 22, 23, 25, 26, 28, 31, 37, 38, 39, 43, 44, 45, 47, 48, 53, 54, 55, 60, 61, 64, 68, 69, 72, 76, 77, 79, 80 | 117 | 31 |
| Circumscribed Interests | 9, 13, 24, 30, 32, 40, 41, 50, 52, 56, 63, 70, 75, 78 | 42 | 15 |
| Language | 2, 7, 15, 27, 35, 58, 66 | 21 | 4 |
| Sensory-Motor | 4, 10, 16, 19, 29, 33, 34, 36, 42, 46, 49, 51, 57, 59, 62, 65, 67, 71, 73, 74 | 60 | 16 |

Total score: 0–240; cutoff 65.

**Note on the source discrepancy:** Appendix 2 of Ritvo et al. (2011)
mentions "16 normative" items, while the Appendix 1 form and the published
scoring key mark 17 items with an asterisk. This implementation follows the
form and the scoring key (17 reverse-scored items).

### Result groups in the UI

RAADS-R provides a total score and a cutoff (65), not a validated staging
system. For readability the result screen maps the total score to five display
groups:

| Total score | Display group |
| --- | --- |
| 0–64 | No ASD |
| 65–100 | Asperger's syndrome |
| 101–140 | Level 1 |
| 141–180 | Level 2 |
| 181–240 | Level 3 |

The screen states that the exact assessment and support level are determined
by a clinician in person.

### Translations

- **English** — original wording from Appendix 1 of Ritvo et al. (2011).
- **Russian** — based on the Russian translation at
  [psytests.org](https://psytests.org/diag/raadsr-run.html) (2023), lightly
  edited. It has not been clinically validated in a Russian-speaking sample.

Questionnaire © Riva Ariella Ritvo & Edward Ritvo, 2007.

## Performance

- **Fonts are subset** into `ubuntu-latin.woff2` and `ubuntu-cyrillic.woff2`
  (~11 KB and ~7 KB) with `unicode-range`, so the browser downloads only the
  alphabet it renders. The original `fonts/ubuntu.ttf` is kept only as the
  build source.
- **One request for the app shell.** `style.css` and the JavaScript bundle
  (`translations.js`, `questions.js`, `script.js`) are inlined into
  `index.html`.
- **Offline / instant repeat visits.** `sw.js` precaches the shell and fonts.
  The cache version is a content hash, so any change invalidates it
  automatically.

### Build

`index.html`, `sw.js` and the WOFF2 files are generated. Edit the sources
(`style.css`, `script.js`, `translations.js`, `questions.js`, `index.html`)
and rebuild:

```bash
python3 -m venv .venv
.venv/bin/pip install -r tools/requirements.txt
.venv/bin/python tools/build.py
```

The script subsets the font, verifies that no character used by the UI is
missing, inlines the assets, and bumps the service worker cache version. The
generated blocks in `index.html` are delimited by `<!-- build:css -->` and
`<!-- build:js -->` markers; edit `style.css` and the JavaScript sources, never
the inlined copies.

Use `--check` in CI to make sure generated files are up to date:

```bash
.venv/bin/python tools/build.py --check
```

If `fonttools` is not installed, the build keeps the existing WOFF2 files and
only regenerates the HTML and the service worker.

## License

Copyright (C) 2026 Ikhlasulov.

This project is licensed under the **GNU General Public License v3.0 or
later**. See the [LICENSE](LICENSE) file for details.

## Author

**Ikhlasulov** — [github.com/ikhlasulov](https://github.com/ikhlasulov)

Contributions, bug reports and translations are welcome.
