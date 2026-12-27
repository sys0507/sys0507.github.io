# sys0507.github.io

Personal site of Miao Li, Ph.D. — research-developer portfolio, publications, CV, and a notebook for articles and short videos.

Plain Jekyll, built by GitHub Pages itself. No Node, no GitHub Actions, no theme gem. Everything you edit day to day is Markdown or YAML.

---

## Publish it (once)

1. Create a **public** repository named exactly `sys0507.github.io`.
2. Upload the contents of this folder to the repository root (drag-and-drop in the GitHub web UI works) and commit to `main`.
3. Go to **Settings → Pages**, set *Source* to **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. After a minute the site is live at `https://sys0507.github.io`.
5. Optional but recommended: add the site to [Google Search Console](https://search.google.com/search-console), paste the verification token into `google_site_verification` in `_config.yml`, and submit `https://sys0507.github.io/sitemap.xml`.

Custom domain later? Add it under Settings → Pages and change `url` in `_config.yml`.

---

## Everyday edits

| I want to… | Edit |
|---|---|
| Post an article | add `_posts/YYYY-MM-DD-short-title.md` with `format: article` |
| Post a video | add `_posts/YYYY-MM-DD-short-title.md` with `format: video` and `video.youtube` |
| Post a quick note | add `_posts/YYYY-MM-DD-short-title.md` with `format: note` |
| Pin a post to the top of the Notebook page | add `pinned: true` to its front matter |
| Post a paper reading (explainer of a paper) | use `format: video` (or `article`) and add `filters: [paper, note]` so it also shows under Papers and Notes |
| Add a paper | add a block at the top of `_data/publications.yml` and a graphic in `assets/img/pubs/` |
| Give a project a different list card image | add `thumb:` and `thumb_alt:` to the project (see [Cover images](#cover-images)); the case-study page keeps using `cover:` |
| Add a project | add `_projects/my-project.md` and a cover in `assets/img/projects/` (see [Cover images](#cover-images)) |
| Add a learning topic | add `_learning/my-topic.md` and its images in `assets/img/learning/` (see [A new learning topic](#a-new-learning-topic)) |
| Change jobs, education, skills | `_data/experience.yml`, `_data/education.yml`, `_data/skills.yml` |
| Change links, email, bio note | `_config.yml` |
| Change Fig. 0 on the home page | `_data/fig0.yml` |

Counts on the home page (papers, first-author papers, projects, posts) update themselves.

### A new post

```markdown
---
title: "What a UMAP can and can't tell you"
description: "One or two sentences. Shown in lists and in search results."
format: article          # article | video | note
tags: [single-cell, visualization]
math: true               # only if the post has equations
---

Your text in Markdown.

Inline math: $$e^{i\pi} + 1 = 0$$ (double dollars, inline).

Display math on its own lines:

$$
p = \Pr(T \ge t_{\text{obs}} \mid H_0)
$$
```

Code blocks with a language (```python) are syntax-highlighted automatically.

### A video post

```yaml
format: video
video:
  youtube: "a1B2c3D4e5F"   # the part after watch?v=
  # bilibili: "BV1xx411c7mD"  # or a Bilibili BV id instead
  duration: "1:30"
  caption: "Script and notes below."
```

Prefer YouTube or Bilibili for hosting; GitHub repos aren't meant for video files. For a short self-hosted clip use `video.src: /assets/video/clip.mp4` (keep it under ~20 MB) and optionally `video.poster` and `video.captions` (a `.vtt` file). Put the script or key points in the body: it helps viewers, accessibility, and search.

Posts dated in the future are not published until that date.

### A new paper

Copy an existing block in `_data/publications.yml`. The fields that matter:

- `role`: `first`, `co-first`, or `contributing` — drives the "First or co-first author" filter and badge.
- `topics`: `cell-therapy` and/or `imaging` — drive the other filters. To add a topic, add a button in `publications/index.html` with the same `data-filter` value.
- `kind`: `article`, `review`, or `perspective`.
- `selected: true` shows it on the home page (keep 3–4 selected).
- `summary`: one or two plain-English sentences. This is what recruiters and non-specialists read.

"Copy BibTeX" fetches a full citation from Crossref using the DOI, so you never type BibTeX by hand.

### Abstract graphics

The 13 paper graphics are original schematics drawn in one visual style, so they can be published without copyright concerns. Project covers are PNG files with their own rules, see [Cover images](#cover-images). Two ways to add a graphic for a new paper:

1. **Your own schematic.** Export a 16:10 image (e.g. 1280×800 PNG or an SVG) from BioRender, Illustrator, or PowerPoint into `assets/img/pubs/`. BioRender figures need a publication license for use on a website.
2. **The published graphical abstract.** Only for open-access papers under CC BY (for example STTT, Frontiers, Nature Biotechnology, Cancers here). Add a credit line to the paper's `summary`, e.g. "Graphical abstract from Li et al., *Signal Transduct Target Ther* 2026, CC BY 4.0." Don't use figures from subscription papers (Cell, Med, JPCB, ACS Nano, Nano Letters) without the publisher's permission.

### A new project

```markdown
---
title: "Project name"
description: "One sentence for search results."
lede: "One or two sentences shown on cards and at the top of the page."
order: 5                 # position in lists
channel: code            # research | code | merge
period: "2026"
role: "What you did"
stack: [Python, PyTorch]
cover: /assets/img/projects/my-project.png
cover_width: 1536
cover_height: 1024
cover_alt: "Describe what the image shows."
thumb: /assets/img/projects/my-project-thumb.webp   # optional, list card image
thumb_alt: "Describe what the card image shows."
repo: "https://github.com/…"      # optional
paper: "https://doi.org/…"         # optional
demo: "https://…"                  # optional
outcomes:                          # optional, up to 3 shown on cards
  - value: "35%"
    label: "validated hit rate"
---

## The problem
## What I built
## Results
```

The home page shows the first three projects by `order`.

### A new learning topic

Copy `_learning/claude-certified-developer-foundations.md`. The file name becomes the address (`/learning/<file-name>/`), and the topic appears on the Learning page by `order`.

- `heading` is the name shown on the page and the card; `title` is the browser tab and search-result title.
- `tag`, `period` and `link_text` set the small label, the status and the link on the card. `status`, `plan`, `time` and `track` fill the facts row.
- `weeks` is a list of `title` and `goal`; `{% include learning-weeks.html weeks=page.weeks %}` draws it in the body.
- `study_url` (optional) adds the "Sign in to study" button. Static files for a sign-in area go in `learning/<file-name>/app/`; `_config.yml` keeps that folder out of the sitemap.
- `cover` and `thumb` follow the sizes in [Cover images](#cover-images), stored in `assets/img/learning/`.

### Cover images

Projects use a `thumb` and a `cover`; Notebook posts use an `abstract`. All three are 1536×1024 (3:2).

| Image | Where it shows | Format | File |
|---|---|---|---|
| `thumb` | project cards on the home page and Projects page | WebP, under 250 KB | `assets/img/projects/<short-name>-thumb.webp` |
| `cover` | top of the project's case-study page; also the card if there is no `thumb` | PNG | `assets/img/projects/<short-name>.png` |
| `abstract` | post cards on the Notebook page and in the home page Notebook list | PNG | `assets/img/notebook/<short-name>/abstract.png` |

The templates don't check size, format, or language, so these are conventions to follow:

- **Names.** `<short-name>` is a name you choose. It doesn't have to match the Markdown file name, because the page finds the image through the path in its front matter (`thumb:`, `cover:`, or `image:` for posts).
- **Cover size.** Set `cover_width: 1536` and `cover_height: 1024`. Without them the template writes 640×400, which is the wrong ratio.
- **Text in the image** is in English. The film project (`_projects/rain-snow-film.md`) is the exception: its card uses the Chinese title, is stored in `assets/img/entertainment/`, and has no `cover`.
- **Posts have no separate `thumb`.** Their cards use `abstract.png`, which is not inserted into the post page itself. See [Notebook graphics](#notebook-graphics).

---

## Preview locally (optional)

```bash
gem install bundler
bundle install
bundle exec jekyll serve      # open http://localhost:4000
```

---

## Design notes

See `docs/THEME.md` for the colour tokens, type, and the reasoning behind "Two Channels". Colours live at the top of `assets/css/main.css`. The site is light-only by design: a soft mist background that stays the same whatever the visitor's system theme.

## Before going live, check

- `author.email` in `_config.yml`: a personal address is usually better than a work address on a public site.
- Internal work (the NGS assistant) is described at architecture level only; confirm this matches your employer's policy on external communications.
- The three starter posts are drafts in your voice. Edit or delete them freely.

### Notebook graphics

Every Notebook post can show a small graphical abstract next to its title on the Notebook page and in the home page Notebook list. It is not inserted into the post page itself. Add two lines to the post's front matter:

```yaml
image: /assets/img/notebook/<post-folder>/abstract.png   # 1536×1024 (3:2), simple and hand-drawn
image_alt: "One sentence describing the graphic for screen readers."
```

The same image is used as the social-media preview card (jekyll-seo-tag reads `image`). Keep it to one idea, a big title and one visual; it is shown about 13rem wide. The editable Excalidraw source sits next to it as `abstract.excalidraw`.
