'use client';

import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  setLoading,
  setError,
  setResults,
  nextPage,
} from '../../../store/slices/searchSlice';
import { buildGitHubSearchParams } from '@aladin-test/shared';
import type { GitHubUser, GitHubRateLimit } from '@aladin-test/shared';

export function useSearchUsers() {
  const dispatch = useAppDispatch();
  const searchState = useAppSelector((state) => state.search);

  const performSearch = useCallback(async (overrideFilters?: {
    query?: string;
    type?: string;
    name?: string;
    email?: string;
    repos?: string;
    location?: string;
    language?: string;
    created?: string;
    followers?: string;
    sponsorable?: boolean;
    sort?: string;
    order?: 'asc' | 'desc';
  }) => {
    // overrideFilters가 있으면 그것을 사용, 없으면 Redux 상태 사용
    const query = overrideFilters?.query ?? searchState.query;
    const type = overrideFilters?.type ?? searchState.type;
    const name = overrideFilters?.name ?? searchState.name;
    const email = overrideFilters?.email ?? searchState.email;
    const repos = overrideFilters?.repos ?? searchState.repos;
    const location = overrideFilters?.location ?? searchState.location;
    const language = overrideFilters?.language ?? searchState.language;
    const created = overrideFilters?.created ?? searchState.created;
    const followers = overrideFilters?.followers ?? searchState.followers;
    const sponsorable = overrideFilters?.sponsorable ?? searchState.sponsorable;
    const sort = overrideFilters?.sort ?? searchState.sort;
    const order = overrideFilters?.order ?? searchState.order;

    const hasFilters = 
      query ||
      type ||
      name ||
      email ||
      repos ||
      location ||
      language ||
      created ||
      followers ||
      sponsorable;

    if (!hasFilters) {
      return;
    }

    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      const params = buildGitHubSearchParams(
        query || '',
        {
          type: type as any,
          name,
          email,
          repos,
          location,
          language,
          created,
          followers,
          sponsorable,
        },
        sort,
        order,
        1,
        searchState.perPage
      );

      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });

      const response = await fetch(`/api/search/users?${queryParams.toString()}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '검색 중 오류가 발생했습니다');
      }

      const data = await response.json();
      const rateLimit: GitHubRateLimit | null = data.rateLimit || null;

      dispatch(
        setResults({
          users: data.items || [],
          totalCount: data.total_count || 0,
          rateLimit,
          append: false,
        })
      );
    } catch (error) {
      dispatch(
        setError(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다')
      );
    }
  }, [dispatch, searchState]);

  const loadMore = useCallback(async () => {
    if (!searchState.hasMore || searchState.isLoading) {
      return;
    }

    dispatch(setLoading(true));
    dispatch(nextPage());

    try {
      const params = buildGitHubSearchParams(
        searchState.query || '',
        {
          type: searchState.type,
          name: searchState.name,
          email: searchState.email,
          repos: searchState.repos,
          location: searchState.location,
          language: searchState.language,
          created: searchState.created,
          followers: searchState.followers,
          sponsorable: searchState.sponsorable,
        },
        searchState.sort,
        searchState.order,
        searchState.page + 1,
        searchState.perPage
      );

      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });

      const response = await fetch(`/api/search/users?${queryParams.toString()}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '더 불러오는 중 오류가 발생했습니다');
      }

      const data = await response.json();
      const rateLimit: GitHubRateLimit | null = data.rateLimit || null;

      dispatch(
        setResults({
          users: data.items || [],
          totalCount: data.total_count || 0,
          rateLimit,
          append: true,
        })
      );
    } catch (error) {
      dispatch(
        setError(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다')
      );
    }
  }, [dispatch, searchState]);

  return {
    performSearch,
    loadMore,
  };
}

