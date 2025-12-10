import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { UserList } from '../UserList';
import searchReducer from '../../../../store/slices/searchSlice';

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

describe('UserList - 데이터 매핑 및 표시 안전성', () => {
  describe('빈 데이터 처리', () => {
    it('users가 빈 배열일 때 빈 상태 메시지를 표시한다', () => {
      const store = createMockStore({
        users: [],
        isLoading: false,
      });

      const mockOnLoadMore = jest.fn();

      render(
        <Provider store={store}>
          <UserList onLoadMore={mockOnLoadMore} />
        </Provider>
      );

      expect(screen.getByText(/검색 결과가 없습니다/i)).toBeInTheDocument();
    });

    it('에러가 있을 때 에러 메시지를 표시한다', () => {
      const store = createMockStore({
        users: [],
        error: 'API Error',
        isLoading: false,
      });

      const mockOnLoadMore = jest.fn();

      render(
        <Provider store={store}>
          <UserList onLoadMore={mockOnLoadMore} />
        </Provider>
      );

      expect(screen.getByText(/오류가 발생했습니다/i)).toBeInTheDocument();
      expect(screen.getByText('API Error')).toBeInTheDocument();
    });
  });

  describe('데이터 표시 안전성', () => {
    it('users 배열이 있을 때 모든 사용자를 표시한다', () => {
      const store = createMockStore({
        users: [mockUser, { ...mockUser, id: 67890, login: 'testuser2' }],
        totalCount: 2,
        isLoading: false,
      });

      const mockOnLoadMore = jest.fn();

      render(
        <Provider store={store}>
          <UserList onLoadMore={mockOnLoadMore} />
        </Provider>
      );

      expect(screen.getByText('testuser')).toBeInTheDocument();
      expect(screen.getByText('testuser2')).toBeInTheDocument();
    });

    it('totalCount가 올바르게 표시된다', () => {
      const store = createMockStore({
        users: [mockUser],
        totalCount: 1000,
        isLoading: false,
      });

      const mockOnLoadMore = jest.fn();

      render(
        <Provider store={store}>
          <UserList onLoadMore={mockOnLoadMore} />
        </Provider>
      );

      expect(screen.getByText(/1,000/)).toBeInTheDocument();
    });

    it('큰 totalCount는 천 단위 구분자로 표시된다', () => {
      const store = createMockStore({
        users: [mockUser],
        totalCount: 1234567,
        isLoading: false,
      });

      const mockOnLoadMore = jest.fn();

      render(
        <Provider store={store}>
          <UserList onLoadMore={mockOnLoadMore} />
        </Provider>
      );

      expect(screen.getByText(/1,234,567/)).toBeInTheDocument();
    });
  });

  describe('로딩 상태', () => {
    it('로딩 중일 때 스켈레톤을 표시한다', () => {
      const store = createMockStore({
        users: [mockUser],
        isLoading: true,
      });

      const mockOnLoadMore = jest.fn();

      render(
        <Provider store={store}>
          <UserList onLoadMore={mockOnLoadMore} />
        </Provider>
      );

      // 스켈레톤이 여러 개 렌더링되는지 확인
      const skeletons = document.querySelectorAll('[class*="MuiSkeleton"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('로딩 중이고 users가 있을 때 로딩 메시지를 표시한다', () => {
      const store = createMockStore({
        users: [mockUser],
        isLoading: true,
      });

      const mockOnLoadMore = jest.fn();

      render(
        <Provider store={store}>
          <UserList onLoadMore={mockOnLoadMore} />
        </Provider>
      );

      expect(
        screen.getByText(/더 많은 사용자를 불러오는 중/i)
      ).toBeInTheDocument();
    });
  });

  describe('hasMore 상태', () => {
    it('hasMore가 false일 때 완료 메시지를 표시한다', () => {
      const store = createMockStore({
        users: [mockUser],
        hasMore: false,
        isLoading: false,
      });

      const mockOnLoadMore = jest.fn();

      render(
        <Provider store={store}>
          <UserList onLoadMore={mockOnLoadMore} />
        </Provider>
      );

      expect(screen.getByText(/모든 결과를 불러왔습니다/i)).toBeInTheDocument();
    });

    it('hasMore가 true일 때 완료 메시지를 표시하지 않는다', () => {
      const store = createMockStore({
        users: [mockUser],
        hasMore: true,
        isLoading: false,
      });

      const mockOnLoadMore = jest.fn();

      render(
        <Provider store={store}>
          <UserList onLoadMore={mockOnLoadMore} />
        </Provider>
      );

      expect(
        screen.queryByText(/모든 결과를 불러왔습니다/i)
      ).not.toBeInTheDocument();
    });
  });
});

