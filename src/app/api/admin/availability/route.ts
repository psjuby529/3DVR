import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const ruleSchema = z.object({
  weekday: z.number().min(0).max(6),
  startTime: z.string(),
  endTime: z.string(),
  slotMinutes: z.number().default(30),
  enabled: z.boolean().default(true),
});

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }
  const rules = await prisma.availabilityRule.findMany({
    orderBy: [{ weekday: "asc" }, { startTime: "asc" }],
  });
  return NextResponse.json(rules);
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }
  const parsed = ruleSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(parsed.error.flatten(), { status: 400 });
  }
  const rule = await prisma.availabilityRule.create({
    data: parsed.data,
  });
  return NextResponse.json(rule);
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }
  const body = await req.json();
  const id = body.id as string | undefined;
  if (!id) {
    return NextResponse.json({ error: "缺少 id" }, { status: 400 });
  }
  const rule = await prisma.availabilityRule.update({
    where: { id },
    data: {
      ...(body.weekday !== undefined && { weekday: body.weekday }),
      ...(body.startTime !== undefined && { startTime: body.startTime }),
      ...(body.endTime !== undefined && { endTime: body.endTime }),
      ...(body.slotMinutes !== undefined && { slotMinutes: body.slotMinutes }),
      ...(body.enabled !== undefined && { enabled: body.enabled }),
    },
  });
  return NextResponse.json(rule);
}
