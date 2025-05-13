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
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import ja from 'date-fns/locale/ja';
import { useEvent } from '@/hooks/useEvent';
import { useAvailability } from '@/hooks/useAvailability';
import { useAuth } from '@/hooks/useAuth';
import { Event } from '@/lib/types/event';

export const EventForm = () => {
  const router = useRouter();
  const { createEvent } = useEvent();
  const { getAvailableTimeSlots } = useAvailability();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDates, setSelectedDates] = useState<{ start: Date; end: Date }[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: 60,
    participants: '',
    responseDeadline: null as Date | null,
    startDate: null as Date | null,
    endDate: null as Date | null,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!user) {
        throw new Error("ユーザーが認証されていません");
      }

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
        organizerId: user.uid,
        participants: participantEmails.map(email => ({
          id: '', // TODO: ユーザーIDを生成または取得
          name: email.split('@')[0], // メールアドレスの@より前を名前として使用
          email,
          response: 'pending',
        })),
        candidateDates: selectedDates.map(date => ({
          start: date.start,
          end: date.end,
          selectedBy: [],
        })),
        status: 'draft',
        responseDeadline: formData.responseDeadline,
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

  const handleSearchAvailability = async () => {
    if (!formData.startDate || !formData.endDate) {
      setError('開始日時と終了日時を入力してください');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const timeSlots = await getAvailableTimeSlots(
        formData.startDate,
        formData.endDate,
        formData.duration
      );

      setSelectedDates(timeSlots);
    } catch (err) {
      setError(err instanceof Error ? err.message : '空き時間の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const handleDateSelection = (date: { start: Date; end: Date }) => {
    setSelectedDates(prev => {
      const isSelected = prev.some(
        d => d.start.getTime() === date.start.getTime() && d.end.getTime() === date.end.getTime()
      );

      if (isSelected) {
        return prev.filter(
          d => !(d.start.getTime() === date.start.getTime() && d.end.getTime() === date.end.getTime())
        );
      } else {
        return [...prev, date];
      }
    });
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

            <DateTimePicker
              label="回答期限"
              value={formData.responseDeadline}
              onChange={(newValue) => {
                setFormData(prev => ({
                  ...prev,
                  responseDeadline: newValue,
                }));
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  helperText: "任意",
                },
              }}
            />

            <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 3 }}>
              <Typography variant="h6" gutterBottom>
                候補日時の設定
              </Typography>

              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6}>
                  <DateTimePicker
                    label="開始日時"
                    value={formData.startDate}
                    onChange={(newValue) => {
                      setFormData(prev => ({
                        ...prev,
                        startDate: newValue,
                      }));
                    }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DateTimePicker
                    label="終了日時"
                    value={formData.endDate}
                    onChange={(newValue) => {
                      setFormData(prev => ({
                        ...prev,
                        endDate: newValue,
                      }));
                    }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                      },
                    }}
                  />
                </Grid>
              </Grid>

              <Button
                variant="outlined"
                onClick={handleSearchAvailability}
                disabled={loading || !formData.startDate || !formData.endDate}
                sx={{ mb: 2 }}
              >
                空き時間を検索
              </Button>

              <Grid container spacing={2}>
                {selectedDates.map((date, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                    <Card>
                      <CardContent>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={true}
                              onChange={() => handleDateSelection(date)}
                            />
                          }
                          label={
                            <Box>
                              <Typography variant="body2">
                                {date.start.toLocaleString()}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {date.end.toLocaleString()}
                              </Typography>
                            </Box>
                          }
                        />
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>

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
                disabled={loading || selectedDates.length === 0}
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
