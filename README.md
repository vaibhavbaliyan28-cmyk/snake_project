# 🐍 Snake Game — Arcade Edition

A neon retro-arcade Snake game built with pure HTML, CSS, and JavaScript.  
No frameworks, no build tools — just open and play!

---

## 📁 Project Structure

```
snake-game/
├── index.html        ← Main entry point
├── css/
│   └── style.css     ← All styles (neon CRT aesthetic)
├── js/
│   └── game.js       ← Game logic (canvas rendering, input, loop)
└── README.md
```

---

## 🚀 How to Run in VS Code

### Option 1 — Live Server (Recommended)
1. Install the **Live Server** extension by Ritwick Dey  
   *(Extensions panel → search "Live Server" → Install)*
2. Right-click `index.html` in the Explorer
3. Select **"Open with Live Server"**
4. The game opens automatically in your browser at `http://127.0.0.1:5500`

### Option 2 — Open Directly
1. Right-click `index.html` → **"Reveal in File Explorer"**
2. Double-click the file — it opens in your default browser

---

## 🎮 Controls

| Key              | Action        |
|------------------|---------------|
| Arrow Keys / WASD | Move snake   |
| P                | Pause / Resume|
| ESC              | Return to menu|

**Mobile:** Swipe on the canvas to change direction.

---

## ⚡ Features

- Neon green CRT aesthetic with scanlines & vignette
- 5 progressive speed levels (increases with score)
- Animated pulsing food diamond
- Snake eyes that follow movement direction
- Best score saved to `localStorage`
- Touch / swipe support for mobile browsers
- Pause screen, death flash, game over overlay

---

## 🛠️ Customisation

Edit these constants at the top of `js/game.js`:

```js
const CELL = 20;   // pixel size of each grid cell
const COLS = 25;   // number of columns
const ROWS = 25;   // number of rows
```

Edit `css/style.css` `:root` variables to change colours:

```css
:root {
  --neon-green:  #00ff88;  /* snake & UI colour */
  --neon-red:    #ff2d55;  /* food colour */
  --neon-cyan:   #00e5ff;  /* accent colour */
}
```
