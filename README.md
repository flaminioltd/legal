# legal

Public legal pages for the triphandy and tripkal (טריפקל) apps, served with GitHub Pages.

| Page | URL |
| --- | --- |
| tripkal privacy policy (Hebrew) | https://flaminioltd.github.io/legal/tripkal/privacy/ |
| tripkal terms of use (Hebrew) | https://flaminioltd.github.io/legal/tripkal/terms/ |
| triphandy privacy policy (English) | https://flaminioltd.github.io/legal/triphandy/privacy/ |

## Updating

The source documents live in the triphandy repo (`docs/privacy-policy.md`, `docs/he/*.md`). Do not edit the HTML here by hand.

1. Edit the Markdown in triphandy.
2. Here, run `node scripts/build.js <path-to-triphandy>` and commit the regenerated pages.

## GitHub Pages setup

Settings → Pages → Build and deployment → Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)**.
