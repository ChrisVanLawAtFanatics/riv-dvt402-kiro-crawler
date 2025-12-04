// Game constants
const TILE_SIZE = 40;
const MAZE_WIDTH = 15;
const MAZE_HEIGHT = 15;
const CANVAS_WIDTH = MAZE_WIDTH * TILE_SIZE;
const CANVAS_HEIGHT = MAZE_HEIGHT * TILE_SIZE;

// Tile types
const TILES = {
    EMPTY: 0,
    WALL: 1,
    CHEST: 2,
    ENEMY: 3,
    NPC: 4
};

// Game state
let gameState = 'start'; // 'start', 'playing', 'combat', 'gameOver'
let score = 0;
let highScore = 0;
let playerHealth = 3;
let player = { x: 1, y: 1 };
let maze = [];
let originalMaze = [];
let kiroImage = new Image();
let imagesLoaded = false;
let trailMarkers = [];
let combatEffects = [];
let confettiParticles = [];
let confettiStartTime = 0;

// Combat state
let combatState = {
    active: false,
    enemyX: 0,
    enemyY: 0,
    playerRoll: 0,
    enemyRoll: 0,
    message: '',
    phase: 'choose' // 'choose', 'playerRoll', 'enemyRoll', 'result'
};

// Movement timing
let lastMoveTime = 0;
const MOVE_DELAY = 150; // milliseconds between moves

// Trail Effect constants
const MAX_TRAIL_MARKERS = 20;
const TRAIL_FADE_RATE = 0.01; // Slower fade = longer lasting trails
const TRAIL_COLOR = '#790ECB';

// Combat Effect constants
const EFFECT_DURATION = 750; // milliseconds
const SLASH_COLOR = '#790ECB';
const MISS_COLOR = '#ff4444';

// Confetti constants
const CONFETTI_COUNT = 40;
const CONFETTI_COLORS = ['#790ECB', '#FFD700', '#44ff44', '#ff4444', '#4444ff'];
const GRAVITY = 0.3;
const MAX_CONFETTI_DURATION = 3000; // milliseconds

// Trail System
const TrailSystem = {
    // Add new trail marker at position
    addTrail: (x, y) => {
        trailMarkers.push({
            x: x,
            y: y,
            opacity: 0.8, // Higher initial opacity for better visibility
            age: 0
        });
        
        // Enforce maximum trail markers limit
        if (trailMarkers.length > MAX_TRAIL_MARKERS) {
            trailMarkers.shift(); // Remove oldest marker
        }
    },
    
    // Update all trail markers (decrease opacity)
    updateTrails: () => {
        // Update opacity and age for all markers
        trailMarkers = trailMarkers.filter(marker => {
            marker.opacity -= TRAIL_FADE_RATE;
            marker.age++;
            return marker.opacity > 0; // Remove markers with zero opacity
        });
    },
    
    // Render all active trail markers
    drawTrails: (ctx) => {
        trailMarkers.forEach(marker => {
            const px = marker.x * TILE_SIZE;
            const py = marker.y * TILE_SIZE;
            
            ctx.save();
            ctx.globalAlpha = marker.opacity;
            ctx.fillStyle = TRAIL_COLOR;
            ctx.fillRect(px + 5, py + 5, TILE_SIZE - 10, TILE_SIZE - 10);
            ctx.restore();
        });
    },
    
    // Clear all trail markers
    clearTrails: () => {
        trailMarkers = [];
    }
};

// Confetti System
const ConfettiSystem = {
    // Trigger confetti burst
    triggerConfetti: () => {
        confettiParticles = []; // Clear any existing confetti
        confettiStartTime = Date.now();
        
        // Generate between 30 and 50 particles
        const particleCount = Math.floor(Math.random() * 21) + 30; // 30-50
        
        for (let i = 0; i < particleCount; i++) {
            confettiParticles.push({
                x: CANVAS_WIDTH / 2,
                y: CANVAS_HEIGHT / 2,
                vx: (Math.random() - 0.5) * 10, // Random horizontal velocity
                vy: (Math.random() * -8) - 2, // Random upward velocity
                color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
                size: Math.random() * 4 + 4, // 4-8 pixels
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.3
            });
        }
    },
    
    // Update all particles (physics)
    updateConfetti: () => {
        const now = Date.now();
        const elapsed = now - confettiStartTime;
        
        // Clear all particles if duration exceeded
        if (elapsed > MAX_CONFETTI_DURATION) {
            confettiParticles = [];
            return;
        }
        
        // Update each particle
        confettiParticles = confettiParticles.filter(particle => {
            // Apply gravity
            particle.vy += GRAVITY;
            
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Update rotation
            particle.rotation += particle.rotationSpeed;
            
            // Remove particles that fall below canvas
            return particle.y < CANVAS_HEIGHT + 20;
        });
    },
    
    // Render all active particles
    drawConfetti: (ctx) => {
        confettiParticles.forEach(particle => {
            ctx.save();
            ctx.translate(particle.x, particle.y);
            ctx.rotate(particle.rotation);
            ctx.fillStyle = particle.color;
            ctx.fillRect(-particle.size / 2, -particle.size * 2, particle.size, particle.size * 2);
            ctx.restore();
        });
    },
    
    // Clear all particles
    clearConfetti: () => {
        confettiParticles = [];
        confettiStartTime = 0;
    }
};

