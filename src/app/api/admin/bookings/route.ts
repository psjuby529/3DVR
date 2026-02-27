import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }
  const leads = await prisma.lead.findMany({
    include: {
      customer: true,
      events: { orderBy: { startAt: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(leads);
}
