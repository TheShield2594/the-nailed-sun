# The nailed sun

A first-person desert adventure for the browser. The sun is nailed to the sky. You can take hold of it and drag it.

## Play it

You need [Node.js](https://nodejs.org) 20 or newer.

```
npm install
npm start
```

Then open http://localhost:8123. Saved games live in the browser, so a save from another copy of the game does not show up here.

## Put this folder on GitHub

Make the repository **private** for now. Some models are for non-commercial use only, and the source of four ground textures is unknown (see `ROADMAP.md`).

The upload button on the GitHub website takes 100 files at a time and this project has about 900, so use one of these instead:

**GitHub Desktop:** File, Add local repository, choose this folder, "create a repository", then Publish repository with "Keep this code private" ticked.

**Command line**, with the [GitHub CLI](https://cli.github.com) signed in:

```
git init -b main
git add .
git commit -m "The nailed sun"
gh repo create the-nailed-sun --private --source . --push
```

It is about 190 MB, nearly all of it models and sound. Nothing needs Git LFS.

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
