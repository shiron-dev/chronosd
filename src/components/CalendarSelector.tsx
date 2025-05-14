"use client";

import { useState, useEffect } from "react";
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Chip,
  Stack,
  CircularProgress,
} from "@mui/material";
import { useGoogleCalendar } from "@/hooks/useGoogleCalendar";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

interface CalendarSelectorProps {
  startDate: Date;
  endDate: Date;
  onTimeSlotSelect: (start: Date, end: Date) => void;
}

export const CalendarSelector = ({
  startDate,
  endDate,
  onTimeSlotSelect,
}: CalendarSelectorProps) => {
  const { getCalendarList, getFreeTimeSlots, loading, error } = useGoogleCalendar();
  const [calendars, setCalendars] = useState<Array<{ id: string; summary: string }>>([]);
  const [selectedCalendars, setSelectedCalendars] = useState<string[]>([]);
  const [freeTimeSlots, setFreeTimeSlots] = useState<Array<{ start: Date; end: Date }>>([]);

  useEffect(() => {
    console.log("fetch calenders")
    const fetchCalendars = async () => {
      try {
        const calendarList = await getCalendarList();
        setCalendars(calendarList);
        // デフォルトでプライマリカレンダーを選択
        const primaryCalendar = calendarList.find((cal) => cal.primary);
        if (primaryCalendar) {
          setSelectedCalendars([primaryCalendar.id]);
        }
      } catch (error) {
        console.error("カレンダー一覧の取得に失敗しました:", error);
      }
    };

    fetchCalendars();
  }, []);

  useEffect(() => {
    const fetchFreeTimeSlots = async () => {
      if (selectedCalendars.length === 0) return;

      try {
        const slots = await getFreeTimeSlots(startDate, endDate, selectedCalendars);
        setFreeTimeSlots(slots);
      } catch (error) {
        console.error("空き時間の取得に失敗しました:", error);
      }
    };

    fetchFreeTimeSlots();
  }, [startDate, endDate, selectedCalendars]);

  const handleCalendarChange = (event: any) => {
    setSelectedCalendars(event.target.value);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={3}>
        <Typography color="error">{error.message}</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <FormControl fullWidth sx={{ mb: 3 }}>
        <InputLabel>カレンダー</InputLabel>
        <Select
          multiple
          value={selectedCalendars}
          onChange={handleCalendarChange}
          renderValue={(selected) => (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
              {selected.map((value) => (
                <Chip
                  key={value}
                  label={calendars.find((cal) => cal.id === value)?.summary}
                />
              ))}
            </Box>
          )}
        >
          {calendars.map((calendar) => (
            <MenuItem key={calendar.id} value={calendar.id}>
              {calendar.summary}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Typography variant="h6" gutterBottom>
        空き時間
      </Typography>
      <Stack spacing={1}>
        {freeTimeSlots.map((slot, index) => (
          <Chip
            key={index}
            label={`${format(slot.start, "M月d日 HH:mm", { locale: ja })} - ${format(
              slot.end,
              "HH:mm",
              { locale: ja }
            )}`}
            onClick={() => onTimeSlotSelect(slot.start, slot.end)}
            sx={{ justifyContent: "flex-start" }}
          />
        ))}
        {freeTimeSlots.length === 0 && (
          <Typography color="text.secondary">
            指定された期間内に空き時間が見つかりませんでした。
          </Typography>
        )}
      </Stack>
    </Box>
  );
}; 
