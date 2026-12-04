<picture>
  <source media="(prefers-color-scheme: dark)" srcset="github-kit/readme-banner-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="github-kit/readme-banner-light.png">
  <img alt="Murmur Labs: depth from iteration, not from parameters." src="github-kit/readme-banner-dark.png" width="100%">
</picture>

<p align="center">
  <a href="https://orkrs.github.io/murmur-site-preview/">Live preview</a> ·
  <a href="https://github.com/murmurspace">github.com/murmurspace</a>
</p>

# Murmur Labs: site preview

A design preview of the Murmur Labs one-page site (murmur.tech) and its GitHub kit.
Murmur Labs is developing a looped-core language model for spatial and mathematical reasoning.

Plain static HTML, CSS and JS with no build step. The murmuration in the hero is drawn live on a canvas (`flock.js`).
It pauses off-screen, in background tabs, and when the visitor prefers reduced motion.

## Animated header

<img alt="" src="github-kit/header.gif" width="100%">

## Palette

The default accent is **Ion chartreuse**. To preview the alternatives, add `?palette=starling` or `?palette=infrared` to the URL.
To change the default, edit `palette.css` and the `data-palette` attribute on `<html>`.

| Token | Hex | Role |
| --- | --- | --- |
| `--night` | `#07090D` | Background |
| `--surface` | `#0E131A` | Cards, panels |
| `--line` | `#1E2632` | Hairlines, grid (decorative) |
| `--slate` | `#4A5870` | Distant flock, inactive marks (decorative) |
| `--dim` | `#93A0B6` | Secondary text |
| `--mist` | `#E6EBF3` | Primary text, marks |
| `--accent` | `#C9F25A` | Ion chartreuse: links, CTA, focus, signal |
| `--accent-2` | `#7EE87A` | Cooler leaf-lime: flock sheen only |
| `--accent-on-light` | `#4D6B00` | Accent on light backgrounds |

## Kit (`/github-kit`)

| File | Use |
| --- | --- |
| `readme-banner-dark.png`, `readme-banner-light.png` | README banner, 1280×640, with `<picture>` |
| `social-preview.png` | Repository social preview, 1280×640 |
| `header.gif`, `header.webp`, `header.mp4` | Animated header, 1280×320 (GIF 960×240), loops |
| `avatar-500.png` | Organisation avatar, 500×500 |
| `README-header.md` | Copy-paste header block |

Fonts: [Geologica](https://fonts.google.com/specimen/Geologica) and [Martian Mono](https://fonts.google.com/specimen/Martian+Mono), both under the SIL Open Font License 1.1, subset to Latin and Cyrillic.
