# Technology Stack

## Core Technologies
- **Vanilla JavaScript (ES6+)**: No frameworks or build tools
- **HTML5 Canvas API**: All rendering and graphics
- **CSS3**: Styling and layout

## Architecture Pattern
- Single-file game logic (`game.js`)
- Immediate-mode rendering with `requestAnimationFrame` game loop
- State machine pattern for game states (start, playing, combat, gameOver)
- Event-driven input handling (keyboard and mouse)

## Key Libraries & APIs
- None - pure vanilla implementation
- Canvas 2D rendering context
- Image API for sprite loading

## Game Constants
- Tile size: 40px
- Maze dimensions: 15x15 grid
- Canvas size: 600x600px
- Movement delay: 150ms between moves

## Running the Game
No build process required. Simply open `index.html` in a modern web browser:
```bash
# Using Python's built-in server
python3 -m http.server 8000

# Using Node.js http-server (if installed)
npx http-server

# Or just open the file directly
open index.html
```

## Browser Compatibility
Requires modern browser with Canvas API support (Chrome, Firefox, Safari, Edge).
