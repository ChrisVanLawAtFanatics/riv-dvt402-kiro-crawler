# Design Document

## Overview

This design document outlines the implementation of score persistence and visual effects for the Kiro Dungeon Crawler game. The enhancements include a high score tracking system using browser local storage, and four visual effects: movement trails, combat slash animations, miss indicators, and celebratory confetti. These features will be integrated into the existing vanilla JavaScript game architecture without requiring external dependencies.

## Architecture

### High-Level Structure

The enhancements will integrate into the existing game architecture:

1. **Storage Layer**: New module for local storage operations
2. **Visual Effects System**: Array-based particle and animation management
3. **Game Loop Integration**: Effects rendering within existing `draw()` function
4. **State Management**: Extensions to existing game state object

### Component Interaction

```
Game Loop (gameLoop)
    ↓
Draw Function (draw)
    ↓
    ├─→ Draw Maze
    ├─→ Draw Trail Effects (NEW)
    ├─→ Draw Player
    ├─→ Draw Combat Effects (NEW)
    ├─→ Draw Confetti (NEW)
    └─→ Draw UI Overlays

Game State Updates
    ↓
    ├─→ Score Changes → Check High Score → Trigger Confetti
    ├─→ Player Movement → Add Trail Marker
    └─→ Combat Actions → Trigger Slash/Miss Effects

Local Storage
    ↓
    ├─→ Load High Score (on init)
    └─→ Save High Score (on score update)
```

## Components and Interfaces

### 1. Storage Manager

**Purpose**: Handle all local storage operations for score persistence

**Interface**:
```javascript
const StorageManager = {
    // Load high score from local storage
    loadHighScore: () => number,
    
    // Save high score to local storage
    saveHighScore: (score: number) => void,
    
    // Check if current score is a new high score
    isNewHighScore: (currentScore: number, highScore: number) => boolean
}
```

**Storage Key**: `'kiro-dungeon-high-score'`

### 2. Trail Effect System

**Purpose**: Manage footprint trail markers behind player movement

**Data Structure**:
```javascript
let trailMarkers = []; // Array of trail objects

// Trail marker object
{
    x: number,        // Grid x position
    y: number,        // Grid y position
    opacity: number,  // Current opacity (1.0 to 0.0)
    age: number       // Frames since creation
}
```

**Interface**:
```javascript
const TrailSystem = {
    // Add new trail marker at position
    addTrail: (x: number, y: number) => void,
    
    // Update all trail markers (decrease opacity)
    updateTrails: () => void,
    
    // Render all active trail markers
    drawTrails: (ctx: CanvasRenderingContext2D) => void,
    
    // Clear all trail markers
    clearTrails: () => void
}
```

**Constants**:
- `MAX_TRAIL_MARKERS = 20`
- `TRAIL_FADE_RATE = 0.05` (opacity decrease per frame)
- `TRAIL_COLOR = '#790ECB'` (Kiro purple with alpha)

### 3. Combat Effects System

**Purpose**: Display visual feedback for combat actions

**Data Structure**:
```javascript
let combatEffects = []; // Array of effect objects

// Combat effect object
{
    type: string,     // 'slash' or 'miss'
    x: number,        // Canvas x position
    y: number,        // Canvas y position
    startTime: number,// Timestamp when effect started
    duration: number  // Effect duration in ms
}
```

**Interface**:
```javascript
const CombatEffects = {
    // Create slash effect at position
    createSlashEffect: (x: number, y: number) => void,
    
    // Create miss effect at position
    createMissEffect: (x: number, y: number) => void,
    
    // Update and remove expired effects
    updateEffects: () => void,
    
    // Render all active effects
    drawEffects: (ctx: CanvasRenderingContext2D) => void
}
```

**Constants**:
- `EFFECT_DURATION = 300` (milliseconds)
- `SLASH_COLOR = '#790ECB'`
- `MISS_COLOR = '#ff4444'`

