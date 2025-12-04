# Project Structure

## File Organization
```
.
├── .kiro/
│   └── steering/          # AI assistant guidance files
├── .vscode/               # VS Code configuration
├── game.js                # Main game logic (500+ lines)
├── index.html             # HTML entry point
├── style.css              # Game styling
└── kiro-logo.png          # Player sprite asset
```

## Code Architecture (game.js)

### Constants & Configuration (Lines 1-10)
- Tile dimensions and maze size
- Canvas dimensions

### Tile Types Enum (Lines 12-18)
- EMPTY, WALL, CHEST, ENEMY, NPC

### Game State (Lines 20-30)
- Global state variables
- Player position and health
- Score tracking
- Maze arrays (current and original template)

### Combat System (Lines 32-40)
- Combat state object
- Phase tracking (choose, playerRoll, enemyRoll, result)
- D20 roll results

### Core Functions
- `createOriginalMaze()`: Procedural maze generation with walls, chests, enemies, NPC
- `initGame()`: Reset game state and deep copy maze template
- `movePlayer(dx, dy)`: Movement with collision detection and interaction triggers
- `startCombat()`: Initialize combat encounter
- `combatAttack()`: Player attack with D20 roll (>10 to hit)
- `combatFlee()`: Flee attempt with D20 roll (>=15 to escape)
- `draw()`: Main rendering function with state-based overlays
- `gameLoop()`: RequestAnimationFrame loop
- `checkWinCondition()`: Victory detection (all chests collected)

### Event Handlers
- Keyboard: Arrow keys for movement, Space to start/restart, A/F for combat
- Mouse: Click to start/restart game

## Styling Approach (style.css)
- Dark theme with Kiro purple accents (#790ECB)
- Flexbox centering layout
- HUD with score and health display
- Canvas border with glow effect
- Message area with dynamic color classes
