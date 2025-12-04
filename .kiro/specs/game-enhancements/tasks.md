# Implementation Plan

- [x] 1. Set up testing infrastructure
  - Install Vitest and fast-check as dev dependencies
  - Create test configuration file
  - Set up test directory structure
  - _Requirements: All (testing foundation)_

- [x] 2. Implement Storage Manager for high score persistence
  - Create StorageManager object with loadHighScore, saveHighScore, and isNewHighScore methods
  - Add try-catch error handling for localStorage operations
  - Add highScore variable to game state
  - Integrate loadHighScore into initGame function
  - Update score handling to check and save high scores
  - Add high score display to HUD
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [ ]* 2.1 Write property test for high score persistence
  - **Property 1: High score persistence**
  - **Validates: Requirements 1.3**

- [ ]* 2.2 Write unit tests for Storage Manager
  - Test saving and loading high scores
  - Test handling of missing localStorage data
  - Test localStorage error scenarios
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 3. Implement Trail Effect System
  - Create trailMarkers array in game state
  - Create TrailSystem object with addTrail, updateTrails, drawTrails, and clearTrails methods
  - Add trail marker creation in movePlayer function
  - Implement trail opacity fade logic with MAX_TRAIL_MARKERS limit
  - Integrate drawTrails into draw function (before player rendering)
  - Add clearTrails to initGame function
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [ ]* 3.1 Write property test for trail creation on movement
  - **Property 3: Trail creation on movement**
  - **Validates: Requirements 2.1**

- [ ]* 3.2 Write property test for trail marker lifecycle
  - **Property 4: Trail marker lifecycle**
  - **Validates: Requirements 2.2, 2.3**

- [ ]* 3.3 Write property test for trail marker limit invariant
  - **Property 5: Trail marker limit invariant**
  - **Validates: Requirements 2.4**

- [ ]* 3.4 Write unit tests for Trail System
  - Test trail marker creation
  - Test trail marker limit enforcement
  - Test trail clearing on game restart
  - _Requirements: 2.1, 2.4, 2.5_

- [x] 4. Implement Combat Effects System
  - Create combatEffects array in game state
  - Create CombatEffects object with createSlashEffect, createMissEffect, updateEffects, and drawEffects methods
  - Add slash effect creation in combatAttack for successful attacks (roll > 10)
  - Add miss effect creation in combatAttack for failed attacks (roll <= 10)
  - Implement effect duration tracking and cleanup
  - Integrate drawEffects into draw function (after player rendering)
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.4_

- [ ]* 4.1 Write property test for slash effect on successful attack
  - **Property 6: Slash effect on successful attack**
  - **Validates: Requirements 3.1, 3.4**

- [ ]* 4.2 Write property test for combat effect lifecycle
  - **Property 7: Combat effect lifecycle**
  - **Validates: Requirements 3.2, 3.3, 4.2, 4.3**

- [ ]* 4.3 Write property test for miss effect on failed attack
  - **Property 8: Miss effect on failed attack**
  - **Validates: Requirements 4.1, 4.4**

- [ ]* 4.4 Write unit tests for Combat Effects System
  - Test slash effect creation on successful attacks
  - Test miss effect creation on failed attacks
  - Test effect cleanup after duration
  - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3_

- [x] 5. Implement Confetti System
  - Create confettiParticles array and confettiStartTime in game state
  - Create ConfettiSystem object with triggerConfetti, updateConfetti, drawConfetti, and clearConfetti methods
  - Implement particle generation with random velocities, colors, and rotation
  - Implement particle physics with gravity and position updates
  - Implement particle cleanup for out-of-bounds and expired particles
  - Add confetti trigger in score update logic when new high score is achieved
  - Integrate drawConfetti into draw function (last, on top of everything)
  - Add clearConfetti to initGame function
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

- [ ]* 5.1 Write property test for confetti trigger on high score
  - **Property 9: Confetti trigger on high score**
  - **Validates: Requirements 5.1**

- [ ]* 5.2 Write property test for confetti particle generation
  - **Property 10: Confetti particle generation**
  - **Validates: Requirements 5.2, 5.3**

- [ ]* 5.3 Write property test for confetti particle physics
  - **Property 11: Confetti particle physics**
  - **Validates: Requirements 5.4, 5.5**

- [ ]* 5.4 Write property test for confetti duration limit
  - **Property 12: Confetti duration limit**
  - **Validates: Requirements 5.6**

- [ ]* 5.5 Write unit tests for Confetti System
  - Test confetti trigger on new high score
  - Test particle count generation
  - Test particle cleanup
  - _Requirements: 5.1, 5.2, 5.5, 5.6_

- [-] 6. Final integration and polish
  - Verify all effects render in correct z-order
  - Test complete game flow with all effects active
  - Verify high score persists across browser sessions
  - Optimize canvas rendering performance
  - Test cross-browser compatibility
  - _Requirements: All_

- [x] 6.1 Write integration tests
  - Test complete game flow with all effects enabled
  - Test high score achievement triggering confetti
  - Test combat sequence with slash/miss effects
  - Test movement with trail rendering
  - _Requirements: All_

- [x] 7. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
