"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
} from '@mui/material';
import { useEvent } from '@/hooks/useEvent';
import { useGoogleCalendar } from '@/hooks/useGoogleCalendar';
import { Event } from '@/lib/types/event';

export const EventForm = () => {
  const router = useRouter();
  const { createEvent } = useEvent();
  const { getFreeBusy } = useGoogleCalendar();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: 60,
    participants: '',
    responseDeadline: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 参加者のメールアドレスを配列に変換（空の場合は空配列）
      const participantEmails = formData.participants
        .split(',')
        .map(email => email.trim())
        .filter(email => email);

      // イベントを作成
      const eventId = await createEvent({
        title: formData.title,
        description: formData.description,
        duration: formData.duration,
        organizerId: '', // TODO: ログインユーザーのIDを設定
        participants: participantEmails.map(email => ({
          id: '', // TODO: ユーザーIDを生成または取得
          name: email.split('@')[0], // メールアドレスの@より前を名前として使用
          email,
          response: 'pending',
        })),
        candidateDates: [], // TODO: 空き時間から候補日時を生成
        status: 'draft',
        responseDeadline: formData.responseDeadline ? new Date(formData.responseDeadline) : null,
      });

      // イベント詳細ページに遷移
      router.push(`/events/${eventId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'イベントの作成に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name as string]: value,
    }));
  };

  return (
    <Paper sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <form onSubmit={handleSubmit}>
        <Stack spacing={3}>
          <TextField
            required
            fullWidth
            label="イベント名"
            name="title"
            value={formData.title}
            onChange={handleChange}
          />

          <TextField
            fullWidth
            multiline
            rows={4}
            label="説明"
            name="description"
            value={formData.description}
            onChange={handleChange}
          />

          <FormControl fullWidth>
            <InputLabel>所要時間</InputLabel>
            <Select
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              label="所要時間"
            >
              <MenuItem value={30}>30分</MenuItem>
              <MenuItem value={60}>1時間</MenuItem>
              <MenuItem value={90}>1時間30分</MenuItem>
              <MenuItem value={120}>2時間</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            multiline
            rows={3}
            label="参加者（メールアドレスをカンマ区切りで入力）"
            name="participants"
            value={formData.participants}
            onChange={handleChange}
            helperText="例: user1@example.com, user2@example.com（任意）"
          />

          <TextField
            fullWidth
            type="datetime-local"
            label="回答期限"
            name="responseDeadline"
            value={formData.responseDeadline}
            onChange={handleChange}
            InputLabelProps={{
              shrink: true,
            }}
            helperText="任意"
          />

          {error && (
            <Typography color="error" variant="body2">
              {error}
            </Typography>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={() => router.back()}
              disabled={loading}
            >
              キャンセル
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
            >
              {loading ? '作成中...' : '作成'}
            </Button>
          </Box>
        </Stack>
      </form>
    </Paper>
  );
}; 
