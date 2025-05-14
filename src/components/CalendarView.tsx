"use client";

import { useState, useMemo } from "react";
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Tooltip,
  Chip,
} from "@mui/material";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  isSameDay,
  addDays,
  startOfDay,
  endOfDay,
} from "date-fns";
import { ja } from "date-fns/locale";
import DeleteIcon from "@mui/icons-material/Delete";
import { TimeSlot } from "@/lib/types/timeSlot";

interface CalendarViewProps {
  startDate: Date;
  endDate: Date;
  freeTimeSlots: TimeSlot[];
  onTimeSlotSelect: (start: Date, end: Date) => void;
  onTimeSlotDelete: (start: Date, end: Date) => void;
}

export const CalendarView = ({
  startDate,
  endDate,
  freeTimeSlots,
  onTimeSlotSelect,
  onTimeSlotDelete,
}: CalendarViewProps) => {
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(startDate));

  const days = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    return eachDayOfInterval({ start: monthStart, end: monthEnd });
  }, [currentMonth]);

  const getFreeTimeSlotsForDay = (date: Date) => {
    return freeTimeSlots.filter((slot) => {
      const slotStart = new Date(slot.start);
      const slotEnd = new Date(slot.end);
      return (
        isSameDay(slotStart, date) ||
        (slotStart < startOfDay(date) && slotEnd > endOfDay(date))
      );
    });
  };

  const handleDayClick = (date: Date) => {
    const daySlots = getFreeTimeSlotsForDay(date);
    if (daySlots.length > 0) {
      const slot = daySlots[0];
      onTimeSlotSelect(new Date(slot.start), new Date(slot.end));
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, slot: TimeSlot) => {
    e.stopPropagation();
    onTimeSlotDelete(new Date(slot.start), new Date(slot.end));
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ mb: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h6">
          {format(currentMonth, "yyyy年M月", { locale: ja })}
        </Typography>
        <Box>
          <IconButton
            onClick={() => setCurrentMonth((prev) => addDays(prev, -30))}
            size="small"
          >
            ←
          </IconButton>
          <IconButton
            onClick={() => setCurrentMonth((prev) => addDays(prev, 30))}
            size="small"
          >
            →
          </IconButton>
        </Box>
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1 }}>
        {["日", "月", "火", "水", "木", "金", "土"].map((day) => (
          <Box key={day}>
            <Typography
              variant="subtitle2"
              align="center"
              sx={{
                py: 1,
                color: day === "日" ? "error.main" : day === "土" ? "primary.main" : "text.primary",
              }}
            >
              {day}
            </Typography>
          </Box>
        ))}

        {days.map((day) => {
          const daySlots = getFreeTimeSlotsForDay(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isCurrentDay = isToday(day);

          return (
            <Box
              key={day.toISOString()}
              sx={{
                p: 1,
                minHeight: 100,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 1,
                bgcolor: isCurrentDay ? "action.hover" : "background.paper",
                opacity: isCurrentMonth ? 1 : 0.5,
                cursor: daySlots.length > 0 ? "pointer" : "default",
                "&:hover": {
                  bgcolor: daySlots.length > 0 ? "action.hover" : "inherit",
                },
              }}
              onClick={() => handleDayClick(day)}
            >
              <Typography
                variant="body2"
                sx={{
                  color: day.getDay() === 0 ? "error.main" : day.getDay() === 6 ? "primary.main" : "text.primary",
                }}
              >
                {format(day, "d")}
              </Typography>

              {daySlots.map((slot, index) => (
                <Chip
                  key={index}
                  label={format(new Date(slot.start), "HH:mm", { locale: ja })}
                  size="small"
                  sx={{ mt: 0.5, width: "100%" }}
                  onDelete={(e) => handleDeleteClick(e, slot)}
                  deleteIcon={
                    <Tooltip title="削除">
                      <DeleteIcon />
                    </Tooltip>
                  }
                />
              ))}
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
}; 