// Combat Effects System
const CombatEffects = {
    // Create slash effect at position
    createSlashEffect: (x, y) => {
        combatEffects.push({
            type: 'slash',
            x: x,
            y: y,
            startTime: Date.now(),
            duration: EFFECT_DURATION
        });
    },
    
    // Create miss effect at position
    createMissEffect: (x, y) => {
        combatEffects.push({
            type: 'miss',
            x: x,
            y: y,
            startTime: Date.now(),
            duration: EFFECT_DURATION
        });
    },
    
    // Update and remove expired effects
    updateEffects: () => {
        const now = Date.now();
        combatEffects = combatEffects.filter(effect => {
            return (now - effect.startTime) < effect.duration;
        });
    },
    
    // Render all active effects
    drawEffects: (ctx, inCombatScreen = false) => {
        const now = Date.now();
        
        combatEffects.forEach(effect => {
            const elapsed = now - effect.startTime;
            const progress = elapsed / effect.duration;
            const opacity = 1 - progress; // Fade out over time
            
            let px, py;
            
            if (inCombatScreen) {
                // Draw effects centered on the enemy in combat screen
                px = CANVAS_WIDTH / 2;
                py = 180; // Same Y position as the enemy in combat screen
            } else {
                // Draw effects at tile position in game world
                px = effect.x * TILE_SIZE + TILE_SIZE / 2;
                py = effect.y * TILE_SIZE + TILE_SIZE / 2;
            }
            
            ctx.save();
            ctx.globalAlpha = opacity;
            
            if (effect.type === 'slash') {
                // Draw slash effect (X pattern)
                ctx.strokeStyle = SLASH_COLOR;
                ctx.lineWidth = 6; // Thicker for better visibility
                ctx.lineCap = 'round';
                
                // Rotate slightly for animation
                ctx.translate(px, py);
                ctx.rotate(progress * 0.4); // More rotation during animation
                
                // Draw X pattern - larger for combat screen
                const size = inCombatScreen ? 50 : 15;
                ctx.beginPath();
                ctx.moveTo(-size, -size);
                ctx.lineTo(size, size);
                ctx.moveTo(size, -size);
                ctx.lineTo(-size, size);
                ctx.stroke();
            } else if (effect.type === 'miss') {
                // Draw miss effect (text)
                ctx.fillStyle = MISS_COLOR;
                ctx.font = inCombatScreen ? 'bold 32px Courier New' : 'bold 16px Courier New';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                // Float upward slightly
                const floatOffset = progress * (inCombatScreen ? 30 : 10);
                ctx.fillText('MISS', px, py - floatOffset);
            }
            
            ctx.restore();
        });
    }
};

// Storage Manager
const StorageManager = {
    // Load high score from local storage
    loadHighScore: () => {
        try {
            const saved = localStorage.getItem('kiro-dungeon-high-score');
            return saved ? parseInt(saved, 10) : 0;
        } catch (e) {
            console.warn('Failed to load high score:', e);
            return 0;
        }
    },
    
    // Save high score to local storage
    saveHighScore: (score) => {
        try {
            localStorage.setItem('kiro-dungeon-high-score', score.toString());
        } catch (e) {
            console.warn('Failed to save high score:', e);
        }
    },
    
    // Check if current score is a new high score
    isNewHighScore: (currentScore, highScore) => {
        return currentScore > highScore;
    }
};

// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

// Load Kiro sprite
kiroImage.src = 'kiro-logo.png';
kiroImage.onload = () => {
    imagesLoaded = true;
    draw();
};

