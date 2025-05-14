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
  Grid,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Alert,
  SelectChangeEvent,
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { ja } from 'date-fns/locale';
import { useEvent } from '@/hooks/useEvent';
import { useAvailability } from '@/hooks/useAvailability';
import { useAuth } from '@/hooks/useAuth';
import { Event } from '@/lib/types/event';
import { CalendarSelector } from './CalendarSelector';
import { startOfDay, addDays } from 'date-fns';

export const EventForm = () => {
  const router = useRouter();
  const { createEvent } = useEvent();
  const { getAvailableTimeSlots } = useAvailability();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDates, setSelectedDates] = useState<{ start: Date; end: Date }[]>([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(60);
  const [participants, setParticipants] = useState("");
  const [responseDeadline, setResponseDeadline] = useState<Date | null>(null);
  const [startDate, setStartDate] = useState<Date>(startOfDay(new Date()));
  const [endDate, setEndDate] = useState<Date>(addDays(startOfDay(new Date()), 7));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError("ユーザーが認証されていません");
      return;
    }

    if (!title) {
      setError("タイトルを入力してください");
      return;
    }

    if (!responseDeadline) {
      setError("回答期限を設定してください");
      return;
    }

    try {
      const eventId = await createEvent({
        title,
        description,
        duration,
        organizerId: user.uid,
        participants: [],
        status: "draft",
        responseDeadline,
        candidateDates: [{
          start: startDate,
          end: endDate,
          selectedBy: [],
        }],
      });

      router.push(`/events/${eventId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "イベントの作成に失敗しました");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'participants') {
      setParticipants(value);
    } else if (name === 'title') {
      setTitle(value);
    } else if (name === 'description') {
      setDescription(value);
    }
  };

  const handleDurationChange = (e: SelectChangeEvent<number>) => {
    setDuration(e.target.value as number);
  };

  const handleTimeSlotSelect = (start: Date, end: Date) => {
    setStartDate(start);
    setEndDate(end);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ja}>
      <Paper sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <TextField
              required
              fullWidth
              label="イベント名"
              name="title"
              value={title}
              onChange={handleChange}
            />

            <TextField
              fullWidth
              multiline
              rows={4}
              label="説明"
              name="description"
              value={description}
              onChange={handleChange}
            />

            <FormControl fullWidth>
              <InputLabel>所要時間</InputLabel>
              <Select
                name="duration"
                value={duration}
                onChange={handleDurationChange}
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
              value={participants}
              onChange={handleChange}
              helperText="例: user1@example.com, user2@example.com（任意）"
            />

            <DateTimePicker
              label="回答期限"
              value={responseDeadline}
              onChange={(newValue) => {
                setResponseDeadline(newValue);
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  required: true,
                },
              }}
            />

            <Typography variant="h6" gutterBottom>
              候補日時
            </Typography>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Box sx={{ flex: 1 }}>
                <DateTimePicker
                  label="開始日時"
                  value={startDate}
                  onChange={(newValue) => {
                    if (newValue) setStartDate(newValue);
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                    },
                  }}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <DateTimePicker
                  label="終了日時"
                  value={endDate}
                  onChange={(newValue) => {
                    if (newValue) setEndDate(newValue);
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                    },
                  }}
                />
              </Box>
            </Box>

            <CalendarSelector
              startDate={startDate}
              endDate={endDate}
              onTimeSlotSelect={handleTimeSlotSelect}
            />

            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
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
    </LocalizationProvider>
  );
}; 
