import { addMinutes } from "date-fns";
import { prisma } from "@/lib/db";
import {
  ONSITE_DURATION_MINUTES,
  ONSITE_BUFFER_BEFORE,
  ONSITE_BUFFER_AFTER,
} from "./constants";

/** 兩區間重疊：aStart < bEnd && aEnd > bStart */
function rangesOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date
): boolean {
  return aStart.getTime() < bEnd.getTime() && aEnd.getTime() > bStart.getTime();
}

/** 檢查 [start - bufBefore, end + bufAfter] 是否與任何 status=BOOKED 事件重疊 */
export async function hasOverlap(
  start: Date,
  end: Date,
  bufferBeforeMin: number,
  bufferAfterMin: number,
  excludeEventId?: string
): Promise<boolean> {
  const rangeStart = addMinutes(start, -bufferBeforeMin);
  const rangeEnd = addMinutes(end, bufferAfterMin);

  const booked = await prisma.event.findMany({
    where: {
      status: "BOOKED",
      ...(excludeEventId ? { id: { not: excludeEventId } } : {}),
      startAt: { lte: rangeEnd },
      endAt: { gte: rangeStart },
    },
  });
  for (const e of booked) {
    const effStart = addMinutes(e.startAt, -e.bufferBeforeMin);
    const effEnd = addMinutes(e.endAt, e.bufferAfterMin);
    if (rangesOverlap(rangeStart, rangeEnd, effStart, effEnd)) return true;
  }
  return false;
}

/** 檢查某個 PHONE slot 是否已被預約（精確 match start/end） */
export async function isSlotBooked(start: Date, end: Date): Promise<boolean> {
  const existing = await prisma.event.findFirst({
    where: {
      type: "PHONE",
      status: "BOOKED",
      startAt: start,
      endAt: end,
    },
  });
  return !!existing;
}

export async function createOnsiteEvent(
  leadId: string,
  startAt: Date,
  notes?: string
) {
  const endAt = addMinutes(startAt, ONSITE_DURATION_MINUTES);
  const overlap = await hasOverlap(
    startAt,
    endAt,
    ONSITE_BUFFER_BEFORE,
    ONSITE_BUFFER_AFTER
  );
  if (overlap) {
    throw new Error("此時段與既有預約或丈量衝突，請另選時段");
  }
  const event = await prisma.event.create({
    data: {
      leadId,
      type: "ONSITE",
      startAt,
      endAt,
      bufferBeforeMin: ONSITE_BUFFER_BEFORE,
      bufferAfterMin: ONSITE_BUFFER_AFTER,
      status: "BOOKED",
      notes,
    },
  });
  await prisma.lead.update({
    where: { id: leadId },
    data: { status: "ONSITE_SCHEDULED" },
  });
  return event;
}

export async function createBlockEvent(
  startAt: Date,
  endAt: Date,
  notes?: string
) {
  const overlap = await hasOverlap(startAt, endAt, 0, 0);
  if (overlap) {
    throw new Error("此時段與既有預約或丈量衝突，請另選時段");
  }
  return prisma.event.create({
    data: {
      type: "BLOCK",
      startAt,
      endAt,
      bufferBeforeMin: 0,
      bufferAfterMin: 0,
      status: "BOOKED",
      notes,
    },
  });
}
