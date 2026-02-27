import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/require-admin";
import { prisma } from "@/lib/db";
import { CaseEditForm } from "../../CaseEditForm";

export default async function AdminCaseEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminSession();
  const { id } = await params;

  const c = await prisma.case.findUnique({ where: { id } });
  if (!c) redirect("/admin/cases");

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link href="/admin/cases" className="text-sm text-blue-600 hover:underline">
          ← 返回案例列表
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">編輯案例</h1>
      </div>
      <CaseEditForm
        caseId={c.id}
        initial={{
          title: c.title,
          coverImageUrl: c.coverImageUrl,
          beforeImageUrl: c.beforeImageUrl ?? "",
          afterImageUrl: c.afterImageUrl ?? "",
          vrLinkUrl: c.vrLinkUrl ?? "",
          description: c.description ?? "",
          orderIndex: c.orderIndex,
        }}
      />
    </div>
  );
}
