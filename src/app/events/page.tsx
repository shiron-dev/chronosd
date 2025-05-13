"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Chip,
  Stack,
  CircularProgress,
} from '@mui/material';
import { useAuth } from '@/hooks/useAuth';
import { useEvent } from '@/hooks/useEvent';
import { Event } from '@/lib/types/event';

export default function EventsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { getEventsByOrganizer, getEventsByParticipant } = useEvent();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      // 主催者としてのイベントと参加者としてのイベントを取得
      const [organizedEvents, participatedEvents] = await Promise.all([
        getEventsByOrganizer(user.uid),
        getEventsByParticipant(user.uid),
      ]);

      // 重複を除去して結合
      const allEvents = [...organizedEvents];
      participatedEvents.forEach(event => {
        if (!allEvents.some(e => e.id === event.id)) {
          allEvents.push(event);
        }
      });

      // 作成日時の降順でソート
      allEvents.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      setEvents(allEvents);
    } catch (err) {
      console.error('Error fetching events:', err);
      setError(err instanceof Error ? err.message : 'イベントの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, [user, getEventsByOrganizer, getEventsByParticipant]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const getStatusColor = (status: Event['status']) => {
    switch (status) {
      case 'draft':
        return 'default';
      case 'pending':
        return 'warning';
      case 'tentative':
        return 'info';
      case 'confirmed':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: Event['status']) => {
    switch (status) {
      case 'draft':
        return '下書き';
      case 'pending':
        return '回答待ち';
      case 'tentative':
        return '仮押さえ';
      case 'confirmed':
        return '確定';
      case 'cancelled':
        return 'キャンセル';
      default:
        return status;
    }
  };

  if (!user) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h5" gutterBottom>
          ログインが必要です
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => router.push('/')}
        >
          トップページに戻る
        </Button>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="error" gutterBottom>
          {error}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => router.push('/')}
        >
          トップページに戻る
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1">
          イベント一覧
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => router.push('/events/new')}
        >
          新しいイベントを作成
        </Button>
      </Box>

      {events.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary">
            イベントがありません
          </Typography>
        </Box>
      ) : (
        <Stack spacing={3}>
          {events.map(event => (
            <Card key={event.id}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {event.title}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                  <Chip
                    label={getStatusLabel(event.status)}
                    color={getStatusColor(event.status)}
                    size="small"
                  />
                </Stack>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  参加者: {event.participants.length}名
                </Typography>
                {event.responseDeadline && (
                  <Typography variant="body2" color="text.secondary">
                    回答期限: {event.responseDeadline.toLocaleString()}
                  </Typography>
                )}
              </CardContent>
              <CardActions>
                <Button
                  size="small"
                  onClick={() => router.push(`/events/${event.id}`)}
                >
                  詳細を見る
                </Button>
              </CardActions>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
} 
