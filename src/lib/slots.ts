import {
  addMinutes,
  startOfDay,
  isBefore,
  isAfter,
  setHours,
  setMinutes,
  setSeconds,
  format,
  addDays,
  isSameDay,
} from "date-fns";
import { zhTW } from "date-fns/locale";
import { prisma } from "@/lib/db";
import { BOOKING_WINDOW_DAYS } from "./constants";

export type Slot = { start: Date; end: Date; label: string };

/** 解析 "HH:mm" 為當日 Date */
function parseTime(date: Date, timeStr: string): Date {
  const [h, m] = timeStr.split(":").map(Number);
  return setSeconds(setMinutes(setHours(startOfDay(date), h ?? 0), m ?? 0), 0);
}

/** 取得未來 N 天內、依 availability_rules 產生的 PHONE 可預約時段，並排除 blackout 與已被占用的區間 */
export async function getAvailableSlots(): Promise<Slot[]> {
  const now = new Date();
  const endWindow = addDays(now, BOOKING_WINDOW_DAYS);

  const [rules, blackoutRows, allBooked] = await Promise.all([
    prisma.availabilityRule.findMany({ where: { enabled: true } }),
    prisma.blackoutDate.findMany({
      where: { date: { gte: now, lte: endWindow } },
    }),
    prisma.event.findMany({
      where: {
        status: "BOOKED",
        startAt: { gte: now },
        endAt: { lte: endWindow },
      },
    }),
  ]);

  const blackoutSet = new Set(
    blackoutRows.map((b) => format(b.date, "yyyy-MM-dd"))
  );

  const blockedRanges: { start: Date; end: Date }[] = allBooked.map((e) => ({
    start: addMinutes(e.startAt, -e.bufferBeforeMin),
    end: addMinutes(e.endAt, e.bufferAfterMin),
  }));

  const slots: Slot[] = [];
  for (let d = 0; d < BOOKING_WINDOW_DAYS; d++) {
    const day = addDays(now, d);
    const dayKey = format(day, "yyyy-MM-dd");
    if (blackoutSet.has(dayKey)) continue;

    const weekday = day.getDay(); // 0=Sun, 1=Mon, ...
    const dayRules = rules.filter((r) => r.weekday === weekday);
    if (dayRules.length === 0) continue;

    for (const rule of dayRules) {
      let slotStart = parseTime(day, rule.startTime);
      const ruleEnd = parseTime(day, rule.endTime);
      if (isBefore(slotStart, startOfDay(day))) slotStart = startOfDay(day);
      if (isBefore(slotStart, now) && isSameDay(day, now)) slotStart = now;

      while (isBefore(slotStart, ruleEnd)) {
        const slotEnd = addMinutes(slotStart, rule.slotMinutes);
        if (isAfter(slotEnd, ruleEnd)) break;
        // 若 slot 整個落在某個 blocked 區間內則跳過
        const anyOverlap = blockedRanges.some(
          (r) =>
            slotStart.getTime() < r.end.getTime() &&
            slotEnd.getTime() > r.start.getTime()
        );
        if (!anyOverlap && !isBefore(slotStart, now)) {
          slots.push({
            start: slotStart,
            end: slotEnd,
            label: format(slotStart, "M/d (EEE) HH:mm", { locale: zhTW }),
          });
        }
        slotStart = slotEnd;
      }
    }
  }
  return slots;
}
