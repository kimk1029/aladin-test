'use client';

import { Alert, AlertTitle, LinearProgress, Box } from '@mui/material';
import { GitHubRateLimit } from '@aladin-test/shared';

interface RateLimitDisplayProps {
  rateLimit: GitHubRateLimit;
}

export function RateLimitDisplay({ rateLimit }: RateLimitDisplayProps) {
  const percentage = (rateLimit.remaining / rateLimit.limit) * 100;
  const isLow = percentage < 20;

  return (
    <Alert
      severity={isLow ? 'warning' : 'info'}
      className="mb-4"
      icon={false}
    >
      <AlertTitle>API Rate Limit</AlertTitle>
      <Box className="mt-2">
        <Box className="flex justify-between text-sm mb-1">
          <span>
            남은 쿼터: <strong>{rateLimit.remaining}</strong> /{' '}
            {rateLimit.limit}
          </span>
          <span>사용량: {rateLimit.used}</span>
        </Box>
        <LinearProgress
          variant="determinate"
          value={percentage}
          color={isLow ? 'warning' : 'primary'}
        />
      </Box>
    </Alert>
  );
}

