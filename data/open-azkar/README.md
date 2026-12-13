# open-azkar source data

Source repository: https://github.com/ModatherAli/open-azkar

Imported snapshot commit: `e88933583a2348c4d60e766de682a1d30193f785`

License: CC0 1.0 Universal / Public Domain. The upstream license permits copying, modification, distribution, and commercial use without permission.

Files currently used by the importer:

- `2_quraan_ad3yah.json` — Quranic duas with surah/ayah information.
- `3_sunnah_ad3yah.json` — Sunnah duas. Upstream entries do not provide detailed hadith references; `lib/import/editorial-curation.ts` supplies the reviewed references, grades, publication decisions, and notes.
- `4_ruqiya.json` — Ruqyah texts. Quranic entries are retained where valid; fabricated/unestablished formulas and duplicates are kept only as unpublished audit records through the same curation layer.

The daily athkar file (`1_athkar.json`) and Allah names file (`6_allah_names.json`) are intentionally not imported into the duas library at this stage because they are not exclusively dua entries and need a separate content model/review pass.

Editorial policy note: the raw files are treated as source input only. Public content is controlled by the repository-managed curation layer, not by direct manual database edits.
