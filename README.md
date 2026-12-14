# 来都来了，德国（Xiaohongshu 小工具）

A Xiaohongshu 小工具 (mini tool): a replayable text game about life in Germany, in two modes.
Time moves on its own like a timeline (pause, speed, skip to the next choice); only key moments stop for a choice.

- 落地第一年: 12 months, 8 choices, 3 mini-games, about 3 minutes.
- 德漂人生: year by year until retirement or until you go home. Residence (study, job search, work, PR,
  citizenship), career, home, partner, kids and parents run as long-term threads; early choices change
  later automatic events (German classes, Chinese school, overwork, buying a home, helping friends).
  Content in `src/life.js`.

First-year mode details:
Random role (留学生, 码农, 陪读家属, 带娃家庭), random city, name, trait and two starting perks; 12 months,
two events and a little moment per month, three mini-games (抢 Termin, 垃圾分类, 解码官方信), 13 endings,
and a result card to save or post. Every pitfall comes with a real tip (路标), checked in December 2026.

Part of Allo Land (德国生活有路标). Same look as the Allo sites: paper, ink, sign gold, flag stripe.

## Files

- `src/index.html`: the single entry file. `src/data.js`: first-year content (events, moments, endings, tips).
  `src/life.js`: long-mode choices, automatic events and endings.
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

## Test online

- Game: https://spikinglabs.com/red-tool-life-game/src/
- Admin (content stats, choice map, money rules): https://spikinglabs.com/red-tool-life-game/admin/
- Every pull request gets a preview at https://spikinglabs.com/red-tool-life-game/pr-preview/pr-<number>/ (link posted on the PR).

`main` deploys to the `gh-pages` branch (`.github/workflows/pages.yml`); previews come from `.github/workflows/preview.yml`. GitHub Pages must serve the `gh-pages` branch, root folder. `scripts/site.sh` builds the site and runs the money tests and the admin check first.

The admin page reads `src/data.js`, `src/life.js` and `src/money.js` directly, so it always matches the game. Both show the same 内容指纹 (src/fp.js). `scripts/build.sh` (Xiaohongshu ZIP) and `scripts/site.sh` run `scripts/check.js`, which fails if a life choice, auto event or ending is missing from the admin page.
