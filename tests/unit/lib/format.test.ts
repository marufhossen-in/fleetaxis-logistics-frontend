import { describe, expect, it } from 'vitest';

import {
  clamp,
  formatCurrency,
  formatDistance,
  formatDuration,
  formatNumber,
  formatPercent,
  formatSpeed,
  initials,
} from '@/lib/format';

describe('formatDistance', () => {
  it('formats sub-kilometre distances in metres', () => {
    expect(formatDistance(0.5)).toBe('500 m');
    expect(formatDistance(0.03)).toBe('30 m');
  });
  it('formats kilometre distances to one decimal', () => {
    expect(formatDistance(1.5)).toBe('1.5 km');
    expect(formatDistance(12.34)).toBe('12.3 km');
  });
});

describe('formatSpeed', () => {
  it('appends km/h', () => {
    expect(formatSpeed(58)).toBe('58 km/h');
    expect(formatSpeed(0)).toBe('0 km/h');
  });
});

describe('formatDuration', () => {
  it('handles zero and negative inputs', () => {
    expect(formatDuration(0)).toBe('0 min');
    expect(formatDuration(-5)).toBe('0 min');
  });
  it('formats minutes under an hour', () => {
    expect(formatDuration(30)).toBe('30 min');
    expect(formatDuration(45.4)).toBe('45 min');
  });
  it('formats whole hours', () => {
    expect(formatDuration(60)).toBe('1h');
    expect(formatDuration(120)).toBe('2h');
  });
  it('formats hours with remaining minutes', () => {
    expect(formatDuration(90)).toBe('1h 30m');
    expect(formatDuration(125)).toBe('2h 5m');
  });
});

describe('formatNumber / formatCurrency / formatPercent', () => {
  it('formats thousands separators', () => {
    expect(formatNumber(1284)).toBe('1,284');
  });
  it('formats currency with no decimals by default', () => {
    expect(formatCurrency(149)).toBe('$149');
    expect(formatCurrency(149, 'EUR')).toBe('€149');
  });
  it('formats percentages', () => {
    expect(formatPercent(96.4)).toBe('96.4%');
    expect(formatPercent(96, 0)).toBe('96%');
  });
});

describe('initials', () => {
  it('returns the first letter of the first two words', () => {
    expect(initials('Marcus Reyes')).toBe('MR');
    expect(initials('diego sanchez')).toBe('DS');
  });
  it('handles a single name', () => {
    expect(initials('Aaliyah')).toBe('A');
  });
  it('is resilient to extra whitespace', () => {
    expect(initials('  Priya   Nair  ')).toBe('PN');
  });
});

describe('clamp', () => {
  it('clamps within bounds', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });
});