### 4. Confetti System

**Purpose**: Generate and animate celebratory particles for high scores

**Data Structure**:
```javascript
let confettiParticles = []; // Array of particle objects

// Confetti particle object
{
    x: number,        // Canvas x position
    y: number,        // Canvas y position
    vx: number,       // Velocity x
    vy: number,       // Velocity y
    color: string,    // Particle color
    size: number,     // Particle size
    rotation: number, // Current rotation angle
    rotationSpeed: number // Rotation speed
}
```

**Interface**:
```javascript
const ConfettiSystem = {
    // Trigger confetti burst
    triggerConfetti: () => void,
    
    // Update all particles (physics)
    updateConfetti: () => void,
    
    // Render all active particles
    drawConfetti: (ctx: CanvasRenderingContext2D) => void,
    
    // Clear all particles
    clearConfetti: () => void
}
```

**Constants**:
- `CONFETTI_COUNT = 40` (particles per burst)
- `CONFETTI_COLORS = ['#790ECB', '#FFD700', '#44ff44', '#ff4444', '#4444ff']`
- `GRAVITY = 0.3` (pixels per frame squared)
- `MAX_CONFETTI_DURATION = 3000` (milliseconds)

## Data Models

### Extended Game State

```javascript
// Add to existing game state
let highScore = 0;
let trailMarkers = [];
let combatEffects = [];
let confettiParticles = [];
let confettiStartTime = 0;
```

### Local Storage Schema

