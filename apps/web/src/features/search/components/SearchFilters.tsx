'use client';

import { useState, FormEvent } from 'react';
import {
  Box,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Grid,
  Paper,
  Checkbox,
  FormControlLabel,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  setQuery,
  setFilters,
  setSort,
  setOrder,
} from '../../../store/slices/searchSlice';
import type { GitHubUserType, GitHubSortOption, SortOrder } from '@aladin-test/shared';

interface SearchFiltersProps {
  onSearch: (filters?: {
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
  }) => void;
}

export function SearchFilters({ onSearch }: SearchFiltersProps) {
  const dispatch = useAppDispatch();
  const searchState = useAppSelector((state) => state.search);

  const [localFilters, setLocalFilters] = useState({
    query: searchState.query || '',
    type: searchState.type || '',
    name: searchState.name || '',
    email: searchState.email || '',
    repos: searchState.repos || '',
    location: searchState.location || '',
    language: searchState.language || '',
    created: searchState.created || '',
    followers: searchState.followers || '',
    sponsorable: searchState.sponsorable || false,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    // Redux 상태 업데이트
    dispatch(setQuery(localFilters.query));

    const filters: any = {};
    if (localFilters.type) filters.type = localFilters.type as GitHubUserType;
    if (localFilters.name) filters.name = localFilters.name;
    if (localFilters.email) filters.email = localFilters.email;
    if (localFilters.repos) filters.repos = localFilters.repos;
    if (localFilters.location) filters.location = localFilters.location;
    if (localFilters.language) filters.language = localFilters.language;
    if (localFilters.created) filters.created = localFilters.created;
    if (localFilters.followers) filters.followers = localFilters.followers;
    if (localFilters.sponsorable) filters.sponsorable = true;

    dispatch(setFilters(filters));

    // 필터 값을 직접 전달하여 즉시 검색 실행
    onSearch({
      query: localFilters.query,
      type: localFilters.type || undefined,
      name: localFilters.name || undefined,
      email: localFilters.email || undefined,
      repos: localFilters.repos || undefined,
      location: localFilters.location || undefined,
      language: localFilters.language || undefined,
      created: localFilters.created || undefined,
      followers: localFilters.followers || undefined,
      sponsorable: localFilters.sponsorable || undefined,
      sort: searchState.sort,
      order: searchState.order,
    });
  };

  return (
    <Paper className="p-4 md:p-6 mb-6">
      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* 기본 검색어 */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="검색어"
              value={localFilters.query}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, query: e.target.value })
              }
              placeholder="사용자 이름, 조직명 등"
            />
          </Grid>

          {/* 사용자 또는 조직만 검색 */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>계정 유형</InputLabel>
              <Select
                value={localFilters.type}
                label="계정 유형"
                onChange={(e) =>
                  setLocalFilters({ ...localFilters, type: e.target.value })
                }
              >
                <MenuItem value="">전체</MenuItem>
                <MenuItem value="user">사용자</MenuItem>
                <MenuItem value="org">조직</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* 계정 이름, 성명 또는 메일로 검색 */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="이름/성명"
              value={localFilters.name}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, name: e.target.value })
              }
              placeholder="실명으로 검색"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="이메일"
              value={localFilters.email}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, email: e.target.value })
              }
              placeholder="이메일 주소"
              type="email"
            />
          </Grid>

          {/* 리포지토리 수로 검색 */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="리포지토리 수"
              value={localFilters.repos}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, repos: e.target.value })
              }
              placeholder="예: >10, <100, 10..50"
              helperText="예: >10, <100, 10..50"
            />
          </Grid>

          {/* 위치별 검색 */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="위치"
              value={localFilters.location}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, location: e.target.value })
              }
              placeholder="예: Seoul, Korea"
            />
          </Grid>

          {/* 사용 언어로 검색 */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="주요 언어"
              value={localFilters.language}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, language: e.target.value })
              }
              placeholder="예: JavaScript, TypeScript, Python"
            />
          </Grid>

          {/* 계정 생성 시점별 검색 */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="계정 생성일"
              value={localFilters.created}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, created: e.target.value })
              }
              placeholder="예: >2020-01-01, <2023-12-31"
              helperText="예: >2020-01-01, <2023-12-31"
            />
          </Grid>

          {/* 팔로워 수로 검색 */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="팔로워 수"
              value={localFilters.followers}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, followers: e.target.value })
              }
              placeholder="예: >100, <1000"
              helperText="예: >100, <1000"
            />
          </Grid>

          {/* 후원 가능 여부 */}
          <Grid item xs={12} md={6}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={localFilters.sponsorable}
                  onChange={(e) =>
                    setLocalFilters({
                      ...localFilters,
                      sponsorable: e.target.checked,
                    })
                  }
                />
              }
              label="후원 가능한 계정만"
            />
          </Grid>

          {/* 정렬 옵션 */}
          <Grid item xs={12} md={6}>
            <Box className="flex gap-4">
              <FormControl className="flex-1">
                <InputLabel>정렬 기준</InputLabel>
                <Select
                  value={searchState.sort}
                  label="정렬 기준"
                  onChange={(e) =>
                    dispatch(setSort(e.target.value as GitHubSortOption))
                  }
                >
                  <MenuItem value="default">기본</MenuItem>
                  <MenuItem value="followers">팔로워 수</MenuItem>
                  <MenuItem value="repositories">리포지토리 수</MenuItem>
                  <MenuItem value="joined">가입일</MenuItem>
                </Select>
              </FormControl>

              <FormControl className="flex-1">
                <InputLabel>정렬 순서</InputLabel>
                <Select
                  value={searchState.order}
                  label="정렬 순서"
                  onChange={(e) =>
                    dispatch(setOrder(e.target.value as SortOrder))
                  }
                >
                  <MenuItem value="desc">내림차순</MenuItem>
                  <MenuItem value="asc">오름차순</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Grid>

          {/* 검색 버튼 */}
          <Grid item xs={12}>
            <Button
              type="submit"
              variant="contained"
              size="large"
              startIcon={<SearchIcon />}
              fullWidth
              className="md:w-auto"
            >
              검색
            </Button>
          </Grid>
        </Grid>
      </form>
    </Paper>
  );
}

