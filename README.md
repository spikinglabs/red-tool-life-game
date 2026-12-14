# 勇闯德国模拟器

A Xiaohongshu 小工具 (mini tool): a short, replayable text game about your first year in Germany.
Random role (留学生, 码农, 陪读家属, 带娃家庭), random city, name, trait and two starting perks; 12 months,
two events and a little moment per month, three mini-games (抢 Termin, 垃圾分类, 解码官方信), 13 endings,
and a result card to save or post. Every pitfall comes with a real tip (路标), checked in December 2026.

Part of Allo Land (德国生活有路标). Same look as the Allo sites: paper, ink, sign gold, flag stripe.

## Files

- `src/index.html`: the single entry file. `src/data.js`: all content (events, moments, endings, tips).
  `src/game.js`: engine. `src/style.css`, `src/fonts/` (Bricolage Grotesque, OFL).
- `assets/icon.svg`, `assets/icon-512.png`: upload icon.
- `scripts/build.sh`: builds `dist/yongchuang-deguo.zip` for upload.

## Platform rules we follow

From the official capability list (miniapp-sandbox.xiaohongshu.com/minitool/doc):
no network requests, no inline scripts or handlers, no eval, one entry HTML, ES2017 / Chrome 61 on Android
(no `?.`, object spread, `clamp()`, flex `gap`), container Storage only (never localStorage),
platform APIs behind client-version checks (`saveImageToPhotosAlbum` 9.42, `postNote`, `vibrateShort` 9.50,
`getWindowInfo` 9.49, Storage 9.46). The game runs fine in a normal browser without any of them.

## Content rules

Humour is about our own situation. No jokes about Germans, women or any group; roles are gender-neutral.
Tips that name money or deadlines must be checked against an official or well-sourced page before changing.

## Challenge codes

A 6-character code seeds the run (role, city, perks, event order, chance outcomes). Friends who enter the
same code get the same start; mini-games stay skill-based.
