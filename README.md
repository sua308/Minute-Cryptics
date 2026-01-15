# Minute Cryptics

A small, single-page "Minute Cryptics" game — answer as many short cryptic-style clues as you can within the time limit.

How to run
1. Unzip or place the files (index.html, styles.css, app.js, README.md) into a folder.
2. Open `index.html` in a modern browser (Chrome, Firefox, Edge, Safari).
   - No server is required; the clues are embedded in `app.js`.

How to play
- Click "Start" to begin the countdown (default 60s, changeable).
- A clue appears. Type your answer and press Enter or click Submit.
- Use Hint to reveal a letter and the hint text.
- Use Skip to go to the next clue.
- Use Reveal to see the full answer (useful for learning).
- Correct answers award points (default 10). High score is saved in localStorage.

Files
- `index.html` — single-page UI.
- `styles.css` — styling.
- `app.js` — game logic and clues dataset.
- `README.md` — this file.

Extending
- Add more authentic cryptic clues to `clues` in `app.js`. Each entry:
  - `clue`: clue text
  - `answer`: the correct answer (will be normalized for comparison)
  - `hint`: a short hint or definition

- Ideas:
  - Add categories or difficulty levels.
  - Add timed rounds or leaderboards (requires server).
  - Turn into a Progressive Web App (PWA) to install on mobile.

License
- Use and modify as you like.