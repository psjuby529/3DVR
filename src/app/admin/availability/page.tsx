import { requireAdminSession } from "@/lib/require-admin";
import { AvailabilityPageClient } from "./AvailabilityPageClient";
import { prisma } from "@/lib/db";

export default async function AdminAvailabilityPage() {
  await requireAdminSession();

  const [rules, blackoutDates] = await Promise.all([
    prisma.availabilityRule.findMany({
      orderBy: [{ weekday: "asc" }, { startTime: "asc" }],
    }),
    prisma.blackoutDate.findMany({
      orderBy: { date: "asc" },
      where: { date: { gte: new Date() } },
    }),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">可預約時段設定</h1>
      <AvailabilityPageClient
        initialRules={rules}
        initialBlackout={blackoutDates.map((b) => ({
          date: b.date.toISOString().slice(0, 10),
          reason: b.reason ?? "",
        }))}
      />
    </div>
  );
}
