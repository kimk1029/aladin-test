import { render, screen, waitFor } from '@testing-library/react';
import SearchPageRoute from '../page';
import type { GitHubSearchUsersResponse, GitHubRateLimit } from '@aladin-test/shared';

// Mock fetch
global.fetch = jest.fn();

// Mock SearchPage component
jest.mock('../../features/search/SearchPage', () => ({
  SearchPage: ({ initialData }: { initialData: any }) => (
    <div data-testid="search-page">
      {initialData ? (
        <div data-testid="has-initial-data">
          {initialData.items?.length || 0} users
        </div>
      ) : (
        <div data-testid="no-initial-data">No initial data</div>
      )}
    </div>
  ),
}));

const mockUser = {
  login: 'testuser',
  id: 12345,
  node_id: 'MDQ6VXNlcjEyMzQ1',
  avatar_url: 'https://avatars.githubusercontent.com/u/12345',
  gravatar_id: null,
  url: 'https://api.github.com/users/testuser',
  html_url: 'https://github.com/testuser',
  followers_url: 'https://api.github.com/users/testuser/followers',
  following_url: 'https://api.github.com/users/testuser/following{/other_user}',
  gists_url: 'https://api.github.com/users/testuser/gists{/gist_id}',
  starred_url: 'https://api.github.com/users/testuser/starred{/owner}{/repo}',
  subscriptions_url: 'https://api.github.com/users/testuser/subscriptions',
  organizations_url: 'https://api.github.com/users/testuser/orgs',
  repos_url: 'https://api.github.com/users/testuser/repos',
  events_url: 'https://api.github.com/users/testuser/events{/privacy}',
  received_events_url: 'https://api.github.com/users/testuser/received_events',
  type: 'user' as const,
  site_admin: false,
  name: 'Test User',
  company: 'Test Company',
  blog: 'https://testuser.dev',
  location: 'Seoul',
  email: 'test@example.com',
  hireable: true,
  bio: 'Test bio',
  twitter_username: 'testuser',
  public_repos: 10,
  public_gists: 5,
  followers: 100,
  following: 50,
  created_at: '2020-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
};

describe('SearchPage - SSR/CSR 경계 로직', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NEXT_PUBLIC_BASE_URL = 'http://localhost:3000';
  });

  describe('SSR 로직', () => {
    it('searchParams가 없을 때 initialData는 null이다', async () => {
      const searchParams = {};

      const result = await SearchPageRoute({ searchParams });

      const { container } = render(result);
      expect(screen.getByTestId('no-initial-data')).toBeInTheDocument();
    });

    it('searchParams가 있을 때 SSR로 데이터를 가져온다', async () => {
      const searchParams = {
        q: 'test',
        sort: 'followers',
        order: 'desc',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [mockUser],
          total_count: 1,
          rateLimit: null,
        }),
      });

      const result = await SearchPageRoute({ searchParams });

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/search/users'),
          expect.objectContaining({
            cache: 'no-store',
          })
        );
      });

      const { container } = render(result);
      expect(screen.getByTestId('has-initial-data')).toBeInTheDocument();
      expect(screen.getByText('1 users')).toBeInTheDocument();
    });

    it('SSR fetch 실패 시 initialData는 null이다', async () => {
      const searchParams = {
        q: 'test',
      };

      (global.fetch as jest.Mock).mockRejectedValueOnce(
        new Error('Network error')
      );

      const result = await SearchPageRoute({ searchParams });

      const { container } = render(result);
      expect(screen.getByTestId('no-initial-data')).toBeInTheDocument();
    });

    it('SSR response가 ok가 아닐 때 initialData는 null이다', async () => {
      const searchParams = {
        q: 'test',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      const result = await SearchPageRoute({ searchParams });

      const { container } = render(result);
      expect(screen.getByTestId('no-initial-data')).toBeInTheDocument();
    });
  });

  describe('쿼리 파라미터 처리', () => {
    it('모든 searchParams를 올바르게 처리한다', async () => {
      const searchParams = {
        q: 'test',
        type: 'user',
        name: 'John',
        email: 'test@example.com',
        repos: '>10',
        location: 'Seoul',
        language: 'JavaScript',
        created: '>2020-01-01',
        followers: '>100',
        sponsorable: 'true',
        sort: 'followers',
        order: 'asc',
        page: '2',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [],
          total_count: 0,
          rateLimit: null,
        }),
      });

      await SearchPageRoute({ searchParams });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('q=test'),
        expect.any(Object)
      );
    });
  });
});