// Create original maze template
function createOriginalMaze() {
    const maze = [];
    
    // Initialize with walls
    for (let y = 0; y < MAZE_HEIGHT; y++) {
        maze[y] = [];
        for (let x = 0; x < MAZE_WIDTH; x++) {
            // Border walls
            if (x === 0 || x === MAZE_WIDTH - 1 || y === 0 || y === MAZE_HEIGHT - 1) {
                maze[y][x] = TILES.WALL;
            } else {
                maze[y][x] = TILES.EMPTY;
            }
        }
    }
    
    // Add some interior walls for maze structure
    for (let y = 2; y < MAZE_HEIGHT - 2; y += 3) {
        for (let x = 2; x < MAZE_WIDTH - 2; x += 3) {
            maze[y][x] = TILES.WALL;
            // Random wall extensions
            if (Math.random() > 0.5) {
                maze[y][x + 1] = TILES.WALL;
            } else {
                maze[y + 1][x] = TILES.WALL;
            }
        }
    }
    
    // Place chests (5 total)
    let chestsPlaced = 0;
    while (chestsPlaced < 5) {
        const x = Math.floor(Math.random() * (MAZE_WIDTH - 2)) + 1;
        const y = Math.floor(Math.random() * (MAZE_HEIGHT - 2)) + 1;
        if (maze[y][x] === TILES.EMPTY && (x !== 1 || y !== 1)) {
            maze[y][x] = TILES.CHEST;
            chestsPlaced++;
        }
    }
    
    // Place enemies (4 total)
    let enemiesPlaced = 0;
    while (enemiesPlaced < 4) {
        const x = Math.floor(Math.random() * (MAZE_WIDTH - 2)) + 1;
        const y = Math.floor(Math.random() * (MAZE_HEIGHT - 2)) + 1;
        if (maze[y][x] === TILES.EMPTY && (x !== 1 || y !== 1)) {
            maze[y][x] = TILES.ENEMY;
            enemiesPlaced++;
        }
    }
    
    // Place NPC (1 total)
    let npcPlaced = 0;
    while (npcPlaced < 1) {
        const x = Math.floor(Math.random() * (MAZE_WIDTH - 2)) + 1;
        const y = Math.floor(Math.random() * (MAZE_HEIGHT - 2)) + 1;
        if (maze[y][x] === TILES.EMPTY && (x !== 1 || y !== 1)) {
            maze[y][x] = TILES.NPC;
            npcPlaced++;
        }
    }
    
    return maze;
}

// Initialize game
function initGame() {
    if (originalMaze.length === 0) {
        originalMaze = createOriginalMaze();
    }
    
    // Deep copy original maze
    maze = originalMaze.map(row => [...row]);
    
    // Load high score from storage
    highScore = StorageManager.loadHighScore();
    
    // Clear trail markers
    TrailSystem.clearTrails();
    
    // Clear confetti
    ConfettiSystem.clearConfetti();
    
    player = { x: 1, y: 1 };
    score = 0;
    playerHealth = 3;
    gameState = 'start';
    lastMoveTime = 0;
    combatState = {
        active: false,
        enemyX: 0,
        enemyY: 0,
        playerRoll: 0,
        enemyRoll: 0,
        message: '',
        phase: 'choose'
    };
    
    updateHUD();
    showMessage("Press SPACE or click to start!");
}

// Update HUD
function updateHUD() {
    document.getElementById('score').textContent = `Score: ${score} | High Score: ${highScore}`;
    document.getElementById('health').textContent = '❤️ '.repeat(playerHealth);
}

// Show message
function showMessage(text, type = '') {
    const msgEl = document.getElementById('message');
    msgEl.textContent = text;
    msgEl.className = type;
}

// Check if position is valid for movement
function canMoveTo(x, y) {
    if (x < 0 || x >= MAZE_WIDTH || y < 0 || y >= MAZE_HEIGHT) return false;
    return maze[y][x] !== TILES.WALL;
}

// Roll a D20
function rollD20() {
    return Math.floor(Math.random() * 20) + 1;
}

// Start combat
function startCombat(enemyX, enemyY) {
    gameState = 'combat';
    combatState = {
        active: true,
        enemyX: enemyX,
        enemyY: enemyY,
        playerRoll: 0,
        enemyRoll: 0,
        message: 'An enemy blocks your path!',
        phase: 'choose'
    };
}

