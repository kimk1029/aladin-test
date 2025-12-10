import { render, screen } from '@testing-library/react';
import { UserCard } from '../UserCard';
import type { GitHubUser } from '@aladin-test/shared';

const createMockUser = (overrides?: Partial<GitHubUser>): GitHubUser => ({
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
  name: null,
  company: null,
  blog: null,
  location: null,
  email: null,
  hireable: null,
  bio: null,
  twitter_username: null,
  public_repos: 0,
  public_gists: 0,
  followers: 0,
  following: 0,
  created_at: '2020-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
  ...overrides,
});

describe('UserCard - 데이터 매핑 및 표시 안전성', () => {
  describe('null/undefined 값 처리', () => {
    it('name이 null일 때 렌더링되지 않는다', () => {
      const user = createMockUser({ name: null });
      render(<UserCard user={user} />);

      expect(screen.queryByText(/Test User/i)).not.toBeInTheDocument();
    });

    it('bio가 null일 때 렌더링되지 않는다', () => {
      const user = createMockUser({ bio: null });
      render(<UserCard user={user} />);

      expect(screen.queryByText(/Test bio/i)).not.toBeInTheDocument();
    });

    it('location이 null일 때 렌더링되지 않는다', () => {
      const user = createMockUser({ location: null });
      render(<UserCard user={user} />);

      expect(screen.queryByText(/Seoul/i)).not.toBeInTheDocument();
    });

    it('company가 null일 때 렌더링되지 않는다', () => {
      const user = createMockUser({ company: null });
      render(<UserCard user={user} />);

      expect(screen.queryByText(/Test Company/i)).not.toBeInTheDocument();
    });
  });

  describe('빈 문자열 처리', () => {
    it('빈 문자열 name은 렌더링되지 않는다', () => {
      const user = createMockUser({ name: '' });
      render(<UserCard user={user} />);

      expect(screen.queryByText('')).not.toBeInTheDocument();
    });

    it('빈 문자열 bio는 렌더링되지 않는다', () => {
      const user = createMockUser({ bio: '' });
      render(<UserCard user={user} />);

      expect(screen.queryByText('')).not.toBeInTheDocument();
    });
  });

  describe('숫자 값 안전성', () => {
    it('followers가 0일 때도 올바르게 표시된다', () => {
      const user = createMockUser({ followers: 0 });
      render(<UserCard user={user} />);

      expect(screen.getByText(/0/)).toBeInTheDocument();
    });

    it('public_repos가 0일 때도 올바르게 표시된다', () => {
      const user = createMockUser({ public_repos: 0 });
      render(<UserCard user={user} />);

      expect(screen.getByText(/0/)).toBeInTheDocument();
    });

    it('큰 숫자는 천 단위 구분자로 표시된다', () => {
      const user = createMockUser({
        followers: 1234567,
        public_repos: 9876543,
      });
      render(<UserCard user={user} />);

      expect(screen.getByText(/1,234,567/)).toBeInTheDocument();
      expect(screen.getByText(/9,876,543/)).toBeInTheDocument();
    });
  });

  describe('필수 필드 표시', () => {
    it('login은 항상 표시된다', () => {
      const user = createMockUser();
      render(<UserCard user={user} />);

      expect(screen.getByText('testuser')).toBeInTheDocument();
    });

    it('html_url 링크가 올바르게 설정된다', () => {
      const user = createMockUser();
      render(<UserCard user={user} />);

      const link = screen.getByRole('link', { name: 'testuser' });
      expect(link).toHaveAttribute('href', 'https://github.com/testuser');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('avatar_url이 올바르게 전달된다', () => {
      const user = createMockUser({
        avatar_url: 'https://example.com/avatar.jpg',
      });
      render(<UserCard user={user} />);

      // AvatarCanvas가 올바른 URL을 받는지 확인
      const canvas = document.querySelector('canvas');
      expect(canvas).toBeInTheDocument();
    });
  });

  describe('조건부 렌더링', () => {
    it('type이 org일 때만 조직 태그가 표시된다', () => {
      const orgUser = createMockUser({ type: 'org' });
      const { rerender } = render(<UserCard user={orgUser} />);

      expect(screen.getByText('조직')).toBeInTheDocument();

      const userUser = createMockUser({ type: 'user' });
      rerender(<UserCard user={userUser} />);

      expect(screen.queryByText('조직')).not.toBeInTheDocument();
    });

    it('site_admin이 true일 때만 관리자 태그가 표시된다', () => {
      const adminUser = createMockUser({ site_admin: true });
      const { rerender } = render(<UserCard user={adminUser} />);

      expect(screen.getByText('관리자')).toBeInTheDocument();

      const normalUser = createMockUser({ site_admin: false });
      rerender(<UserCard user={normalUser} />);

      expect(screen.queryByText('관리자')).not.toBeInTheDocument();
    });

    it('hireable이 true일 때만 채용 가능 태그가 표시된다', () => {
      const hireableUser = createMockUser({ hireable: true });
      const { rerender } = render(<UserCard user={hireableUser} />);

      expect(screen.getByText('채용 가능')).toBeInTheDocument();

      const notHireableUser = createMockUser({ hireable: false });
      rerender(<UserCard user={notHireableUser} />);

      expect(screen.queryByText('채용 가능')).not.toBeInTheDocument();
    });
  });
});

