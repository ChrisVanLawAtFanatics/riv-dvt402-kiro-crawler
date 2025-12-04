import { describe, it, expect } from 'vitest';

describe('Test Infrastructure', () => {
  it('should have vitest configured correctly', () => {
    expect(true).toBe(true);
  });

  it('should have localStorage mock available', () => {
    localStorage.setItem('test', 'value');
    expect(localStorage.getItem('test')).toBe('value');
    localStorage.clear();
  });
});
