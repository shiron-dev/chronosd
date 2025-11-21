"use client";

import { useState, useEffect } from "react";
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Typography,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useGoogleCalendar } from "@/hooks/useGoogleCalendar";
import { WeeklyCalendarView } from "./WeeklyCalendarView";
import { useAuth } from "@/hooks/useAuth";
import { startOfWeek } from "date-fns";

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
  const { user } = useAuth();
  const {
    loading,
    error,
    calendars,
    freeTimeSlots,
    events,
    getCalendarList,
    getFreeTimeSlots,
    getEvents,
  } = useGoogleCalendar();
  const [selectedCalendars, setSelectedCalendars] = useState<string[]>([]);

  useEffect(() => {
    if (user) {
      getCalendarList();
    }
  }, [user]);

  useEffect(() => {
    if (selectedCalendars.length > 0) {
      getFreeTimeSlots(selectedCalendars, startDate, endDate);
      getEvents(selectedCalendars, startDate, endDate);
    }
  }, [selectedCalendars, startDate, endDate]);

  const handleCalendarChange = (event: any) => {
    setSelectedCalendars(event.target.value);
  };

  const handleTimeSlotDelete = (start: Date, end: Date) => {
    // 空き時間の削除処理（必要に応じて実装）
  };

  if (!user) {
    return (
      <Alert severity="info">
        カレンダーを表示するにはログインが必要です
      </Alert>
    );
  }

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box sx={{ width: "100%" }}>
      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel>カレンダーを選択</InputLabel>
        <Select
          multiple
          value={selectedCalendars}
          onChange={handleCalendarChange}
          renderValue={(selected) => (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
              {selected.map((value) => (
                <Chip
                  key={value}
                  label={
                    calendars.find((cal) => cal.id === value)?.summary || value
                  }
                />
              ))}
            </Box>
          )}
        >
          {calendars && calendars.map((calendar) => (
            <MenuItem key={calendar.id} value={calendar.id}>
              {calendar.summary}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {selectedCalendars.length > 0 ? (
        <WeeklyCalendarView
          weekStartDate={startOfWeek(startDate, { weekStartsOn: 0 })}
          freeTimeSlots={freeTimeSlots}
          events={events}
          onTimeSlotSelect={onTimeSlotSelect}
          onTimeSlotDelete={handleTimeSlotDelete}
        />
      ) : (
        <Typography variant="body1" color="text.secondary" align="center">
          カレンダーを選択してください
        </Typography>
      )}
    </Box>
  );
}; 
