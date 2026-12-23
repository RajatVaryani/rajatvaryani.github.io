# Rajat Varyani

Minimal, writing-first personal site. Eleventy, deployed to GitHub Pages via Actions.

## Development

```bash
npm ci
npm run serve   # dev server with live reload; drafts visible
npm run build   # production build to _site/; drafts excluded
```

## Writing a post

Add `posts/<slug>.md`. It publishes at `/posts/<slug>/`.

```markdown
---
title: The post title
summary: The argument in one line. Shown on the homepage and in link previews.
date: 2026-03-08
draft: true   # remove to publish
---
```

## Editing

- Intro: `index.njk`
- Work rows and highlights: `_data/work.json`; education: `_data/education.json`
- Site URL, email, LinkedIn, resume: `_data/site.js`
- Styles: `style.css`
- Link-preview images: generated per post into `/og/<slug>.png` at build time by `_lib/og.js`

## Deploy

Push to `main`. Requires repo Settings → Pages → Source set to **GitHub Actions**.
