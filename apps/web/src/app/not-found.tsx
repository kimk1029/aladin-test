import { Box, Typography, Button } from '@mui/material';
import Link from 'next/link';

export default function NotFound() {
  return (
    <Box className="flex flex-col items-center justify-center min-h-screen p-4">
      <Typography variant="h1" className="text-6xl font-bold mb-4">
        404
      </Typography>
      <Typography variant="h5" className="mb-4">
        페이지를 찾을 수 없습니다
      </Typography>
      <Typography variant="body2" color="text.secondary" className="mb-4">
        요청하신 페이지가 존재하지 않습니다
      </Typography>
      <Button component={Link} href="/" variant="contained">
        홈으로 돌아가기
      </Button>
    </Box>
  );
}

