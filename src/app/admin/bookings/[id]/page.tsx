import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/require-admin";
import { prisma } from "@/lib/db";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import { LeadDetailForm } from "./LeadDetailForm";
import { ScheduleOnsiteForm } from "./ScheduleOnsiteForm";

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

const EVENT_TYPE_LABEL: Record<string, string> = {
  PHONE: "電話訪談",
  ONSITE: "丈量拍片",
  BLOCK: "佔用",
};

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminSession();
  const { id } = await params;

  const lead = await prisma.lead.findUnique({
    where: { id },
    include: { customer: true, events: { orderBy: { startAt: "asc" } } },
  });
  if (!lead) redirect("/admin/bookings");

  const hasOnsite = lead.events.some((e) => e.type === "ONSITE");

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link href="/admin/bookings" className="text-sm text-blue-600 hover:underline">
          ← 返回列表
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">預約詳情</h1>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-gray-900 mb-4">客戶資料</h2>
        <dl className="grid gap-2 text-sm">
          <div>
            <dt className="text-gray-500">姓名</dt>
            <dd>{lead.customer.name}</dd>
          </div>
          <div>
            <dt className="text-gray-500">手機</dt>
            <dd>{lead.customer.phone}</dd>
          </div>
          {lead.customer.lineId && (
            <div>
              <dt className="text-gray-500">Line</dt>
              <dd>{lead.customer.lineId}</dd>
            </div>
          )}
          {lead.customer.email && (
            <div>
              <dt className="text-gray-500">Email</dt>
              <dd>{lead.customer.email}</dd>
            </div>
          )}
          <div>
            <dt className="text-gray-500">區域</dt>
            <dd>{lead.region}</dd>
          </div>
          <div>
            <dt className="text-gray-500">目的</dt>
            <dd>{lead.purpose}</dd>
          </div>
          <div>
            <dt className="text-gray-500">狀態</dt>
            <dd>{STATUS_LABEL[lead.status] ?? lead.status}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-gray-900 mb-4">事件時間線</h2>
        {lead.events.length === 0 ? (
          <p className="text-sm text-gray-500">尚無事件</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {lead.events.map((e) => (
              <li key={e.id} className="flex gap-4 items-center">
                <span className="font-medium text-gray-700">
                  {EVENT_TYPE_LABEL[e.type] ?? e.type}
                </span>
                <span className="text-gray-600">
                  {format(e.startAt, "yyyy/M/d HH:mm", { locale: zhTW })} —{" "}
                  {format(e.endAt, "HH:mm", { locale: zhTW })}
                </span>
                <span className="text-gray-500">{e.status}</span>
                {e.notes && <span className="text-gray-500">({e.notes})</span>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <LeadDetailForm
        leadId={lead.id}
        initial={{
          hasFloorplan: lead.hasFloorplan,
          styleKeywords: lead.styleKeywords ?? "",
          refLinks: (lead.refLinks as string[] | null) ?? [],
          constraintsNotes: lead.constraintsNotes ?? "",
          videoShot: lead.videoShot,
          status: lead.status,
        }}
        hasOnsite={hasOnsite}
      />

      {!hasOnsite && (
        <ScheduleOnsiteForm leadId={lead.id} />
      )}

      {hasOnsite && (
        <p className="text-sm text-gray-500">
          本案已安排丈量拍片。完成後請在訪談確認表中勾選「影片已拍」並將狀態改為「丈量完成」。
        </p>
      )}
    </div>
  );
}
