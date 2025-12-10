'use client';

import { useEffect, useRef, useCallback } from 'react';
import {
  Box,
  CircularProgress,
  Typography,
  Alert,
  Paper,
  Skeleton,
  Stack,
} from '@mui/material';
import { SearchOff, CheckCircle } from '@mui/icons-material';
import { useAppSelector } from '../../../store/hooks';
import { UserCard } from './UserCard';

interface UserListProps {
  onLoadMore: () => void;
}

function UserCardSkeleton() {
  return (
    <Paper
      elevation={2}
      sx={{
        borderRadius: 2,
        p: 3,
      }}
    >
      <Box className="flex flex-row items-center gap-4">
        <Skeleton
          variant="circular"
          width={80}
          height={80}
          sx={{ flexShrink: 0 }}
        />
        <Box className="flex-1">
          <Box className="flex items-center gap-2 mb-1">
            <Skeleton width={150} height={28} />
            <Skeleton width={60} height={20} />
          </Box>
          <Skeleton width={100} height={20} className="mb-2" />
          <Skeleton width="80%" height={16} className="mb-2" />
          <Skeleton width={120} height={16} />
        </Box>
        <Box
          sx={{
            flexShrink: 0,
            display: 'flex',
            gap: 4,
            alignItems: 'center',
            px: 2,
          }}
        >
          <Box>
            <Skeleton width={60} height={28} className="mb-1" />
            <Skeleton width={50} height={16} />
          </Box>
          <Skeleton width={1} height={40} />
          <Box>
            <Skeleton width={60} height={28} className="mb-1" />
            <Skeleton width={50} height={16} />
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}

export function UserList({ onLoadMore }: UserListProps) {
  const { users, isLoading, error, hasMore, totalCount } = useAppSelector(
    (state) => state.search
  );

  const observerRef = useRef<IntersectionObserver | null>(null);
  const lastUserElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isLoading) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          onLoadMore();
        }
      });

      if (node) observerRef.current.observe(node);
    },
    [isLoading, hasMore, onLoadMore]
  );

  if (error) {
    return (
      <Alert
        severity="error"
        className="mb-6"
        sx={{ borderRadius: 2, fontSize: '0.95rem' }}
      >
        <Typography variant="body1" fontWeight={600}>
          오류가 발생했습니다
        </Typography>
        <Typography variant="body2" className="mt-1">
          {error}
        </Typography>
      </Alert>
    );
  }

  if (users.length === 0 && !isLoading) {
    return (
      <Paper
        elevation={0}
        className="text-center py-16 px-4"
        sx={{
          borderRadius: 3,
          bgcolor: 'background.paper',
          border: '2px dashed',
          borderColor: 'divider',
        }}
      >
        <SearchOff
          sx={{
            fontSize: 64,
            color: 'text.disabled',
            mb: 2,
          }}
        />
        <Typography variant="h5" fontWeight={600} className="mb-2">
          검색 결과가 없습니다
        </Typography>
        <Typography variant="body1" color="text.secondary">
          검색 조건을 변경하거나 다른 키워드로 시도해보세요
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      {/* 결과 통계 */}
      {totalCount > 0 && (
        <Paper
          elevation={0}
          className="mb-6 px-4 py-3"
          sx={{
            borderRadius: 2,
            bgcolor: 'primary.light',
            color: 'primary.contrastText',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <CheckCircle sx={{ fontSize: 20 }} />
            <Typography variant="body1" fontWeight={600}>
              총 <strong>{totalCount.toLocaleString()}</strong>명의 사용자를
              찾았습니다
            </Typography>
          </Stack>
        </Paper>
      )}

      {/* 사용자 리스트 */}
      <Stack spacing={2}>
        {users.map((user, index) => (
          <Box
            key={user.id}
            ref={index === users.length - 1 ? lastUserElementRef : null}
            className="animate-fade-in"
          >
            <UserCard user={user} />
          </Box>
        ))}

        {/* 로딩 스켈레톤 */}
        {isLoading &&
          Array.from({ length: 5 }).map((_, index) => (
            <UserCardSkeleton key={`skeleton-${index}`} />
          ))}
      </Stack>

      {/* 로딩 인디케이터 */}
      {isLoading && users.length > 0 && (
        <Box className="flex justify-center items-center py-8">
          <Stack direction="row" alignItems="center" spacing={2}>
            <CircularProgress size={24} />
            <Typography variant="body2" color="text.secondary">
              더 많은 사용자를 불러오는 중...
            </Typography>
          </Stack>
        </Box>
      )}

      {/* 모든 결과 로드 완료 */}
      {!hasMore && users.length > 0 && (
        <Paper
          elevation={0}
          className="text-center py-6 mt-6"
          sx={{
            borderRadius: 2,
            bgcolor: 'background.default',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <CheckCircle
            sx={{
              fontSize: 32,
              color: 'success.main',
              mb: 1,
            }}
          />
          <Typography variant="body1" color="text.secondary" fontWeight={500}>
            모든 결과를 불러왔습니다
          </Typography>
          <Typography variant="body2" color="text.secondary" className="mt-1">
            {users.length}명의 사용자를 표시 중
          </Typography>
        </Paper>
      )}
    </Box>
  );
}

