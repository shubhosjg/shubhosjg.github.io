# Shubhojit Ghosh – CV & website: "update everywhere" rule

When Shubhojit gives any new or corrected CV information (role, achievement, number, date,
skill, education, contact, photo…), apply it to ALL of these in the same turn:

| Output | Source to edit | How it's produced |
|---|---|---|
| Website `index.html` (https://shubhosjg.github.io) | `index.html` (edit directly; photo is base64 inside) | committed as-is |
| CV PDF (public) `Shubhojit_Ghosh_CV.pdf` | `source/cv.html` | `source/build.sh` |
| CV Word (public) `Shubhojit_Ghosh_CV.docx` | `source/build_docx.js` | `source/build.sh` |
| CV PDF + Word **with references** | same sources + `source/references.local.json` | `source/build.sh` → `source/out/` (never committed) |

Company logos live in `assets/` (`logo-sslcommerz.svg/.png`, `logo-bdapps.png`) and are shared by the website,
`source/cv.html` and `source/build_docx.js`. Company links: https://www.sslcommerz.com and https://bdapps.com/appstore-v4-consumer/.

The same text lives in three places (`index.html`, `source/cv.html`, `source/build_docx.js`).
Every change must be made in all three, with the same wording.

## Steps

1. Edit `index.html`, `source/cv.html` and `source/build_docx.js` with the same change.
2. Run `source/build.sh`. It must report **1 page** for every PDF. Also convert each .docx to
   PDF (LibreOffice) and confirm 1 page. If anything spills, trim words (not font size) and
   tell Shubhojit what was shortened.
3. Check: `grep -c "<new phrase>" index.html source/cv.html source/build_docx.js` → each ≥ 1.
4. Commit and push to `main` (GitHub Pages republishes in 1–2 minutes), then confirm the live
   site shows the change.
5. Send Shubhojit the four files: public PDF + DOCX, and with-references PDF + DOCX.

## Rules

- This repository is **public**. Never commit referees' phone numbers or emails:
  they live only in `source/references.local.json` (gitignored). If that file is missing,
  recreate it from the "SJG" Claude project doc `claude/cv-update-workflow.md`.
- Never put a full street address on the website or public CV ("Aftabnagar, Dhaka 1212" only).
- Don't invent facts or numbers. Ask if something is unclear (e.g. month of a promotion).
- Keep the style: Poppins, navy `#192444`, accent `#2E6BE6`, A4, one page.
- Fonts expected at `/usr/share/fonts/truetype/google-fonts/Poppins-*.ttf`.
