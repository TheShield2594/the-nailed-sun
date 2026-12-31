# The nailed sun

A first-person desert adventure for the browser. The sun is nailed to the sky. You can take hold of it and drag it.

## Play it

**Online:** https://theshield2594.github.io/the-nailed-sun/ (about 80 MB loads before the title, and 28 MB more while you play)

**On your own computer:** you need [Node.js](https://nodejs.org) 20 or newer.

```
npm install
npm start
```

Then open http://localhost:8123. Saved games live in the browser, so a save from another copy of the game does not show up here.

## Publish a new version

Changes on `main` do not go live by themselves. On GitHub, open the Actions tab, choose "Publish to GitHub Pages" and press "Run workflow". It takes a minute or two.

This repository and the game are public. Some models are for non-commercial use only (see `assets/licenses.txt`), so the game has to stay free and keep its credits.

## Work on it with Claude Code

Open the folder, or the repository, in Claude Code. It reads `CLAUDE.md` by itself. A good first message:

> Read DESIGN.md and ROADMAP.md, run the build and the short tests, and tell me what you would do first.

## What is in here

| File or folder | What |
| --- | --- |
| `CLAUDE.md` | How the code is laid out, its rules and its traps |
| `DESIGN.md` | What the game is, how it looks, sounds and speaks |
| `ROADMAP.md` | What is next, and what is waiting on Brandon |
| `src/`, `assets/` | Code, and everything it draws and plays |
| `scripts/`, `tests/`, `tools/` | Build, checks, and the scripts that made the models and sounds |
| `originals/` | The Tripo models at full size |

Credits and licences are in `assets/licenses.txt` and on the Credits page in the game.