```javascript
// Stored in localStorage
{
    'kiro-dungeon-high-score': number // Integer score value
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property Reflection

After analyzing all acceptance criteria, several properties can be consolidated:

**Redundancies identified:**
- Properties 3.2, 3.3, 4.2, 4.3 all test effect lifecycle (duration and cleanup) - can be combined into a single comprehensive property
- Properties 2.2 and 2.3 both test trail marker lifecycle - can be combined
- Properties 5.4 and 5.5 both test confetti particle physics and cleanup - can be combined

**Consolidated approach:**
- Combine effect duration and cleanup into single properties per effect type
- Combine trail opacity decrease and removal into single lifecycle property
- Combine confetti physics and boundary cleanup into single physics property

### Correctness Properties

Property 1: High score persistence
*For any* score value that exceeds the current high score, updating the high score should result in the same value being retrievable from local storage
**Validates: Requirements 1.3**

Property 2: Score display completeness
*For any* game state, the rendered UI should contain both the current score and high score values
**Validates: Requirements 1.5**

Property 3: Trail creation on movement
*For any* player movement from position (x1, y1) to position (x2, y2), a trail marker should be created at position (x1, y1)
**Validates: Requirements 2.1**

Property 4: Trail marker lifecycle
*For any* trail marker, its opacity should decrease over time until reaching zero, at which point it should be removed from the rendering queue
**Validates: Requirements 2.2, 2.3**

Property 5: Trail marker limit invariant
*For any* game state during play, the number of active trail markers should never exceed 20
**Validates: Requirements 2.4**

Property 6: Slash effect on successful attack
*For any* combat attack roll greater than 10, a slash effect should be created at the enemy position with purple color (#790ECB)
**Validates: Requirements 3.1, 3.4**

Property 7: Combat effect lifecycle
*For any* combat effect (slash or miss), it should be rendered for exactly 300 milliseconds and then removed from the rendering queue
**Validates: Requirements 3.2, 3.3, 4.2, 4.3**

Property 8: Miss effect on failed attack
*For any* combat attack roll of 10 or less, a miss effect should be created at the enemy position displaying "MISS" in red color
**Validates: Requirements 4.1, 4.4**

Property 9: Confetti trigger on high score
*For any* score update where the new score exceeds the previous high score, a confetti effect should be triggered
**Validates: Requirements 5.1**

Property 10: Confetti particle generation
*For any* confetti burst, the number of particles generated should be between 30 and 50, and each particle should have a random velocity and color assigned
**Validates: Requirements 5.2, 5.3**

Property 11: Confetti particle physics
*For any* confetti particle, gravity should be applied each frame, and particles that fall below the canvas boundary should be removed from the rendering queue
**Validates: Requirements 5.4, 5.5**

Property 12: Confetti duration limit
*For any* confetti effect, all particles should be cleared after a maximum duration of 3 seconds
**Validates: Requirements 5.6**

## Error Handling

### Local Storage Errors

**Scenario**: Local storage is unavailable or quota exceeded

**Handling**:
- Wrap all localStorage operations in try-catch blocks
- Fall back to in-memory high score tracking if storage fails
- Log errors to console for debugging
- Game continues to function without persistence

**Implementation**:
```javascript
try {
    localStorage.setItem('kiro-dungeon-high-score', score);
} catch (e) {
    console.warn('Failed to save high score:', e);
    // Continue with in-memory tracking
}
```

### Visual Effects Performance

**Scenario**: Too many particles causing frame rate drops

**Handling**:
- Enforce strict limits on particle counts (MAX_TRAIL_MARKERS, CONFETTI_COUNT)
- Remove expired effects immediately
- Use efficient rendering (batch operations where possible)

### Edge Cases

1. **First game session**: No high score in storage → Initialize to 0
2. **Score equals high score**: No confetti trigger (only on exceeding)
3. **Rapid movement**: Trail markers capped at 20, oldest removed first
4. **Multiple confetti triggers**: Clear previous confetti before starting new burst

## Testing Strategy

### Unit Testing

We will use **Vitest** as the testing framework for this vanilla JavaScript project. Vitest provides fast, modern testing with ES modules support.

**Test Coverage**:

1. **Storage Manager Tests**
   - Test saving and loading high scores
   - Test handling of missing localStorage data
   - Test localStorage error scenarios

2. **Trail System Tests**
   - Test trail marker creation on movement
   - Test trail marker limit enforcement
   - Test trail clearing on game restart

3. **Combat Effects Tests**
   - Test slash effect creation on successful attacks
   - Test miss effect creation on failed attacks
   - Test effect cleanup after duration

4. **Confetti System Tests**
   - Test confetti trigger on new high score
   - Test particle count generation
   - Test particle cleanup

### Property-Based Testing

We will use **fast-check** for property-based testing in JavaScript. Each property-based test should run a minimum of 100 iterations.

**Property Test Requirements**:
- Each test must be tagged with: `// Feature: game-enhancements, Property X: [property text]`
- Each correctness property must be implemented by a SINGLE property-based test
- Tests should use smart generators that constrain to valid input spaces

**Property Tests to Implement**:

1. **Property 1: High score persistence**
   - Generate random scores
   - Verify round-trip through storage
   - Tag: `// Feature: game-enhancements, Property 1: High score persistence`

2. **Property 3: Trail creation on movement**
   - Generate random movement sequences
   - Verify trail created at each old position
   - Tag: `// Feature: game-enhancements, Property 3: Trail creation on movement`

3. **Property 4: Trail marker lifecycle**
   - Generate random trail markers
   - Simulate frame updates
   - Verify opacity decreases and removal occurs
   - Tag: `// Feature: game-enhancements, Property 4: Trail marker lifecycle`

4. **Property 5: Trail marker limit invariant**
   - Generate random long movement sequences
   - Verify trail count never exceeds 20
   - Tag: `// Feature: game-enhancements, Property 5: Trail marker limit invariant`

5. **Property 6: Slash effect on successful attack**
   - Generate random attack rolls > 10
   - Verify slash effect created with correct properties
   - Tag: `// Feature: game-enhancements, Property 6: Slash effect on successful attack`

6. **Property 7: Combat effect lifecycle**
   - Generate random combat effects
   - Simulate time passage
   - Verify removal after 300ms
   - Tag: `// Feature: game-enhancements, Property 7: Combat effect lifecycle`

