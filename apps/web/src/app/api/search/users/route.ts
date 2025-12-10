import { NextRequest, NextResponse } from 'next/server';
import type {
  GitHubSearchUsersResponse,
  GitHubSearchParams,
  GitHubRateLimit,
} from '@aladin-test/shared';
import { parseRateLimit } from '@aladin-test/shared';

const GITHUB_API_BASE = 'https://api.github.com';

async function searchUsers(
  params: GitHubSearchParams,
  token: string
): Promise<{ data: GitHubSearchUsersResponse; rateLimit: GitHubRateLimit | null }> {
  const searchParams = new URLSearchParams();

  searchParams.set('q', params.q);

  if (params.sort) {
    searchParams.set('sort', params.sort);
  }

  if (params.order) {
    searchParams.set('order', params.order);
  }

  if (params.per_page) {
    searchParams.set('per_page', params.per_page.toString());
  }

  if (params.page) {
    searchParams.set('page', params.page.toString());
  }

  const url = `${GITHUB_API_BASE}/search/users?${searchParams.toString()}`;

  const response = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github.v3+json',
      Authorization: `token ${token}`,
      'User-Agent': 'aladin-test',
    },
  });

  const rateLimit = parseRateLimit(response.headers);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `GitHub API error: ${response.status} ${response.statusText} - ${errorText}`
    );
  }

  const data: GitHubSearchUsersResponse = await response.json();

  // 사용자 상세 정보 가져오기 (최대 30명)
  const userDetails = await Promise.all(
    data.items.slice(0, 30).map(async (user) => {
      const userResponse = await fetch(`${GITHUB_API_BASE}/users/${user.login}`, {
        headers: {
          Accept: 'application/vnd.github.v3+json',
          Authorization: `token ${token}`,
          'User-Agent': 'aladin-test',
        },
      });

      if (!userResponse.ok) {
        return user;
      }

      return userResponse.json();
    })
  );

  return {
    data: {
      ...data,
      items: userDetails,
    },
    rateLimit: rateLimit
      ? {
          limit: rateLimit.limit,
          remaining: rateLimit.remaining,
          reset: rateLimit.reset,
          used: rateLimit.used,
        }
      : null,
  };
}

export async function GET(request: NextRequest) {
  try {
    const token = process.env.GITHUB_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: 'GITHUB_TOKEN is not configured' },
        { status: 500 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const q = searchParams.get('q') || '';
    const sort = searchParams.get('sort') || undefined;
    const order = (searchParams.get('order') || 'desc') as 'asc' | 'desc';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = parseInt(searchParams.get('per_page') || '30', 10);

    const params: GitHubSearchParams = {
      q,
      sort: sort as any,
      order,
      page,
      per_page: perPage,
    };

    const { data, rateLimit } = await searchUsers(params, token);

    const response = NextResponse.json({
      ...data,
      rateLimit,
    });

    // Rate limit 정보를 헤더에도 포함
    if (rateLimit) {
      response.headers.set('x-ratelimit-limit', rateLimit.limit.toString());
      response.headers.set('x-ratelimit-remaining', rateLimit.remaining.toString());
      response.headers.set('x-ratelimit-reset', rateLimit.reset.toString());
      response.headers.set('x-ratelimit-used', rateLimit.used.toString());
    }

    return response;
  } catch (error) {
    console.error('Error searching users:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

