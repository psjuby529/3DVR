import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const patchSchema = z.object({
  hasFloorplan: z.boolean().optional(),
  styleKeywords: z.string().optional(),
  refLinks: z.array(z.string()).optional(),
  constraintsNotes: z.string().optional(),
  videoShot: z.boolean().optional(),
  status: z.enum([
    "NEW",
    "PHONE_BOOKED",
    "PHONE_DONE",
    "ONSITE_SCHEDULED",
    "ONSITE_DONE",
    "DESIGN_IN_PROGRESS",
    "DONE",
    "DROPPED",
  ]).optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }
  const { id } = await params;
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: { customer: true, events: { orderBy: { startAt: "asc" } } },
  });
  if (!lead) return NextResponse.json({ error: "找不到案件" }, { status: 404 });
  return NextResponse.json(lead);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }
  const { id } = await params;
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(parsed.error.flatten(), { status: 400 });
  }
  const lead = await prisma.lead.findUnique({ where: { id } });
  if (!lead) return NextResponse.json({ error: "找不到案件" }, { status: 404 });

  // 業務規則：未建立 ONSITE 不得進入 DESIGN_IN_PROGRESS
  if (parsed.data.status === "DESIGN_IN_PROGRESS") {
    const hasOnsite = await prisma.event.findFirst({
      where: { leadId: id, type: "ONSITE" },
    });
    if (!hasOnsite) {
      return NextResponse.json(
        { error: "未安排丈量拍片，不得進入設計階段（無丈量一律不接）" },
        { status: 400 }
      );
    }
  }

  // ONSITE_DONE 必須勾選影片已拍
  if (parsed.data.status === "ONSITE_DONE" && !parsed.data.videoShot && !lead.videoShot) {
    return NextResponse.json(
      { error: "完成丈量前請勾選「影片已拍」" },
      { status: 400 }
    );
  }

  const updated = await prisma.lead.update({
    where: { id },
    data: {
      ...parsed.data,
      ...(parsed.data.videoShot !== undefined ? { videoShot: parsed.data.videoShot } : {}),
    },
  });
  return NextResponse.json(updated);
}
