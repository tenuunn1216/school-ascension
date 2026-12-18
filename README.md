# School Ascension: The Eight Houses

**The Last Lesson / Сүүлчийн хичээл.** A 2D pixel-art story RPG. The school clock stopped at 8:59 on graduation day. You play a Mongolian animal, meet your rival Tergel, learn from every teacher on five floors, and decide what tomorrow looks like. Play alone or with friends (up to 15). The game starts in Mongolian; switch to English on the title screen.

## 1. Install (once)

1. Install **Node.js 22.18 or newer** from https://nodejs.org (choose "LTS"). Node runs the game's tools on your computer.
2. Open a terminal **in this folder**. On this Mac the folder name above it ends with a space, so keep the quotes:

   ```bash
   cd "/Users/tuvshinbayarnaranbaatar/Applications/CLAUDE /school-ascension"
   ```
3. Download the libraries the game uses:

   ```bash
   npm install
   ```

## 2. Play

**Easiest on a Mac:** double-click `Start Game.command` in this folder. The first time it also does step 1.3 for you. Or in the terminal:

```bash
npm run dev
```

Open http://localhost:5199 in your browser. Stop the game with `Ctrl+C` in the terminal.

## 3. Play with friends

```bash
npm run build
```

```bash
npm run server
```

Open http://localhost:8787, choose **Multiplayer**, then a new room. Friends on the same Wi-Fi open `http://YOUR-IP:8787` and type the five-letter code. Find your IP in System Settings, Wi-Fi, Details. To play over the internet you would need to put the server on a hosting service; that has not been set up.

While you use `npm run dev`, run `npm run server` in a second terminal if you also want multiplayer.

## Controls

| Key | Action |
| --- | --- |
| WASD or arrows | Move |
| Mouse, left click (or J) | Aim, basic attack |
| Q, E (or K), R | Two skills, ultimate |
| Space, Shift | Dodge, sprint |
| F | Talk, open, stairs. Hold next to a fallen friend to revive |
| 1 2 3 4 | Answer questions |
| Z X C | Tea, aaruul, incense |
| Tab, I, M, L | Student page, bag, map, journal |
| Esc | Pause |

Phones and tablets show a joystick and round buttons. If you lose a fight you get some XP, and that guardian is 6% easier next time (up to 36%).

## Where things are

| Folder | What is inside |
| --- | --- |
| `src/data` | Easy to change: questions, items, Houses, floor maps, looks |
| `src/data/plot.ts`, `quests.ts` | The story, notes, classmates, endings and quests, in both languages |
| `src/data/qbank` | All questions. `mn.ts` holds the Mongolian ones |
| `src/data/mn.ts` | Mongolian for menus and fight lines |
| `src/sim` | The rules: movement, damage, guardians, dialogue. No drawing here |
| `src/sim/codes.ts` | Secret codes and everything they start (contains spoilers) |
| `src/sim/guardians` | Every teacher's attacks, one file per floor |
| `src/art` | Code that draws every animal, person and object |
| `src/render` | Puts the world on screen (Phaser 3) |
| `src/ui`, `src/audio` | Menus and HUD, music and sounds |
| `server`, `shared` | Multiplayer server and its messages |
| `tests`, `tools` | Automatic tests, balance and art tools |

The same rules run in your browser (solo) and on the server (multiplayer).

**A good first change:** open `src/data/plot.ts`, change a line of dialogue (Mongolian before the `¦`, English after it), save, then refresh the page.

## Pictures and sound

There is nothing to download. Pictures and music are made by the program. To get the sprite sheets as PNG files, run:

```bash
npm run art
```

They go into the `art` folder: 64x64 frames for animals, 48x48 for staff. Rows are side, front and back. These are copies: editing a PNG does not change the game. Change the drawing code in `src/art` instead.

## Check that everything works

```bash
npm test
```

This checks the questions, walks every floor, plays every fight and lesson, plays the full story with each last choice and connects real players to a server. `node tools/examiner.ts` prints how hard the secret boss is for different players. `npm run balance` prints how long each fight takes a computer player. `node tools/strings.ts` lists lines that have no Mongolian yet.

## If something goes wrong

| Problem | Fix |
| --- | --- |
| `command not found: npm` | Install Node.js, then open a new terminal |
| `Unknown file extension ".ts"` or a syntax error in a `.ts` file | Node is too old. `node --version` must be 22.18 or newer |
| `Port 5199 is already in use` | The game is already running. Close the other terminal |
| `Port 8787 is already in use` | Run `PORT=8788 npm run server` and use that number in the server address |
| My change does not appear | Refresh the page. Live reload is off so it cannot interrupt a fight |
| "No answer from the multiplayer server" | Start it with `npm run server` |
| No sound | Click once in the game, then check Settings |
| Slow | Settings: turn off Lighting, make the window smaller |
| My save is gone | Saves live in one browser at one address. `localhost:5199` and `localhost:8787` keep separate saves |
