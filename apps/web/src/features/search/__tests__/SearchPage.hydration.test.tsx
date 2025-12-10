import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { SearchPage } from '../SearchPage';
import searchReducer from '../../../store/slices/searchSlice';
import { setResults } from '../../../store/slices/searchSlice';
import type { GitHubSearchUsersResponse, GitHubRateLimit } from '@aladin-test/shared';

const createMockStore = () => {
  return configureStore({
    reducer: {
      search: searchReducer,
    },
  });
};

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

// Mock useSearchUsers
jest.mock('../hooks/useSearchUsers', () => ({
  useSearchUsers: () => ({
    performSearch: jest.fn(),
    loadMore: jest.fn(),
  }),
}));

describe('SearchPage - SSR/CSR 하이드레이션', () => {
  describe('SSR 데이터 하이드레이션', () => {
    it('initialData가 있으면 Redux에 설정한다', async () => {
      const store = createMockStore();
      const initialData: GitHubSearchUsersResponse & {
        rateLimit?: GitHubRateLimit | null;
      } = {
        items: [mockUser],
        total_count: 1,
        incomplete_results: false,
        rateLimit: {
          limit: 5000,
          remaining: 4999,
          reset: 1609459200,
          used: 1,
        },
      };

      render(
        <Provider store={store}>
          <SearchPage initialData={initialData} />
        </Provider>
      );

      await waitFor(() => {
        const state = store.getState();
        expect(state.search.users).toHaveLength(1);
        expect(state.search.totalCount).toBe(1);
        expect(state.search.rateLimit).toBeTruthy();
      });
    });

    it('initialData가 null이면 Redux를 업데이트하지 않는다', async () => {
      const store = createMockStore();
      const initialState = store.getState().search;

      render(
        <Provider store={store}>
          <SearchPage initialData={null} />
        </Provider>
      );

      await waitFor(() => {
        const state = store.getState();
        expect(state.search.users).toEqual(initialState.users);
        expect(state.search.totalCount).toBe(initialState.totalCount);
      });
    });

    it('initialData가 undefined이면 Redux를 업데이트하지 않는다', async () => {
      const store = createMockStore();
      const initialState = store.getState().search;

      render(
        <Provider store={store}>
          <SearchPage initialData={undefined} />
        </Provider>
      );

      await waitFor(() => {
        const state = store.getState();
        expect(state.search.users).toEqual(initialState.users);
      });
    });
  });

  describe('CSR 경계 로직', () => {
    it('SSR 데이터가 있으면 클라이언트에서 추가 검색이 가능하다', () => {
      const store = createMockStore();
      const initialData: GitHubSearchUsersResponse & {
        rateLimit?: GitHubRateLimit | null;
      } = {
        items: [mockUser],
        total_count: 100,
        incomplete_results: false,
        rateLimit: null,
      };

      render(
        <Provider store={store}>
          <SearchPage initialData={initialData} />
        </Provider>
      );

      // 검색 필터가 렌더링되는지 확인 (CSR 기능)
      expect(screen.getByText(/GitHub User Search/i)).toBeInTheDocument();
    });
  });
});

