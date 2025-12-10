import { buildGitHubSearchQuery, buildGitHubSearchParams } from '../utils/github-query-builder';
import type { UserSearchFilters } from '../types/github';

describe('buildGitHubSearchQuery', () => {
  it('builds query with base query only', () => {
    const result = buildGitHubSearchQuery('test', {});
    expect(result).toBe('test');
  });

  it('builds query with type filter', () => {
    const filters: UserSearchFilters = { type: 'user' };
    const result = buildGitHubSearchQuery('test', filters);
    expect(result).toBe('test type:user');
  });

  it('builds query with multiple filters', () => {
    const filters: UserSearchFilters = {
      type: 'user',
      location: 'Seoul',
      language: 'JavaScript',
      followers: '>100',
    };
    const result = buildGitHubSearchQuery('test', filters);
    expect(result).toContain('test');
    expect(result).toContain('type:user');
    expect(result).toContain('location:"Seoul"');
    expect(result).toContain('language:JavaScript');
    expect(result).toContain('followers:>100');
  });

  it('builds query with sponsorable filter', () => {
    const filters: UserSearchFilters = { sponsorable: true };
    const result = buildGitHubSearchQuery('test', filters);
    expect(result).toContain('is:sponsorable');
  });
});

describe('buildGitHubSearchParams', () => {
  it('builds params with default values', () => {
    const result = buildGitHubSearchParams('test', {});
    expect(result.q).toBe('test');
    expect(result.sort).toBeUndefined();
    expect(result.order).toBe('desc');
    expect(result.page).toBe(1);
    expect(result.per_page).toBe(30);
  });

  it('builds params with custom values', () => {
    const filters: UserSearchFilters = { type: 'user', location: 'Seoul' };
    const result = buildGitHubSearchParams('test', filters, 'followers', 'asc', 2, 50);
    expect(result.q).toContain('test');
    expect(result.q).toContain('type:user');
    expect(result.q).toContain('location:"Seoul"');
    expect(result.sort).toBe('followers');
    expect(result.order).toBe('asc');
    expect(result.page).toBe(2);
    expect(result.per_page).toBe(50);
  });
});

