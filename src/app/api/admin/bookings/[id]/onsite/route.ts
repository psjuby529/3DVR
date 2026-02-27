import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { createOnsiteEvent } from "@/lib/events";
import { z } from "zod";

const bodySchema = z.object({
  startAt: z.string().datetime(),
  notes: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }
  const { id: leadId } = await params;
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(parsed.error.flatten(), { status: 400 });
  }
  try {
    const event = await createOnsiteEvent(
      leadId,
      new Date(parsed.data.startAt),
      parsed.data.notes
    );
    return NextResponse.json(event);
  } catch (e) {
    const message = e instanceof Error ? e.message : "安排失敗";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
