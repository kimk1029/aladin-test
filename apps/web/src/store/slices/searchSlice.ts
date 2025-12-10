import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type {
  UserSearchState,
  UserSearchFilters,
  GitHubSortOption,
  SortOrder,
  GitHubUser,
  GitHubRateLimit,
} from '@aladin-test/shared';

interface SearchState extends UserSearchState {
  users: GitHubUser[];
  totalCount: number;
  isLoading: boolean;
  error: string | null;
  rateLimit: GitHubRateLimit | null;
  hasMore: boolean;
}

const initialState: SearchState = {
  query: '',
  type: undefined,
  name: undefined,
  email: undefined,
  repos: undefined,
  location: undefined,
  language: undefined,
  created: undefined,
  followers: undefined,
  sponsorable: undefined,
  sort: 'default',
  order: 'desc',
  page: 1,
  perPage: 30,
  users: [],
  totalCount: 0,
  isLoading: false,
  error: null,
  rateLimit: null,
  hasMore: false,
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setQuery: (state, action: PayloadAction<string>) => {
      state.query = action.payload;
      state.page = 1;
      state.users = [];
    },
    setFilters: (state, action: PayloadAction<Partial<UserSearchFilters>>) => {
      Object.assign(state, action.payload);
      state.page = 1;
      state.users = [];
    },
    setSort: (state, action: PayloadAction<GitHubSortOption>) => {
      state.sort = action.payload;
      state.page = 1;
      state.users = [];
    },
    setOrder: (state, action: PayloadAction<SortOrder>) => {
      state.order = action.payload;
      state.page = 1;
      state.users = [];
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    setResults: (
      state,
      action: PayloadAction<{
        users: GitHubUser[];
        totalCount: number;
        rateLimit: GitHubRateLimit | null;
        append?: boolean;
      }>
    ) => {
      if (action.payload.append) {
        state.users = [...state.users, ...action.payload.users];
      } else {
        state.users = action.payload.users;
      }
      state.totalCount = action.payload.totalCount;
      state.rateLimit = action.payload.rateLimit;
      state.hasMore =
        state.users.length < action.payload.totalCount &&
        action.payload.users.length === state.perPage;
      state.isLoading = false;
      state.error = null;
    },
    nextPage: (state) => {
      state.page += 1;
    },
    reset: (state) => {
      return initialState;
    },
  },
});

export const {
  setQuery,
  setFilters,
  setSort,
  setOrder,
  setLoading,
  setError,
  setResults,
  nextPage,
  reset,
} = searchSlice.actions;

export default searchSlice.reducer;

