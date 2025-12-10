import type { UserSearchFilters, GitHubSearchParams } from '../types/github';

export function buildGitHubSearchQuery(
  baseQuery: string,
  filters: UserSearchFilters
): string {
  const queryParts: string[] = [];

  if (baseQuery) {
    queryParts.push(baseQuery);
  }

  if (filters.type) {
    queryParts.push(`type:${filters.type}`);
  }

  if (filters.name) {
    queryParts.push(`"${filters.name}" in:name`);
  }

  if (filters.email) {
    queryParts.push(`"${filters.email}" in:email`);
  }

  if (filters.repos) {
    queryParts.push(`repos:${filters.repos}`);
  }

  if (filters.location) {
    queryParts.push(`location:"${filters.location}"`);
  }

  if (filters.language) {
    queryParts.push(`language:${filters.language}`);
  }

  if (filters.created) {
    queryParts.push(`created:${filters.created}`);
  }

  if (filters.followers) {
    queryParts.push(`followers:${filters.followers}`);
  }

  if (filters.sponsorable !== undefined) {
    queryParts.push(`is:sponsorable`);
  }

  return queryParts.join(' ');
}

export function buildGitHubSearchParams(
  query: string,
  filters: UserSearchFilters,
  sort?: string,
  order: 'asc' | 'desc' = 'desc',
  page: number = 1,
  perPage: number = 30
): GitHubSearchParams {
  const q = buildGitHubSearchQuery(query, filters);

  return {
    q,
    sort: sort === 'default' ? undefined : (sort as any),
    order,
    page,
    per_page: perPage,
  };
}

