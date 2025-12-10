export type GitHubUserType = 'user' | 'org';

export type GitHubSortOption = 'default' | 'followers' | 'repositories' | 'joined';

export type SortOrder = 'asc' | 'desc';

export interface GitHubUser {
  login: string;
  id: number;
  node_id: string;
  avatar_url: string;
  gravatar_id: string | null;
  url: string;
  html_url: string;
  followers_url: string;
  following_url: string;
  gists_url: string;
  starred_url: string;
  subscriptions_url: string;
  organizations_url: string;
  repos_url: string;
  events_url: string;
  received_events_url: string;
  type: GitHubUserType;
  site_admin: boolean;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  email: string | null;
  hireable: boolean | null;
  bio: string | null;
  twitter_username: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubSearchUsersResponse {
  total_count: number;
  incomplete_results: boolean;
  items: GitHubUser[];
}

export interface GitHubRateLimit {
  limit: number;
  remaining: number;
  reset: number;
  used: number;
}

export interface GitHubSearchParams {
  q: string;
  sort?: GitHubSortOption;
  order?: SortOrder;
  per_page?: number;
  page?: number;
}

export interface UserSearchFilters {
  type?: GitHubUserType;
  name?: string;
  email?: string;
  repos?: string; // 예: ">10", "<100", "10..50"
  location?: string;
  language?: string;
  created?: string; // 예: ">2020-01-01", "<2023-12-31"
  followers?: string; // 예: ">100", "<1000"
  sponsorable?: boolean;
}

export interface UserSearchState extends UserSearchFilters {
  query?: string;
  sort: GitHubSortOption;
  order: SortOrder;
  page: number;
  perPage: number;
}

