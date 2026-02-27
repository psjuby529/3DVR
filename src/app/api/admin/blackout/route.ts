import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const bodySchema = z.object({
  date: z.string(), // YYYY-MM-DD
  reason: z.string().optional(),
});

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }
  const list = await prisma.blackoutDate.findMany({
    orderBy: { date: "asc" },
  });
  return NextResponse.json(list);
}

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
  const date = new Date(parsed.data.date);
  const blackout = await prisma.blackoutDate.upsert({
    where: { date },
    create: { date, reason: parsed.data.reason ?? null },
    update: { reason: parsed.data.reason ?? undefined },
  });
  return NextResponse.json(blackout);
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const dateStr = searchParams.get("date");
  if (!dateStr) {
    return NextResponse.json({ error: "缺少 date" }, { status: 400 });
  }
  await prisma.blackoutDate.delete({
    where: { date: new Date(dateStr) },
  }).catch(() => {});
  return NextResponse.json({ ok: true });
}
