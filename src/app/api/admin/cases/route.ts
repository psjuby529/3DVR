import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(1),
  coverImageUrl: z.string().url(),
  beforeImageUrl: z.string().url().optional(),
  afterImageUrl: z.string().url().optional(),
  vrLinkUrl: z.string().url().optional(),
  description: z.string().optional(),
  orderIndex: z.number().default(0),
});

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }
  const cases = await prisma.case.findMany({
    orderBy: { orderIndex: "asc" },
  });
  return NextResponse.json(cases);
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(parsed.error.flatten(), { status: 400 });
  }
  const c = await prisma.case.create({
    data: parsed.data,
  });
  return NextResponse.json(c);
}
