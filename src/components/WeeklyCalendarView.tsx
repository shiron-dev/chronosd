"use client";

import React, { useMemo } from "react";
import { Box, Typography, Paper, Tooltip, IconButton } from "@mui/material";
import { format, startOfWeek, addDays, isSameDay, parseISO, setHours, setMinutes, isBefore, isAfter, compareAsc } from "date-fns";
import { ja } from "date-fns/locale";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { TimeSlot } from "@/lib/types/timeSlot";

export interface CalendarEvent {
  id: string;
  title: string;
  start: string | Date;
  end: string | Date;
}

interface WeeklyCalendarViewProps {
  weekStartDate: Date; // 日曜日を想定
  freeTimeSlots: TimeSlot[];
  events?: CalendarEvent[];
  onTimeSlotSelect?: (start: Date, end: Date) => void;
  onTimeSlotDelete?: (start: Date, end: Date) => void;
  onWeekChange?: (newStart: Date) => void;
  minHour?: number; // 例: 6
  maxHour?: number; // 例: 24
}

const HOUR_HEIGHT = 48; // 1時間あたりの高さ(px)

export const WeeklyCalendarView: React.FC<WeeklyCalendarViewProps> = ({
  weekStartDate,
  freeTimeSlots,
  events = [],
  onTimeSlotSelect,
  onTimeSlotDelete,
  onWeekChange,
  minHour = 0,
  maxHour = 24,
}) => {
  // 週の日付（日〜土）
  const days = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(weekStartDate, { weekStartsOn: 0 }), i)),
    [weekStartDate]
  );

  // 時間ラベル
  const hours = useMemo(() =>
    Array.from({ length: (maxHour - minHour) }, (_, i) => minHour + i),
    [minHour, maxHour]
  );

  // 指定日の予定を取得
  const getEventsForDay = (date: Date) => {
    return events.filter(event => {
      const start = typeof event.start === "string" ? parseISO(event.start) : event.start;
      return isSameDay(start, date);
    }).sort((a, b) => {
      const aStart = typeof a.start === "string" ? parseISO(a.start) : a.start;
      const bStart = typeof b.start === "string" ? parseISO(b.start) : b.start;
      return compareAsc(aStart, bStart);
    });
  };

  // 指定日の空き時間スロットを取得（予定の前後も含めて計算）
  const getFreeSlotsForDay = (date: Date) => {
    const dayStart = setHours(setMinutes(date, 0), minHour);
    const dayEnd = setHours(setMinutes(date, 0), maxHour);
    const dayEvents = getEventsForDay(date);
    const slots: TimeSlot[] = [];
    let lastEnd = dayStart;
    for (const event of dayEvents) {
      const eventStart = typeof event.start === "string" ? parseISO(event.start) : event.start;
      if (isAfter(eventStart, lastEnd)) {
        slots.push({ start: lastEnd.toISOString(), end: eventStart.toISOString() });
      }
      const eventEnd = typeof event.end === "string" ? parseISO(event.end) : event.end;
      lastEnd = isAfter(lastEnd, eventEnd) ? lastEnd : eventEnd;
    }
    if (isBefore(lastEnd, dayEnd)) {
      slots.push({ start: lastEnd.toISOString(), end: dayEnd.toISOString() });
    }
    // もともとのfreeTimeSlotsも重ねて表示
    const original = freeTimeSlots.filter(slot => isSameDay(parseISO(slot.start), date));
    return [...slots, ...original];
  };

  // スロットの位置・長さ計算
  const getSlotStyle = (start: Date, end: Date) => {
    const startHour = start.getHours() + start.getMinutes() / 60;
    const endHour = end.getHours() + end.getMinutes() / 60;
    const top = (startHour - minHour) * HOUR_HEIGHT;
    const height = Math.max((endHour - startHour) * HOUR_HEIGHT, 16);
    return { top, height };
  };

  // スクロールで週移動
  const handlePrevWeek = () => {
    if (onWeekChange) onWeekChange(addDays(weekStartDate, -7));
  };
  const handleNextWeek = () => {
    if (onWeekChange) onWeekChange(addDays(weekStartDate, 7));
  };

  return (
    <Paper sx={{ p: 2, overflowX: "auto", borderRadius: 3 }}>
      {/* ヘッダー（日付） */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 1, position: "relative" }}>
        <IconButton onClick={handlePrevWeek} size="small" sx={{ mr: 1 }}>
          <ChevronLeftIcon />
        </IconButton>
        <Box sx={{ display: "grid", gridTemplateColumns: `repeat(7, 1fr)`, flex: 1, borderRadius: 2, overflow: "hidden", background: "#fff" }}>
          {days.map((day) => (
            <Box key={day.toISOString()} sx={{ textAlign: "center", borderRight: "1px solid #eee", bgcolor: "background.paper" }}>
              <Typography variant="subtitle2">
                {format(day, "M/d(E)", { locale: ja })}
              </Typography>
            </Box>
          ))}
        </Box>
        <IconButton onClick={handleNextWeek} size="small" sx={{ ml: 1 }}>
          <ChevronRightIcon />
        </IconButton>
      </Box>
      <Box sx={{ display: "flex", flexDirection: "row" }}>
        {/* 時間ラベル */}
        <Box sx={{ width: 80, flexShrink: 0 }}>
          {hours.map((h) => (
            <Box key={h} sx={{ height: HOUR_HEIGHT, textAlign: "right", pr: 1 }}>
              <Typography variant="caption">{h}:00</Typography>
            </Box>
          ))}
        </Box>
        {/* 各曜日のカラム */}
        <Box sx={{ display: "grid", gridTemplateColumns: `repeat(7, 1fr)`, flex: 1, position: "relative", minWidth: 700 }}>
          {days.map((day) => {
            const eventsForDay = getEventsForDay(day);
            const freeSlots = getFreeSlotsForDay(day);
            return (
              <Box key={day.toISOString()} sx={{ borderLeft: "1px solid #eee", position: "relative", minHeight: (maxHour - minHour) * HOUR_HEIGHT, bgcolor: "background.paper" }}>
                {/* 予定 */}
                {eventsForDay.map((event, idx) => {
                  const start = typeof event.start === "string" ? parseISO(event.start) : event.start;
                  const end = typeof event.end === "string" ? parseISO(event.end) : event.end;
                  const { top, height } = getSlotStyle(start, end);
                  return (
                    <Tooltip key={event.id} title={`${event.title} ${format(start, "HH:mm")}〜${format(end, "HH:mm")}`}>
                      <Box
                        sx={{
                          position: "absolute",
                          left: 8,
                          right: 8,
                          top,
                          height,
                          bgcolor: "error.light",
                          borderRadius: 1,
                          boxShadow: 1,
                          display: "flex",
                          alignItems: "center",
                          px: 1,
                          zIndex: 3,
                        }}
                      >
                        <Typography variant="caption" sx={{ color: "error.contrastText", fontWeight: 700 }}>
                          {`${event.title} ${format(start, "HH:mm")}〜${format(end, "HH:mm")}`}
                        </Typography>
                      </Box>
                    </Tooltip>
                  );
                })}
                {/* 空き時間 */}
                {freeSlots.map((slot, idx) => {
                  const start = typeof slot.start === "string" ? parseISO(slot.start) : slot.start;
                  const end = typeof slot.end === "string" ? parseISO(slot.end) : slot.end;
                  const { top, height } = getSlotStyle(start, end);
                  return (
                    <Tooltip key={idx} title={`${format(start, "HH:mm")}〜${format(end, "HH:mm")}`}> 
                      <Box
                        sx={{
                          position: "absolute",
                          left: 8,
                          right: 8,
                          top,
                          height,
                          bgcolor: "primary.light",
                          borderRadius: 1,
                          boxShadow: 1,
                          cursor: onTimeSlotSelect ? "pointer" : "default",
                          display: "flex",
                          alignItems: "center",
                          px: 1,
                          zIndex: 2,
                        }}
                        onClick={() => onTimeSlotSelect && onTimeSlotSelect(start, end)}
                      >
                        <Typography variant="caption" sx={{ color: "primary.contrastText", fontWeight: 700 }}>
                          {`${format(start, "HH:mm")}〜${format(end, "HH:mm")} ${top} ${height}`}
                        </Typography>
                      </Box>
                    </Tooltip>
                  );
                })}
              </Box>
            );
          })}
        </Box>
      </Box>
    </Paper>
  );
}; 
