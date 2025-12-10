import { renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { useSearchUsers } from '../useSearchUsers';
import searchReducer from '../../../../store/slices/searchSlice';
import * as shared from '@aladin-test/shared';

// Mock fetch
global.fetch = jest.fn();

// Mock buildGitHubSearchParams
jest.mock('@aladin-test/shared', () => ({
  ...jest.requireActual('@aladin-test/shared'),
  buildGitHubSearchParams: jest.fn(),
}));

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      search: searchReducer,
    },
    preloadedState: {
      search: {
        ...searchReducer(undefined, { type: 'unknown' }),
        ...initialState,
      },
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

describe('useSearchUsers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  describe('검색 쿼리 로직', () => {
    it('필터가 없으면 검색을 수행하지 않는다', async () => {
      const store = createMockStore({
        query: '',
        type: undefined,
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <Provider store={store}>{children}</Provider>
      );

      const { result } = renderHook(() => useSearchUsers(), { wrapper });

      await result.current.performSearch();

      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('쿼리가 있으면 검색을 수행한다', async () => {
      const store = createMockStore({
        query: 'test',
        perPage: 30,
      });

      (shared.buildGitHubSearchParams as jest.Mock).mockReturnValue({
        q: 'test',
        page: 1,
        per_page: 30,
      });

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [mockUser],
          total_count: 1,
          rateLimit: null,
        }),
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <Provider store={store}>{children}</Provider>
      );

      const { result } = renderHook(() => useSearchUsers(), { wrapper });

      await result.current.performSearch();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/search/users')
        );
      });
    });
  });

  describe('정렬 로직', () => {
    it('정렬 옵션을 포함하여 검색한다', async () => {
      const store = createMockStore({
        query: 'test',
        sort: 'followers',
        order: 'desc',
        perPage: 30,
      });

      (shared.buildGitHubSearchParams as jest.Mock).mockReturnValue({
        q: 'test',
        sort: 'followers',
        order: 'desc',
        page: 1,
        per_page: 30,
      });

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [mockUser],
          total_count: 1,
          rateLimit: null,
        }),
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <Provider store={store}>{children}</Provider>
      );

      const { result } = renderHook(() => useSearchUsers(), { wrapper });

      await result.current.performSearch();

      expect(shared.buildGitHubSearchParams).toHaveBeenCalledWith(
        'test',
        {},
        'followers',
        'desc',
        1,
        30
      );
    });
  });

  describe('페이징 로직', () => {
    it('loadMore는 다음 페이지를 불러온다', async () => {
      const store = createMockStore({
        query: 'test',
        page: 1,
        hasMore: true,
        isLoading: false,
        perPage: 30,
      });

      (shared.buildGitHubSearchParams as jest.Mock).mockReturnValue({
        q: 'test',
        page: 2,
        per_page: 30,
      });

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [mockUser],
          total_count: 100,
          rateLimit: null,
        }),
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <Provider store={store}>{children}</Provider>
      );

      const { result } = renderHook(() => useSearchUsers(), { wrapper });

      await result.current.loadMore();

      expect(shared.buildGitHubSearchParams).toHaveBeenCalledWith(
        'test',
        {},
        'default',
        'desc',
        2,
        30
      );
    });

    it('hasMore가 false이면 loadMore를 수행하지 않는다', async () => {
      const store = createMockStore({
        query: 'test',
        hasMore: false,
        isLoading: false,
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <Provider store={store}>{children}</Provider>
      );

      const { result } = renderHook(() => useSearchUsers(), { wrapper });

      await result.current.loadMore();

      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('isLoading이 true이면 loadMore를 수행하지 않는다', async () => {
      const store = createMockStore({
        query: 'test',
        hasMore: true,
        isLoading: true,
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <Provider store={store}>{children}</Provider>
      );

      const { result } = renderHook(() => useSearchUsers(), { wrapper });

      await result.current.loadMore();

      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  describe('에러 처리', () => {
    it('API 에러 시 에러 상태를 설정한다', async () => {
      const store = createMockStore({
        query: 'test',
        perPage: 30,
      });

      (shared.buildGitHubSearchParams as jest.Mock).mockReturnValue({
        q: 'test',
        page: 1,
        per_page: 30,
      });

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'API Error' }),
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <Provider store={store}>{children}</Provider>
      );

      const { result } = renderHook(() => useSearchUsers(), { wrapper });

      await result.current.performSearch();

      await waitFor(() => {
        const state = store.getState();
        expect(state.search.error).toBeTruthy();
      });
    });
  });
});

