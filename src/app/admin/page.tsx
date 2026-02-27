import Link from "next/link";
import { requireAdminSession } from "@/lib/require-admin";
import { prisma } from "@/lib/db";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";

export default async function AdminDashboardPage() {
  await requireAdminSession();

  const [leads, todayPhones, todayOnsites] = await Promise.all([
    prisma.lead.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { customer: true },
    }),
    prisma.event.findMany({
      where: {
        type: "PHONE",
        status: "BOOKED",
        startAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        endAt: { lte: new Date(new Date().setHours(23, 59, 59, 999)) },
      },
      include: { lead: { include: { customer: true } } },
      orderBy: { startAt: "asc" },
    }),
    prisma.event.findMany({
      where: {
        type: "ONSITE",
        status: "BOOKED",
        startAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        endAt: { lte: new Date(new Date().setHours(23, 59, 59, 999)) },
      },
      include: { lead: { include: { customer: true } } },
      orderBy: { startAt: "asc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">儀表板</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="font-semibold text-gray-900 mb-2">今日電話訪談</h2>
          {todayPhones.length === 0 ? (
            <p className="text-sm text-gray-500">無</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {todayPhones.map((e) => (
                <li key={e.id} className="flex justify-between">
                  <span>
                    {e.lead?.customer?.name} — {format(e.startAt, "HH:mm", { locale: zhTW })}
                  </span>
                  <Link
                    href={`/admin/bookings/${e.leadId}`}
                    className="text-blue-600 hover:underline"
                  >
                    詳情
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="font-semibold text-gray-900 mb-2">今日丈量拍片</h2>
          {todayOnsites.length === 0 ? (
            <p className="text-sm text-gray-500">無</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {todayOnsites.map((e) => (
                <li key={e.id} className="flex justify-between">
                  <span>
                    {e.lead?.customer?.name} — {format(e.startAt, "HH:mm", { locale: zhTW })}
                  </span>
                  <Link
                    href={`/admin/bookings/${e.leadId}`}
                    className="text-blue-600 hover:underline"
                  >
                    詳情
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">最近預約</h2>
          <Link href="/admin/bookings" className="text-sm text-blue-600 hover:underline">
            查看全部
          </Link>
        </div>
        {leads.length === 0 ? (
          <p className="text-sm text-gray-500">尚無預約</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {leads.map((l) => (
              <li key={l.id} className="flex justify-between items-center">
                <span>
                  {l.customer.name} — {l.region} — {l.status}
                </span>
                <Link
                  href={`/admin/bookings/${l.id}`}
                  className="text-blue-600 hover:underline"
                >
                  詳情
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