// Player attacks in combat
function combatAttack() {
    if (combatState.phase !== 'choose') return;
    
    combatState.phase = 'playerRoll';
    combatState.playerRoll = rollD20();
    combatState.message = `You rolled a ${combatState.playerRoll}!`;
    
    setTimeout(() => {
        if (combatState.playerRoll > 10) {
            // Player wins - create slash effect
            CombatEffects.createSlashEffect(combatState.enemyX, combatState.enemyY);
            
            combatState.message = `Attack succeeded! Enemy defeated!`;
            score += 15;
            maze[combatState.enemyY][combatState.enemyX] = TILES.EMPTY;
            
            // Check and save high score
            if (StorageManager.isNewHighScore(score, highScore)) {
                highScore = score;
                StorageManager.saveHighScore(highScore);
                // Trigger confetti on new high score
                ConfettiSystem.triggerConfetti();
            }
            
            updateHUD();
            
            setTimeout(() => {
                gameState = 'playing';
                combatState.active = false;
                showMessage("");
            }, 1500);
        } else {
            // Player misses - create miss effect
            CombatEffects.createMissEffect(combatState.enemyX, combatState.enemyY);
            
            // Player misses, enemy attacks
            combatState.phase = 'enemyRoll';
            combatState.message = `Attack failed! Enemy attacks...`;
            
            setTimeout(() => {
                combatState.enemyRoll = rollD20();
                combatState.message = `Enemy rolled a ${combatState.enemyRoll}!`;
                
                setTimeout(() => {
                    if (combatState.enemyRoll > 10) {
                        playerHealth--;
                        updateHUD();
                        combatState.message = `Enemy hit you! -1 HP`;
                        
                        if (playerHealth <= 0) {
                            setTimeout(() => {
                                gameState = 'gameOver';
                                combatState.active = false;
                            }, 1500);
                        } else {
                            setTimeout(() => {
                                combatState.phase = 'choose';
                                combatState.message = 'Choose your action!';
                            }, 1500);
                        }
                    } else {
                        combatState.message = `Enemy missed!`;
                        setTimeout(() => {
                            combatState.phase = 'choose';
                            combatState.message = 'Choose your action!';
                        }, 1500);
                    }
                }, 1000);
            }, 1000);
        }
    }, 1000);
}

// Player attempts to flee
function combatFlee() {
    if (combatState.phase !== 'choose') return;
    
    combatState.phase = 'playerRoll';
    combatState.playerRoll = rollD20();
    combatState.message = `You rolled a ${combatState.playerRoll}!`;
    
    setTimeout(() => {
        if (combatState.playerRoll >= 15) {
            // Flee succeeded
            combatState.message = `Fled successfully!`;
            // Move player back
            player.x = player.prevX;
            player.y = player.prevY;
            
            setTimeout(() => {
                gameState = 'playing';
                combatState.active = false;
                showMessage("");
            }, 1500);
        } else {
            // Flee failed, enemy attacks
            combatState.phase = 'enemyRoll';
            combatState.message = `Flee failed! Enemy attacks...`;
            
            setTimeout(() => {
                combatState.enemyRoll = rollD20();
                combatState.message = `Enemy rolled a ${combatState.enemyRoll}!`;
                
                setTimeout(() => {
                    if (combatState.enemyRoll > 10) {
                        playerHealth--;
                        updateHUD();
                        combatState.message = `Enemy hit you! -1 HP`;
                        
                        if (playerHealth <= 0) {
                            setTimeout(() => {
                                gameState = 'gameOver';
                                combatState.active = false;
                            }, 1500);
                        } else {
                            setTimeout(() => {
                                combatState.phase = 'choose';
                                combatState.message = 'Choose your action!';
                            }, 1500);
                        }
                    } else {
                        combatState.message = `Enemy missed!`;
                        setTimeout(() => {
                            combatState.phase = 'choose';
                            combatState.message = 'Choose your action!';
                        }, 1500);
                    }
                }, 1000);
            }, 1000);
        }
    }, 1000);
}

// Move player
function movePlayer(dx, dy) {
    const now = Date.now();
    if (now - lastMoveTime < MOVE_DELAY) return;
    
    const newX = player.x + dx;
    const newY = player.y + dy;
    
    if (canMoveTo(newX, newY)) {
        // Store previous position for flee
        player.prevX = player.x;
        player.prevY = player.y;
        
        // Add trail marker at previous position
        TrailSystem.addTrail(player.x, player.y);
        
        player.x = newX;
        player.y = newY;
        lastMoveTime = now;
        
        // Check for interactions
        const tile = maze[newY][newX];
        if (tile === TILES.CHEST) {
            score += 10;
            maze[newY][newX] = TILES.EMPTY;
            
            // Check and save high score
            if (StorageManager.isNewHighScore(score, highScore)) {
                highScore = score;
                StorageManager.saveHighScore(highScore);
                // Trigger confetti on new high score
                ConfettiSystem.triggerConfetti();
            }
            
            updateHUD();
            checkWinCondition();
        } else if (tile === TILES.ENEMY) {
            // Start combat!
            startCombat(newX, newY);
        } else if (tile === TILES.NPC) {
            showMessage("NPC: Welcome, brave adventurer!");
            setTimeout(() => showMessage(""), 2000);
        }
    }
}



