# Test Directory

This directory contains all tests for the Kiro Dungeon Crawler game enhancements.

## Structure

- `setup.js` - Test environment setup (mocks for localStorage and Canvas API)
- `*.test.js` - Unit tests for game components
- `*.property.test.js` - Property-based tests using fast-check

## Running Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode
npm run test:watch
```

## Testing Frameworks

- **Vitest**: Fast unit testing framework
- **fast-check**: Property-based testing library

## Test Requirements

- Each property-based test must run minimum 100 iterations
- Each property test must be tagged with: `// Feature: game-enhancements, Property X: [property text]`
- Tests should validate real functionality without mocks where possible
