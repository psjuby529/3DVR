import Link from "next/link";
import { requireAdminSession } from "@/lib/require-admin";
import { prisma } from "@/lib/db";
import { CasesPageClient } from "./CasesPageClient";

export default async function AdminCasesPage() {
  await requireAdminSession();

  const cases = await prisma.case.findMany({
    orderBy: { orderIndex: "asc" },
  });

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">案例管理</h1>
      <p className="text-sm text-gray-600">
        前台首頁會依排序顯示案例卡片。交付物固定為「粗估」預算清單。
      </p>
      <CasesPageClient initialCases={cases} />
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-gray-900 mb-4">目前案例列表</h2>
        <ul className="space-y-4">
          {cases.map((c) => (
            <li
              key={c.id}
              className="flex items-center gap-4 rounded-lg border border-gray-200 p-4"
            >
              <div className="relative w-24 h-16 rounded overflow-hidden bg-gray-100">
                <img
                  src={c.coverImageUrl}
                  alt={c.title}
                  className="object-cover w-full h-full"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900">{c.title}</p>
                {c.description && (
                  <p className="text-sm text-gray-500 truncate">{c.description}</p>
                )}
                <p className="text-xs text-gray-400">排序：{c.orderIndex}</p>
              </div>
              <Link
                href={`/admin/cases/${c.id}/edit`}
                className="text-sm text-blue-600 hover:underline"
              >
                編輯
              </Link>
            </li>
          ))}
          {cases.length === 0 && (
            <li className="text-gray-500 py-4">尚無案例，請新增。</li>
          )}
        </ul>
      </section>
    </div>
  );
}
