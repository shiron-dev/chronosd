"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  Button,
  Paper,
  Stack,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
} from '@mui/material';
import { useAuth } from '@/hooks/useAuth';
import { useEvent } from '@/hooks/useEvent';
import { Event } from '@/lib/types/event';

export default function EventDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { user } = useAuth();
  const { getEvent, updateEvent, deleteEvent } = useEvent();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const eventData = await getEvent(params.id);
        setEvent(eventData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'イベントの取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [params.id, getEvent]);

  const handleConfirm = async () => {
    if (!event) return;

    try {
      await updateEvent(event.id, {
        status: 'confirmed',
      });
      router.push('/events');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'イベントの確定に失敗しました');
    }
  };

  const handleCancel = async () => {
    if (!event) return;

    try {
      await updateEvent(event.id, {
        status: 'cancelled',
      });
      router.push('/events');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'イベントのキャンセルに失敗しました');
    }
  };

  const handleDelete = async () => {
    if (!event) return;

    if (!window.confirm('このイベントを削除してもよろしいですか？')) {
      return;
    }

    try {
      await deleteEvent(event.id);
      router.push('/events');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'イベントの削除に失敗しました');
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
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography>読み込み中...</Typography>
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
          onClick={() => router.push('/events')}
        >
          イベント一覧に戻る
        </Button>
      </Box>
    );
  }

  if (!event) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h5" gutterBottom>
          イベントが見つかりません
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => router.push('/events')}
        >
          イベント一覧に戻る
        </Button>
      </Box>
    );
  }

  const isOrganizer = user.uid === event.organizerId;
  const participant = event.participants.find(p => p.id === user.uid);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1">
          {event.title}
        </Typography>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            onClick={() => router.push('/events')}
          >
            一覧に戻る
          </Button>
          {isOrganizer && (
            <>
              {event.status === 'tentative' && (
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleConfirm}
                >
                  確定する
                </Button>
              )}
              {event.status !== 'cancelled' && (
                <Button
                  variant="outlined"
                  color="error"
                  onClick={handleCancel}
                >
                  キャンセル
                </Button>
              )}
              {event.status === 'draft' && (
                <Button
                  variant="outlined"
                  color="error"
                  onClick={handleDelete}
                >
                  削除
                </Button>
              )}
            </>
          )}
        </Stack>
      </Box>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="subtitle1" color="text.secondary" gutterBottom>
              ステータス
            </Typography>
            <Chip
              label={event.status}
              color={event.status === 'confirmed' ? 'success' : 'default'}
            />
          </Box>

          {event.description && (
            <Box>
              <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                説明
              </Typography>
              <Typography variant="body1">
                {event.description}
              </Typography>
            </Box>
          )}

          <Box>
            <Typography variant="subtitle1" color="text.secondary" gutterBottom>
              参加者
            </Typography>
            <List>
              {event.participants.map(participant => (
                <ListItem key={participant.id}>
                  <ListItemAvatar>
                    <Avatar>{participant.name[0]}</Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={participant.name}
                    secondary={participant.email}
                  />
                  <Chip
                    label={participant.response}
                    color={
                      participant.response === 'accepted'
                        ? 'success'
                        : participant.response === 'declined'
                        ? 'error'
                        : 'default'
                    }
                    size="small"
                  />
                </ListItem>
              ))}
            </List>
          </Box>

          {event.candidateDates.length > 0 && (
            <Box>
              <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                候補日時
              </Typography>
              <List>
                {event.candidateDates.map((date, index) => (
                  <ListItem key={index}>
                    <ListItemText
                      primary={date.start.toLocaleString()}
                      secondary={`${date.end.toLocaleString()} (${date.selectedBy.length}人が選択)`}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          {event.responseDeadline && (
            <Box>
              <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                回答期限
              </Typography>
              <Typography variant="body1">
                {event.responseDeadline.toLocaleString()}
              </Typography>
            </Box>
          )}
        </Stack>
      </Paper>
    </Box>
  );
} 
