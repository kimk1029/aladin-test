'use client';

import { useEffect } from 'react';
import { Box, Button, Typography } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Box className="flex flex-col items-center justify-center min-h-screen p-4">
      <ErrorOutlineIcon className="text-6xl text-red-500 mb-4" />
      <Typography variant="h5" className="mb-2">
        오류가 발생했습니다
      </Typography>
      <Typography variant="body2" color="text.secondary" className="mb-4 text-center">
        {error.message || '알 수 없는 오류가 발생했습니다'}
      </Typography>
      <Button variant="contained" onClick={reset}>
        다시 시도
      </Button>
    </Box>
  );
}

