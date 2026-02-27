import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { createBlockEvent } from "@/lib/events";
import { z } from "zod";

const bodySchema = z.object({
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(parsed.error.flatten(), { status: 400 });
  }
  try {
    const event = await createBlockEvent(
      new Date(parsed.data.startAt),
      new Date(parsed.data.endAt),
      parsed.data.notes
    );
    return NextResponse.json(event);
  } catch (e) {
    const message = e instanceof Error ? e.message : "建立佔用失敗";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
