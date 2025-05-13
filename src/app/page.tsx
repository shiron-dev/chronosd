"use client";

import { Button, Typography, Box, Stack, CircularProgress } from '@mui/material';
import { useAuth } from '@/hooks/useAuth';

export default function Home() {
  const { user, loading, error, signInWithGoogle, signOut } = useAuth();

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h5" color="error" gutterBottom>
          エラーが発生しました
        </Typography>
        <Typography color="error" gutterBottom>
          {error.message}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => window.location.reload()}
          sx={{ mt: 2 }}
        >
          再読み込み
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ textAlign: 'center', py: 8 }}>
      <Typography variant="h2" component="h1" gutterBottom>
        chronosd
      </Typography>
      <Typography variant="h5" component="h2" gutterBottom color="text.secondary">
        社内向け予定調整アプリ
      </Typography>
      <Box sx={{ mt: 4 }}>
        {user ? (
          <Stack spacing={2} alignItems="center">
            <Typography variant="body1" gutterBottom>
              ようこそ、{user.displayName || user.email}さん
            </Typography>
            <Button
              variant="contained"
              color="primary"
              href="/events/new"
              size="large"
            >
              新しいイベントを作成
            </Button>
            <Button
              variant="outlined"
              color="primary"
              href="/events"
              size="large"
            >
              イベント一覧
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              onClick={signOut}
              size="large"
            >
              ログアウト
            </Button>
          </Stack>
        ) : (
          <Button
            variant="contained"
            color="primary"
            onClick={signInWithGoogle}
            size="large"
          >
            Googleアカウントでログイン
          </Button>
        )}
      </Box>
    </Box>
  );
}
