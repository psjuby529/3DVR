import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const cases = await prisma.case.findMany({
    orderBy: { orderIndex: "asc" },
  });
  return NextResponse.json(cases);
}