// Check win condition
function checkWinCondition() {
    let chestsRemaining = 0;
    for (let y = 0; y < MAZE_HEIGHT; y++) {
        for (let x = 0; x < MAZE_WIDTH; x++) {
            if (maze[y][x] === TILES.CHEST) chestsRemaining++;
        }
    }
    
    if (chestsRemaining === 0) {
        gameState = 'gameOver';
        showMessage("Victory! All treasures collected! Press SPACE to restart", "victory");
    }
}

// Draw game
function draw() {
    // Clear canvas
    ctx.fillStyle = '#0f0f0f';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Draw maze
    for (let y = 0; y < MAZE_HEIGHT; y++) {
        for (let x = 0; x < MAZE_WIDTH; x++) {
            const tile = maze[y][x];
            const px = x * TILE_SIZE;
            const py = y * TILE_SIZE;
            
            switch (tile) {
                case TILES.WALL:
                    ctx.fillStyle = '#2a2a2a';
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                    ctx.strokeStyle = '#3a3a3a';
                    ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);
                    break;
                case TILES.CHEST:
                    ctx.fillStyle = '#FFD700';
                    ctx.fillRect(px + 10, py + 10, TILE_SIZE - 20, TILE_SIZE - 20);
                    ctx.strokeStyle = '#FFA500';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(px + 10, py + 10, TILE_SIZE - 20, TILE_SIZE - 20);
                    break;
                case TILES.ENEMY:
                    ctx.fillStyle = '#ff4444';
                    ctx.beginPath();
                    ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 3, 0, Math.PI * 2);
                    ctx.fill();
                    // Eyes
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath();
                    ctx.arc(px + TILE_SIZE / 2 - 5, py + TILE_SIZE / 2 - 3, 3, 0, Math.PI * 2);
                    ctx.arc(px + TILE_SIZE / 2 + 5, py + TILE_SIZE / 2 - 3, 3, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                case TILES.NPC:
                    ctx.fillStyle = '#44ff44';
                    ctx.beginPath();
                    ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 3, 0, Math.PI * 2);
                    ctx.fill();
                    // Friendly face
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath();
                    ctx.arc(px + TILE_SIZE / 2 - 5, py + TILE_SIZE / 2 - 3, 2, 0, Math.PI * 2);
                    ctx.arc(px + TILE_SIZE / 2 + 5, py + TILE_SIZE / 2 - 3, 2, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2 + 3, 5, 0, Math.PI);
                    ctx.stroke();
                    break;
            }
        }
    }
    
    // Draw trail effects (before player)
    TrailSystem.drawTrails(ctx);
    
    // Draw player
    const px = player.x * TILE_SIZE;
    const py = player.y * TILE_SIZE;
    
    if (imagesLoaded) {
        ctx.drawImage(kiroImage, px + 5, py + 5, TILE_SIZE - 10, TILE_SIZE - 10);
    } else {
        ctx.fillStyle = '#790ECB';
        ctx.fillRect(px + 5, py + 5, TILE_SIZE - 10, TILE_SIZE - 10);
    }
    
    // Draw confetti (on top of game world, before overlays)
    ConfettiSystem.drawConfetti(ctx);
    
    // Draw start screen overlay
    if (gameState === 'start') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        ctx.fillStyle = '#790ECB';
        ctx.font = 'bold 32px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText('KIRO DUNGEON', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 40);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '16px Courier New';
        ctx.fillText('Arrow Keys: Move', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 10);
        ctx.fillText('Walk into enemies to fight!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 35);
        ctx.fillText('Collect all chests to win!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 70);
    }
    
    // Draw combat screen overlay
    if (gameState === 'combat') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        // Title
        ctx.fillStyle = '#ff4444';
        ctx.font = 'bold 36px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText('COMBAT!', CANVAS_WIDTH / 2, 100);
        
        // Enemy
        ctx.fillStyle = '#ff4444';
        ctx.beginPath();
        ctx.arc(CANVAS_WIDTH / 2, 180, 40, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(CANVAS_WIDTH / 2 - 12, 175, 6, 0, Math.PI * 2);
        ctx.arc(CANVAS_WIDTH / 2 + 12, 175, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Message
        ctx.fillStyle = '#ffffff';
        ctx.font = '18px Courier New';
        ctx.fillText(combatState.message, CANVAS_WIDTH / 2, 270);
        
        // Show rolls if active
        if (combatState.playerRoll > 0) {
            ctx.fillStyle = '#790ECB';
            ctx.font = 'bold 24px Courier New';
            ctx.fillText(`Your Roll: ${combatState.playerRoll}`, CANVAS_WIDTH / 2, 320);
        }
        
        if (combatState.enemyRoll > 0) {
            ctx.fillStyle = '#ff4444';
            ctx.font = 'bold 24px Courier New';
            ctx.fillText(`Enemy Roll: ${combatState.enemyRoll}`, CANVAS_WIDTH / 2, 355);
        }
        
        // Action buttons (only during choose phase)
        if (combatState.phase === 'choose') {
            // Attack button
            ctx.fillStyle = '#790ECB';
            ctx.fillRect(CANVAS_WIDTH / 2 - 200, 400, 180, 50);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(CANVAS_WIDTH / 2 - 200, 400, 180, 50);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 20px Courier New';
            ctx.fillText('ATTACK (A)', CANVAS_WIDTH / 2 - 110, 432);
            
            // Flee button
            ctx.fillStyle = '#444444';
            ctx.fillRect(CANVAS_WIDTH / 2 + 20, 400, 180, 50);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(CANVAS_WIDTH / 2 + 20, 400, 180, 50);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 20px Courier New';
            ctx.fillText('FLEE (F)', CANVAS_WIDTH / 2 + 110, 432);
            
            // Instructions
            ctx.fillStyle = '#aaaaaa';
            ctx.font = '14px Courier New';
            ctx.fillText('Attack: Roll > 10 to hit', CANVAS_WIDTH / 2, 490);
            ctx.fillText('Flee: Roll >= 15 to escape', CANVAS_WIDTH / 2, 510);
        }
        
        // Draw combat effects on top of combat overlay (centered on enemy)
        CombatEffects.drawEffects(ctx, true);
    }
    
    // Draw game over screen overlay
    if (gameState === 'gameOver') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        // Check if victory or defeat
        const isVictory = playerHealth > 0;
        
        if (isVictory) {
            ctx.fillStyle = '#44ff44';
            ctx.font = 'bold 40px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText('VICTORY!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60);
            
            ctx.fillStyle = '#ffffff';
            ctx.font = '20px Courier New';
            ctx.fillText('All treasures collected!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
        } else {
            ctx.fillStyle = '#ff4444';
            ctx.font = 'bold 40px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText('YOU DIED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60);
            
            ctx.fillStyle = '#ffffff';
            ctx.font = '20px Courier New';
            ctx.fillText('You were defeated...', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
        }
        
        ctx.fillStyle = '#790ECB';
        ctx.font = 'bold 24px Courier New';
        ctx.fillText(`Final Score: ${score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '18px Courier New';
        ctx.fillText('Play Again?', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 60);
        ctx.fillText('Press SPACE or Click', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 85);
    }
}

// Game loop
function gameLoop() {
    // Update trail markers
    TrailSystem.updateTrails();
    
    // Update combat effects
    CombatEffects.updateEffects();
    
    // Update confetti
    ConfettiSystem.updateConfetti();
    
    draw();
    requestAnimationFrame(gameLoop);
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (gameState === 'start') {
            gameState = 'playing';
            showMessage("");
        } else if (gameState === 'gameOver') {
            initGame();
        }
        return;
    }
    
    // Combat controls
    if (gameState === 'combat') {
        if (e.key === 'a' || e.key === 'A') {
            combatAttack();
        } else if (e.key === 'f' || e.key === 'F') {
            combatFlee();
        }
        return;
    }
    
    if (gameState !== 'playing') return;
    
    // Movement
    if (e.key === 'ArrowUp') {
        e.preventDefault();
        movePlayer(0, -1);
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        movePlayer(0, 1);
    } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        movePlayer(-1, 0);
    } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        movePlayer(1, 0);
    }
});

// Mouse click to start
canvas.addEventListener('click', () => {
    if (gameState === 'start') {
        gameState = 'playing';
        showMessage("");
    } else if (gameState === 'gameOver') {
        initGame();
    }
});

// Initialize and start
initGame();
gameLoop();
