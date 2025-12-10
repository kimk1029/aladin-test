'use client';

import { useEffect } from 'react';
import { Container, Box, Typography } from '@mui/material';
import { SearchFilters } from './components/SearchFilters';
import { UserList } from './components/UserList';
import { RateLimitDisplay } from './components/RateLimitDisplay';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { useSearchUsers } from './hooks/useSearchUsers';
import { setResults } from '../../store/slices/searchSlice';
import type { GitHubSearchUsersResponse, GitHubRateLimit } from '@aladin-test/shared';

interface SearchPageProps {
  initialData?: GitHubSearchUsersResponse & { rateLimit?: GitHubRateLimit | null } | null;
}

export function SearchPage({ initialData }: SearchPageProps) {
  const dispatch = useAppDispatch();
  const { rateLimit } = useAppSelector((state) => state.search);
  const { performSearch, loadMore } = useSearchUsers();

  useEffect(() => {
    // SSR로 받은 초기 데이터가 있으면 Redux에 설정
    if (initialData) {
      dispatch(
        setResults({
          users: initialData.items || [],
          totalCount: initialData.total_count || 0,
          rateLimit: initialData.rateLimit || null,
          append: false,
        })
      );
    }
  }, [initialData, dispatch]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        pb: 6,
      }}
    >
      <Container maxWidth="xl" className="py-6 md:py-10">
        {/* 헤더 */}
        <Box className="mb-8 text-center md:text-left">
          <Typography
            variant="h3"
            component="h1"
            className="mb-3 font-bold"
            sx={{
              fontSize: { xs: '2rem', md: '3rem' },
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            GitHub User Search
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{ fontSize: { xs: '1rem', md: '1.25rem' }, fontWeight: 400 }}
          >
            GitHub 사용자를 다양한 조건으로 검색하세요
          </Typography>
        </Box>

        <SearchFilters onSearch={performSearch} />

        {rateLimit && <RateLimitDisplay rateLimit={rateLimit} />}

        <UserList onLoadMore={loadMore} />
      </Container>
    </Box>
  );
}

