'use client';

import {
  Paper,
  Typography,
  Box,
  Chip,
  Link,
  Divider,
  Stack,
} from '@mui/material';
import {
  LocationOn,
  Business,
  People,
  Folder,
  OpenInNew,
} from '@mui/icons-material';
import { GitHubUser } from '@aladin-test/shared';
import { AvatarCanvas } from './AvatarCanvas';

interface UserCardProps {
  user: GitHubUser;
}

export function UserCard({ user }: UserCardProps) {
  return (
    <Paper
      elevation={2}
      className="transition-all duration-300 hover:shadow-lg border border-gray-200 dark:border-gray-700"
      sx={{
        borderRadius: 2,
        overflow: 'hidden',
        p: 3,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 3,
        }}
      >
        {/* 아바타 영역 */}
        <Box
          sx={{
            flexShrink: 0,
            borderRadius: '50%',
            border: '3px solid',
            borderColor: 'primary.main',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            p: 0.5,
          }}
        >
          <AvatarCanvas avatarUrl={user.avatar_url} size={80} />
        </Box>

        {/* 사용자 정보 영역 */}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
          }}
        >
          <Box className="flex items-center gap-2 mb-1">
            <Link
              href={user.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                color: 'text.primary',
                fontWeight: 600,
                fontSize: '1.25rem',
                '&:hover': {
                  color: 'primary.main',
                  textDecoration: 'underline',
                },
              }}
            >
              {user.login}
              <OpenInNew sx={{ fontSize: 16 }} />
            </Link>
            {/* 태그 */}
            <Box className="flex gap-1">
              {user.type === 'org' && (
                <Chip
                  label="조직"
                  size="small"
                  color="primary"
                  sx={{ fontSize: '0.7rem', height: 20 }}
                />
              )}
              {user.site_admin && (
                <Chip
                  label="관리자"
                  size="small"
                  color="secondary"
                  sx={{ fontSize: '0.7rem', height: 20 }}
                />
              )}
              {user.hireable && (
                <Chip
                  label="채용 가능"
                  size="small"
                  sx={{
                    fontSize: '0.7rem',
                    height: 20,
                    bgcolor: 'success.light',
                    color: 'success.contrastText',
                  }}
                />
              )}
            </Box>
          </Box>

          {user.name && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 1, fontWeight: 500 }}
            >
              {user.name}
            </Typography>
          )}

          {/* 바이오 */}
          {user.bio && (
            <Typography
              variant="body2"
              color="text.secondary"
              className="line-clamp-1"
              sx={{
                fontSize: '0.875rem',
                mb: 1.5,
              }}
            >
              {user.bio}
            </Typography>
          )}

          {/* 위치 및 회사 정보 */}
          <Stack direction="row" spacing={2} flexWrap="wrap">
            {user.location && (
              <Box className="flex items-center gap-0.5">
                <LocationOn
                  sx={{ fontSize: 16, color: 'text.secondary' }}
                />
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: '0.875rem' }}
                >
                  {user.location}
                </Typography>
              </Box>
            )}
            {user.company && (
              <Box className="flex items-center gap-0.5">
                <Business
                  sx={{ fontSize: 16, color: 'text.secondary' }}
                />
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: '0.875rem' }}
                >
                  {user.company}
                </Typography>
              </Box>
            )}
          </Stack>
        </Box>

        {/* 통계 영역 */}
        <Box
          sx={{
            flexShrink: 0,
            display: 'flex',
            gap: 4,
            alignItems: 'center',
            px: 2,
          }}
        >
          <Box className="text-center">
            <Box className="flex items-center gap-1 mb-0.5">
              <People sx={{ fontSize: 20, color: 'primary.main' }} />
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  fontSize: '1.25rem',
                  color: 'primary.main',
                }}
              >
                {user.followers.toLocaleString()}
              </Typography>
            </Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontSize: '0.75rem' }}
            >
              팔로워
            </Typography>
          </Box>
          <Divider orientation="vertical" flexItem />
          <Box className="text-center">
            <Box className="flex items-center gap-1 mb-0.5">
              <Folder sx={{ fontSize: 20, color: 'secondary.main' }} />
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  fontSize: '1.25rem',
                  color: 'secondary.main',
                }}
              >
                {user.public_repos.toLocaleString()}
              </Typography>
            </Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontSize: '0.75rem' }}
            >
              리포지토리
            </Typography>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}

