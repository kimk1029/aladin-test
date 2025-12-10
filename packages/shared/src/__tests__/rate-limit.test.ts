import { parseRateLimit } from '../utils/rate-limit';

describe('parseRateLimit', () => {
  it('parses rate limit headers correctly', () => {
    const headers = new Headers();
    headers.set('x-ratelimit-limit', '5000');
    headers.set('x-ratelimit-remaining', '4999');
    headers.set('x-ratelimit-reset', '1609459200');
    headers.set('x-ratelimit-used', '1');

    const result = parseRateLimit(headers);

    expect(result).not.toBeNull();
    expect(result?.limit).toBe(5000);
    expect(result?.remaining).toBe(4999);
    expect(result?.reset).toBe(1609459200);
    expect(result?.used).toBe(1);
    expect(result?.resetTime).toBeInstanceOf(Date);
  });

  it('returns null when headers are missing', () => {
    const headers = new Headers();
    const result = parseRateLimit(headers);
    expect(result).toBeNull();
  });

  it('returns null when some headers are missing', () => {
    const headers = new Headers();
    headers.set('x-ratelimit-limit', '5000');
    const result = parseRateLimit(headers);
    expect(result).toBeNull();
  });
});

