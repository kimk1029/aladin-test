import searchReducer, {
  setQuery,
  setFilters,
  setSort,
  setOrder,
  setLoading,
  setError,
  setResults,
  nextPage,
  reset,
} from '../searchSlice';
import type { GitHubUser, GitHubRateLimit } from '@aladin-test/shared';

const mockUser: GitHubUser = {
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
  type: 'user',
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

const mockRateLimit: GitHubRateLimit = {
  limit: 5000,
  remaining: 4999,
  reset: 1609459200,
  used: 1,
};

describe('searchSlice', () => {
  describe('검색 쿼리 로직', () => {
    it('setQuery는 쿼리를 설정하고 페이지를 리셋한다', () => {
      const state = searchReducer(
        {
          ...searchReducer(undefined, { type: 'unknown' }),
          page: 3,
          users: [mockUser],
        },
        setQuery('test query')
      );

      expect(state.query).toBe('test query');
      expect(state.page).toBe(1);
      expect(state.users).toEqual([]);
    });

    it('setFilters는 필터를 설정하고 페이지를 리셋한다', () => {
      const state = searchReducer(
        {
          ...searchReducer(undefined, { type: 'unknown' }),
          page: 2,
          users: [mockUser],
        },
        setFilters({ type: 'user', location: 'Seoul' })
      );

      expect(state.type).toBe('user');
      expect(state.location).toBe('Seoul');
      expect(state.page).toBe(1);
      expect(state.users).toEqual([]);
    });
  });

  describe('정렬 로직', () => {
    it('setSort는 정렬 옵션을 설정하고 페이지를 리셋한다', () => {
      const state = searchReducer(
        {
          ...searchReducer(undefined, { type: 'unknown' }),
          page: 5,
          users: [mockUser],
        },
        setSort('followers')
      );

      expect(state.sort).toBe('followers');
      expect(state.page).toBe(1);
      expect(state.users).toEqual([]);
    });

    it('setOrder는 정렬 순서를 설정하고 페이지를 리셋한다', () => {
      const state = searchReducer(
        {
          ...searchReducer(undefined, { type: 'unknown' }),
          page: 3,
          users: [mockUser],
        },
        setOrder('asc')
      );

      expect(state.order).toBe('asc');
      expect(state.page).toBe(1);
      expect(state.users).toEqual([]);
    });
  });

  describe('페이징 로직', () => {
    it('nextPage는 페이지를 증가시킨다', () => {
      const initialState = searchReducer(undefined, { type: 'unknown' });
      const state = searchReducer(initialState, nextPage());

      expect(state.page).toBe(2);
    });

    it('setResults는 append가 false일 때 사용자를 교체한다', () => {
      const initialState = searchReducer(undefined, { type: 'unknown' });
      const state = searchReducer(
        initialState,
        setResults({
          users: [mockUser],
          totalCount: 1,
          rateLimit: mockRateLimit,
          append: false,
        })
      );

      expect(state.users).toEqual([mockUser]);
      expect(state.totalCount).toBe(1);
      expect(state.hasMore).toBe(false);
    });

    it('setResults는 append가 true일 때 사용자를 추가한다', () => {
      const initialState = searchReducer(
        {
          ...searchReducer(undefined, { type: 'unknown' }),
          users: [mockUser],
          perPage: 30,
        },
        setResults({
          users: [{ ...mockUser, id: 67890, login: 'testuser2' }],
          totalCount: 100,
          rateLimit: mockRateLimit,
          append: true,
        })
      );

      expect(initialState.users.length).toBe(2);
      expect(initialState.totalCount).toBe(100);
      expect(initialState.hasMore).toBe(true);
    });

    it('setResults는 hasMore를 올바르게 계산한다', () => {
      const state1 = searchReducer(
        {
          ...searchReducer(undefined, { type: 'unknown' }),
          perPage: 30,
        },
        setResults({
          users: Array.from({ length: 30 }, (_, i) => ({
            ...mockUser,
            id: i,
          })),
          totalCount: 100,
          rateLimit: mockRateLimit,
          append: false,
        })
      );

      expect(state1.hasMore).toBe(true);

      const state2 = searchReducer(
        state1,
        setResults({
          users: Array.from({ length: 30 }, (_, i) => ({
            ...mockUser,
            id: i + 30,
          })),
          totalCount: 60,
          rateLimit: mockRateLimit,
          append: true,
        })
      );

      expect(state2.hasMore).toBe(false);
    });
  });

  describe('로딩 및 에러 상태', () => {
    it('setLoading은 로딩 상태를 설정한다', () => {
      const state = searchReducer(
        searchReducer(undefined, { type: 'unknown' }),
        setLoading(true)
      );

      expect(state.isLoading).toBe(true);
    });

    it('setError는 에러를 설정하고 로딩을 false로 만든다', () => {
      const state = searchReducer(
        {
          ...searchReducer(undefined, { type: 'unknown' }),
          isLoading: true,
        },
        setError('Test error')
      );

      expect(state.error).toBe('Test error');
      expect(state.isLoading).toBe(false);
    });
  });

  describe('리셋 로직', () => {
    it('reset은 초기 상태로 돌아간다', () => {
      const modifiedState = searchReducer(
        {
          ...searchReducer(undefined, { type: 'unknown' }),
          query: 'test',
          page: 5,
          users: [mockUser],
          totalCount: 100,
        },
        reset()
      );

      expect(modifiedState.query).toBe('');
      expect(modifiedState.page).toBe(1);
      expect(modifiedState.users).toEqual([]);
      expect(modifiedState.totalCount).toBe(0);
    });
  });
});

