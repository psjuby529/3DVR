import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { isSlotBooked } from "@/lib/events";
import { REGIONS, PURPOSES } from "@/lib/constants";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  name: z.string().min(1, "請填寫姓名"),
  phone: z.string().min(1, "請填寫手機"),
  lineId: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  region: z.enum(REGIONS as unknown as [string, ...string[]]),
  areaPing: z.number().optional(),
  purpose: z.enum(PURPOSES as unknown as [string, ...string[]]),
  slotStart: z.string().datetime(),
  slotEnd: z.string().datetime(),
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = bodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const {
      name,
      phone,
      lineId,
      email,
      region,
      areaPing,
      purpose,
      slotStart,
      slotEnd,
    } = parsed.data;
    const start = new Date(slotStart);
    const end = new Date(slotEnd);

    const booked = await isSlotBooked(start, end);
    if (booked) {
      return NextResponse.json(
        { error: "此時段已被預約，請重新選擇" },
        { status: 409 }
      );
    }

    const customer = await prisma.customer.create({
      data: {
        name,
        phone,
        lineId: lineId || undefined,
        email: email || undefined,
      },
    });

    const lead = await prisma.lead.create({
      data: {
        customerId: customer.id,
        region,
        areaPing: areaPing ?? undefined,
        purpose,
        status: "PHONE_BOOKED",
      },
    });

    await prisma.event.create({
      data: {
        leadId: lead.id,
        type: "PHONE",
        startAt: start,
        endAt: end,
        bufferBeforeMin: 0,
        bufferAfterMin: 0,
        status: "BOOKED",
      },
    });

    return NextResponse.json({
      ok: true,
      bookingId: lead.id,
      message: "預約成功",
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "預約失敗，請稍後再試" },
      { status: 500 }
    );
  }
}
