import type { GitHubRateLimit } from '../types/github';

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
  used: number;
  resetTime: Date;
}

export function parseRateLimit(headers: Headers): RateLimitInfo | null {
  const limit = headers.get('x-ratelimit-limit');
  const remaining = headers.get('x-ratelimit-remaining');
  const reset = headers.get('x-ratelimit-reset');
  const used = headers.get('x-ratelimit-used');

  if (!limit || !remaining || !reset || !used) {
    return null;
  }

  return {
    limit: parseInt(limit, 10),
    remaining: parseInt(remaining, 10),
    reset: parseInt(reset, 10),
    used: parseInt(used, 10),
    resetTime: new Date(parseInt(reset, 10) * 1000),
  };
}

export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      // Rate limit exceeded (403)인 경우에만 재시도
      if (
        error instanceof Error &&
        'status' in error &&
        (error as any).status === 403
      ) {
        const delay = initialDelay * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }

      // 다른 에러는 즉시 throw
      throw error;
    }
  }

  throw lastError || new Error('Max retries exceeded');
}

