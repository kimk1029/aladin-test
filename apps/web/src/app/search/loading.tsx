import { CircularProgress, Box } from '@mui/material';

export default function Loading() {
  return (
    <Box className="flex justify-center items-center min-h-screen">
      <CircularProgress />
    </Box>
  );
}

