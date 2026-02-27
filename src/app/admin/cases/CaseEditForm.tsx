"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  caseId: string;
  initial: {
    title: string;
    coverImageUrl: string;
    beforeImageUrl: string;
    afterImageUrl: string;
    vrLinkUrl: string;
    description: string;
    orderIndex: number;
  };
};

export function CaseEditForm({ caseId, initial }: Props) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.coverImageUrl.trim()) {
      setError("請填寫標題與封面圖網址");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/cases/${caseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          coverImageUrl: form.coverImageUrl.trim(),
          beforeImageUrl: form.beforeImageUrl.trim() || null,
          afterImageUrl: form.afterImageUrl.trim() || null,
          vrLinkUrl: form.vrLinkUrl.trim() || null,
          description: form.description.trim() || null,
          orderIndex: form.orderIndex,
        }),
      });
      if (!res.ok) throw new Error("儲存失敗");
      router.push("/admin/cases");
      router.refresh();
    } catch {
      setError("儲存失敗");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm">
            {error}
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            標題 *
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            封面圖網址 *
          </label>
          <input
            type="url"
            value={form.coverImageUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, coverImageUrl: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            前/後圖、VR 連結、描述（選填）
          </label>
          <input
            type="url"
            value={form.beforeImageUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, beforeImageUrl: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 mb-2"
            placeholder="老屋原圖"
          />
          <input
            type="url"
            value={form.afterImageUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, afterImageUrl: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 mb-2"
            placeholder="3D 效果圖"
          />
          <input
            type="url"
            value={form.vrLinkUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, vrLinkUrl: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 mb-2"
            placeholder="VR 連結"
          />
          <input
            type="text"
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
            placeholder="描述"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            排序
          </label>
          <input
            type="number"
            min="0"
            value={form.orderIndex}
            onChange={(e) =>
              setForm((f) => ({ ...f, orderIndex: parseInt(e.target.value, 10) || 0 }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[hsl(var(--primary))] text-white font-medium py-2 px-4 hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "儲存中…" : "儲存"}
        </button>
      </form>
    </section>
  );
}
