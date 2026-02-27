import Link from "next/link";
import { requireAdminSession } from "@/lib/require-admin";
import { prisma } from "@/lib/db";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";

const STATUS_LABEL: Record<string, string> = {
  NEW: "新案件",
  PHONE_BOOKED: "已預約電話",
  PHONE_DONE: "電話完成",
  ONSITE_SCHEDULED: "已排丈量",
  ONSITE_DONE: "丈量完成",
  DESIGN_IN_PROGRESS: "設計中",
  DONE: "完成",
  DROPPED: "已放棄",
};

export default async function AdminBookingsPage() {
  await requireAdminSession();

  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      customer: true,
      events: { orderBy: { startAt: "asc" } },
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">預約列表</h1>
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left py-3 px-4 font-medium text-gray-700">客戶</th>
              <th className="text-left py-3 px-4 font-medium text-gray-700">區域</th>
              <th className="text-left py-3 px-4 font-medium text-gray-700">目的</th>
              <th className="text-left py-3 px-4 font-medium text-gray-700">狀態</th>
              <th className="text-left py-3 px-4 font-medium text-gray-700">預約時間</th>
              <th className="text-left py-3 px-4 font-medium text-gray-700"></th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => {
              const phoneEvent = l.events.find((e) => e.type === "PHONE");
              return (
                <tr key={l.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    {l.customer.name}
                    <br />
                    <span className="text-gray-500">{l.customer.phone}</span>
                  </td>
                  <td className="py-3 px-4">{l.region}</td>
                  <td className="py-3 px-4">{l.purpose}</td>
                  <td className="py-3 px-4">{STATUS_LABEL[l.status] ?? l.status}</td>
                  <td className="py-3 px-4">
                    {phoneEvent
                      ? format(phoneEvent.startAt, "M/d HH:mm", { locale: zhTW })
                      : "—"}
                  </td>
                  <td className="py-3 px-4">
                    <Link
                      href={`/admin/bookings/${l.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      詳情
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {leads.length === 0 && (
          <p className="py-8 text-center text-gray-500">尚無預約</p>
        )}
      </div>
    </div>
  );
}
