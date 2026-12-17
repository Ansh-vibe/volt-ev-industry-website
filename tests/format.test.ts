import { describe, expect, it } from 'vitest';
import { formatInr } from '@/lib/types';
import { getApiBaseUrl } from '@/lib/api';

describe('formatInr', () => {
  it('formats with Indian digit grouping', () => {
    expect(formatInr('149999')).toBe('₹1,49,999');
    expect(formatInr(89999)).toBe('₹89,999');
  });
});
describe('getApiBaseUrl', () => {
  it('falls back to localhost in development/test', () => {
    expect(getApiBaseUrl()).toBe('http://localhost:4000');
  });
});
