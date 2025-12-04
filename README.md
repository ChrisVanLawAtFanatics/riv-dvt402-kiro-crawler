# Kiro Dungeon Crawler

A classic top-down dungeon crawler game built with vanilla JavaScript for the AWS Re:Invent workshop. Navigate through a procedurally-generated maze, collect treasures, battle enemies using D20 dice rolls, and survive to claim victory!

## 🎮 Gameplay

- **Objective**: Collect all 5 chests to win the game
- **Movement**: Use arrow keys to navigate the 15x15 grid-based maze
- **Combat**: Face 4 enemies in turn-based D20 roll battles
- **Health**: Start with 3 hearts - don't let them run out!
- **Scoring**: 
  - 10 points per chest collected
  - 15 points per enemy defeated

## 🕹️ Controls

### Exploration
- **Arrow Keys**: Move up, down, left, right
- **Space**: Start game / Restart after game over

### Combat
- **A Key**: Attack enemy (D20 roll > 10 to hit)
- **F Key**: Attempt to flee (D20 roll >= 15 to escape)

## 🚀 Getting Started

No build process required! Simply open the game in your browser:

### Option 1: Direct File
```bash
open index.html
```

### Option 2: Local Server (Recommended)
```bash
# Using Python
python3 -m http.server 8000

# Using Node.js
npx http-server

# Then navigate to http://localhost:8000
```

## 🎯 Game Features

- **Procedural Maze Generation**: Each game creates a unique dungeon layout
- **Turn-Based Combat**: Strategic D20 dice roll system
- **Multiple Interactions**:
  - 💰 Chests: Collect for points
  - 👹 Enemies: Fight or flee
  - 👤 NPC: Friendly character to interact with
- **Win/Lose Conditions**: 
  - Win by collecting all chests
  - Lose if health reaches zero

## 🛠️ Tech Stack

- **Vanilla JavaScript (ES6+)**: No frameworks or dependencies
- **HTML5 Canvas API**: All rendering and graphics
- **CSS3**: Styling with Kiro brand colors

## 📁 Project Structure

```
.
├── game.js              # Main game logic
├── index.html           # HTML entry point
├── style.css            # Game styling
├── kiro-logo.png        # Player sprite
├── tests/               # Test suite
└── .kiro/               # AI assistant configuration
    └── steering/        # Development guidelines
```

## 🎨 Visual Design

Built with Kiro's brand identity:
- **Primary Color**: Purple (#790ECB)
- **Theme**: Dark mode with retro pixel art aesthetic
- **UI**: Clean HUD with score and health display

## 🧪 Testing

Run the test suite:

```bash
npm test
```

## 🤝 Contributing

This project was built as part of the AWS Re:Invent workshop. Feel free to fork and enhance!

## 📝 License

MIT License - feel free to use this project for learning and experimentation.

---

Built with ❤️ using [Kiro](https://kiro.dev) at AWS Re:Invent
