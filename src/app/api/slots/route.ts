import { NextResponse } from "next/server";
import { getAvailableSlots } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const slots = await getAvailableSlots();
    return NextResponse.json(
      slots.map((s) => ({
        start: s.start.toISOString(),
        end: s.end.toISOString(),
        label: s.label,
      }))
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "無法取得可預約時段" },
      { status: 500 }
    );
  }
}