7. **Property 8: Miss effect on failed attack**
   - Generate random attack rolls <= 10
   - Verify miss effect created with correct properties
   - Tag: `// Feature: game-enhancements, Property 8: Miss effect on failed attack`

8. **Property 9: Confetti trigger on high score**
   - Generate random score sequences
   - Verify confetti triggers only when exceeding high score
   - Tag: `// Feature: game-enhancements, Property 9: Confetti trigger on high score`

9. **Property 10: Confetti particle generation**
   - Generate random confetti bursts
   - Verify particle count in range [30, 50]
   - Verify all particles have velocity and color
   - Tag: `// Feature: game-enhancements, Property 10: Confetti particle generation`

10. **Property 11: Confetti particle physics**
    - Generate random confetti particles
    - Simulate physics updates
    - Verify gravity applied and boundary cleanup
    - Tag: `// Feature: game-enhancements, Property 11: Confetti particle physics`

11. **Property 12: Confetti duration limit**
    - Generate random confetti effects
    - Simulate time passage beyond 3 seconds
    - Verify all particles cleared
    - Tag: `// Feature: game-enhancements, Property 12: Confetti duration limit`

### Integration Testing

- Test complete game flow with all effects enabled
- Test high score achievement triggering confetti
- Test combat sequence with slash/miss effects
- Test movement with trail rendering

### Manual Testing Checklist

- Visual verification of all effects rendering correctly
- Performance testing with multiple effects active
- Cross-browser testing (Chrome, Firefox, Safari)
- Local storage persistence across browser sessions

## Implementation Notes

### Performance Considerations

1. **Efficient Array Operations**
   - Use array filtering for cleanup instead of splice in loops
   - Batch canvas operations where possible
   - Limit particle counts strictly

2. **Canvas Optimization**
   - Draw effects in correct z-order (trails → maze → player → effects → confetti)
   - Use globalAlpha for opacity instead of rgba calculations
   - Minimize state changes in canvas context

3. **Memory Management**
   - Clear arrays completely on game restart
   - Remove expired effects immediately
   - Avoid memory leaks in animation loops

### Integration Points

1. **Existing movePlayer() function**
   - Add trail marker creation before position update
   - Check for high score after score updates

2. **Existing combatAttack() function**
   - Add slash/miss effect creation based on roll result
   - Trigger effects before message display

3. **Existing draw() function**
   - Add effect rendering calls in correct order
   - Integrate with existing game state checks

4. **Existing initGame() function**
   - Load high score from storage
   - Clear all effect arrays
   - Initialize high score display

### Visual Design Specifications

**Trail Markers**:
- Size: 30x30 pixels (smaller than tile)
- Color: Kiro purple (#790ECB)
- Initial opacity: 0.6
- Fade rate: 0.05 per frame (~1 second lifetime at 60fps)

**Slash Effect**:
- Two diagonal lines forming an "X"
- Line width: 4 pixels
- Color: Kiro purple (#790ECB)
- Size: 40x40 pixels (full tile)
- Animation: Slight rotation during display

**Miss Effect**:
- Text: "MISS"
- Font: Bold 16px Courier New
- Color: Red (#ff4444)
- Position: Centered on enemy tile
- Animation: Slight upward float

**Confetti Particles**:
- Shape: Small rectangles (4x8 pixels)
- Colors: Purple, gold, green, red, blue
- Initial velocity: Random upward and outward
- Rotation: Random spin
- Gravity: 0.3 pixels/frame²

## Dependencies

**None** - All features implemented in vanilla JavaScript using:
- Canvas 2D API (already in use)
- localStorage API (browser built-in)
- requestAnimationFrame (already in use)

## Future Enhancements

Potential additions beyond MVP scope:
- Sound effects for combat and high scores
- Particle trails with multiple colors
- Screen shake on combat hits
- Persistent game history (multiple sessions)
- Leaderboard with multiple high scores
