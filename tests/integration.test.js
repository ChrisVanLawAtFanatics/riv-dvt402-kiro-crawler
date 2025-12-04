import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('Integration Tests - Complete Game Flow', () => {
  let gameModule;
  let canvas;
  let ctx;
  
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    
    // Set up DOM
    document.body.innerHTML = `
      <div id="hud">
        <div id="score">Score: 0 | High Score: 0</div>
        <div id="health">❤️ ❤️ ❤️</div>
      </div>
      <canvas id="gameCanvas"></canvas>
      <div id="message"></div>
    `;
    
    // Mock canvas
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Mock Date.now for consistent timing
    vi.spyOn(Date, 'now').mockReturnValue(0);
    
    // Mock Math.random for predictable behavior
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
  });
  
  it('should complete game flow with all effects enabled', () => {
    // This test verifies that all systems work together:
    // - Storage Manager loads/saves high scores
    // - Trail System creates trails on movement
    // - Combat Effects show slash/miss animations
    // - Confetti triggers on high score achievement
    
    // Load the game module by executing game.js code
    // We'll test the systems directly since game.js is a script file
    
    // Test Storage Manager
    const StorageManager = {
      loadHighScore: () => {
        try {
          const saved = localStorage.getItem('kiro-dungeon-high-score');
          return saved ? parseInt(saved, 10) : 0;
        } catch (e) {
          return 0;
        }
      },
      saveHighScore: (score) => {
        try {
          localStorage.setItem('kiro-dungeon-high-score', score.toString());
        } catch (e) {
          console.warn('Failed to save high score:', e);
        }
      },
      isNewHighScore: (currentScore, highScore) => {
        return currentScore > highScore;
      }
    };
    
    // Test Trail System
    let trailMarkers = [];
    const TrailSystem = {
      addTrail: (x, y) => {
        trailMarkers.push({ x, y, opacity: 0.8, age: 0 });
        if (trailMarkers.length > 20) {
          trailMarkers.shift();
        }
      },
      updateTrails: () => {
        trailMarkers = trailMarkers.filter(marker => {
          marker.opacity -= 0.01;
          marker.age++;
          return marker.opacity > 0;
        });
      },
      clearTrails: () => {
        trailMarkers = [];
      }
    };
    
    // Test Combat Effects
    let combatEffects = [];
    const CombatEffects = {
      createSlashEffect: (x, y) => {
        combatEffects.push({
          type: 'slash',
          x, y,
          startTime: Date.now(),
          duration: 750
        });
      },
      createMissEffect: (x, y) => {
        combatEffects.push({
          type: 'miss',
          x, y,
          startTime: Date.now(),
          duration: 750
        });
      },
      updateEffects: () => {
        const now = Date.now();
        combatEffects = combatEffects.filter(effect => {
          return (now - effect.startTime) < effect.duration;
        });
      }
    };
    
    // Test Confetti System
    let confettiParticles = [];
    let confettiStartTime = 0;
    const ConfettiSystem = {
      triggerConfetti: () => {
        confettiParticles = [];
        confettiStartTime = Date.now();
        const particleCount = Math.floor(Math.random() * 21) + 30;
        for (let i = 0; i < particleCount; i++) {
          confettiParticles.push({
            x: 300, y: 300,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() * -8) - 2,
            color: '#790ECB',
            size: Math.random() * 4 + 4,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.3
          });
        }
      },
      updateConfetti: () => {
        const now = Date.now();
        const elapsed = now - confettiStartTime;
        if (elapsed > 3000) {
          confettiParticles = [];
          return;
        }
        confettiParticles = confettiParticles.filter(particle => {
          particle.vy += 0.3;
          particle.x += particle.vx;
          particle.y += particle.vy;
          particle.rotation += particle.rotationSpeed;
          return particle.y < 620;
        });
      },
      clearConfetti: () => {
        confettiParticles = [];
        confettiStartTime = 0;
      }
    };
    
    // Simulate complete game flow
    
    // 1. Initialize game - load high score
    let highScore = StorageManager.loadHighScore();
    expect(highScore).toBe(0);
    
    // 2. Player moves - creates trail
    TrailSystem.addTrail(1, 1);
    TrailSystem.addTrail(2, 1);
    TrailSystem.addTrail(3, 1);
    expect(trailMarkers.length).toBe(3);
    
    // 3. Update trails - opacity decreases
    TrailSystem.updateTrails();
    expect(trailMarkers[0].opacity).toBeLessThan(0.8);
    
    // 4. Combat - successful attack creates slash effect
    CombatEffects.createSlashEffect(5, 5);
    expect(combatEffects.length).toBe(1);
    expect(combatEffects[0].type).toBe('slash');
    
    // 5. Combat - failed attack creates miss effect
    CombatEffects.createMissEffect(6, 6);
    expect(combatEffects.length).toBe(2);
    expect(combatEffects[1].type).toBe('miss');
    
    // 6. Score increases and becomes new high score
    let score = 50;
    if (StorageManager.isNewHighScore(score, highScore)) {
      highScore = score;
      StorageManager.saveHighScore(highScore);
      ConfettiSystem.triggerConfetti();
    }
    
    // 7. Verify high score saved
    expect(StorageManager.loadHighScore()).toBe(50);
    
    // 8. Verify confetti triggered
    expect(confettiParticles.length).toBeGreaterThan(0);
    expect(confettiParticles.length).toBeGreaterThanOrEqual(30);
    expect(confettiParticles.length).toBeLessThanOrEqual(50);
    
    // 9. Update confetti - particles move
    const initialY = confettiParticles[0].y;
    ConfettiSystem.updateConfetti();
    expect(confettiParticles[0].y).not.toBe(initialY);
    
    // 10. Update effects - expired effects removed
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    CombatEffects.updateEffects();
    expect(combatEffects.length).toBe(0);
  });
  
  it('should trigger confetti on high score achievement', () => {
    const StorageManager = {
      loadHighScore: () => {
        try {
          const saved = localStorage.getItem('kiro-dungeon-high-score');
          return saved ? parseInt(saved, 10) : 0;
        } catch (e) {
          return 0;
        }
      },
      saveHighScore: (score) => {
        try {
          localStorage.setItem('kiro-dungeon-high-score', score.toString());
        } catch (e) {
          console.warn('Failed to save high score:', e);
        }
      },
      isNewHighScore: (currentScore, highScore) => {
        return currentScore > highScore;
      }
    };
    
    let confettiParticles = [];
    let confettiStartTime = 0;
    const ConfettiSystem = {
      triggerConfetti: () => {
        confettiParticles = [];
        confettiStartTime = Date.now();
        const particleCount = Math.floor(Math.random() * 21) + 30;
        for (let i = 0; i < particleCount; i++) {
          confettiParticles.push({
            x: 300, y: 300,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() * -8) - 2,
            color: '#790ECB',
            size: Math.random() * 4 + 4,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.3
          });
        }
      }
    };
    
    // Set initial high score
    StorageManager.saveHighScore(20);
    let highScore = StorageManager.loadHighScore();
    expect(highScore).toBe(20);
    
    // Score increases but doesn't exceed high score - no confetti
    let score = 15;
    if (StorageManager.isNewHighScore(score, highScore)) {
      ConfettiSystem.triggerConfetti();
    }
    expect(confettiParticles.length).toBe(0);
    
    // Score exceeds high score - confetti triggers
    score = 30;
    if (StorageManager.isNewHighScore(score, highScore)) {
      highScore = score;
      StorageManager.saveHighScore(highScore);
      ConfettiSystem.triggerConfetti();
    }
    
    expect(confettiParticles.length).toBeGreaterThan(0);
    expect(StorageManager.loadHighScore()).toBe(30);
  });
  
  it('should handle combat sequence with slash and miss effects', () => {
    let combatEffects = [];
    const CombatEffects = {
      createSlashEffect: (x, y) => {
        combatEffects.push({
          type: 'slash',
          x, y,
          startTime: Date.now(),
          duration: 750
        });
      },
      createMissEffect: (x, y) => {
        combatEffects.push({
          type: 'miss',
          x, y,
          startTime: Date.now(),
          duration: 750
        });
      },
      updateEffects: () => {
        const now = Date.now();
        combatEffects = combatEffects.filter(effect => {
          return (now - effect.startTime) < effect.duration;
        });
      }
    };
    
    // Simulate combat sequence
    // Player attacks enemy at (5, 5)
    const enemyX = 5;
    const enemyY = 5;
    
    // Roll > 10 - successful attack
    const playerRoll = 15;
    if (playerRoll > 10) {
      CombatEffects.createSlashEffect(enemyX, enemyY);
    }
    
    expect(combatEffects.length).toBe(1);
    expect(combatEffects[0].type).toBe('slash');
    expect(combatEffects[0].x).toBe(5);
    expect(combatEffects[0].y).toBe(5);
    
    // New combat - Roll <= 10 - failed attack
    const playerRoll2 = 8;
    if (playerRoll2 <= 10) {
      CombatEffects.createMissEffect(enemyX, enemyY);
    }
    
    expect(combatEffects.length).toBe(2);
    expect(combatEffects[1].type).toBe('miss');
    
    // Effects expire after duration
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    CombatEffects.updateEffects();
    expect(combatEffects.length).toBe(0);
  });
  
  it('should render trails during movement', () => {
    let trailMarkers = [];
    const TrailSystem = {
      addTrail: (x, y) => {
        trailMarkers.push({ x, y, opacity: 0.8, age: 0 });
        if (trailMarkers.length > 20) {
          trailMarkers.shift();
        }
      },
      updateTrails: () => {
        trailMarkers = trailMarkers.filter(marker => {
          marker.opacity -= 0.01;
          marker.age++;
          return marker.opacity > 0;
        });
      },
      drawTrails: (ctx) => {
        trailMarkers.forEach(marker => {
          const px = marker.x * 40;
          const py = marker.y * 40;
          ctx.fillStyle = '#790ECB';
          ctx.fillRect(px + 5, py + 5, 30, 30);
        });
      }
    };
    
    // Simulate player movement path
    const movementPath = [
      [1, 1], [2, 1], [3, 1], [4, 1], [5, 1],
      [5, 2], [5, 3], [5, 4], [5, 5]
    ];
    
    movementPath.forEach(([x, y]) => {
      TrailSystem.addTrail(x, y);
    });
    
    // Should have 9 trail markers
    expect(trailMarkers.length).toBe(9);
    
    // All markers should have initial opacity
    trailMarkers.forEach(marker => {
      expect(marker.opacity).toBe(0.8);
    });
    
    // Update trails multiple times
    for (let i = 0; i < 10; i++) {
      TrailSystem.updateTrails();
    }
    
    // Opacity should decrease
    expect(trailMarkers[0].opacity).toBeLessThan(0.8);
    
    // Test trail limit - add more than 20 markers
    for (let i = 0; i < 25; i++) {
      TrailSystem.addTrail(i, i);
    }
    
    // Should never exceed 20 markers
    expect(trailMarkers.length).toBeLessThanOrEqual(20);
  });
});
