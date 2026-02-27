"use client";

import { useState } from "react";

type CaseItem = {
  id: string;
  title: string;
  coverImageUrl: string;
  beforeImageUrl: string | null;
  afterImageUrl: string | null;
  vrLinkUrl: string | null;
  description: string | null;
  orderIndex: number;
};

type Props = { initialCases: CaseItem[] };

export function CasesPageClient({ initialCases }: Props) {
  const [form, setForm] = useState({
    title: "",
    coverImageUrl: "",
    beforeImageUrl: "",
    afterImageUrl: "",
    vrLinkUrl: "",
    description: "",
    orderIndex: String(initialCases.length),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.coverImageUrl.trim()) {
      setError("請填寫標題與封面圖網址");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          coverImageUrl: form.coverImageUrl.trim(),
          beforeImageUrl: form.beforeImageUrl.trim() || undefined,
          afterImageUrl: form.afterImageUrl.trim() || undefined,
          vrLinkUrl: form.vrLinkUrl.trim() || undefined,
          description: form.description.trim() || undefined,
          orderIndex: parseInt(form.orderIndex, 10) || 0,
        }),
      });
      if (!res.ok) throw new Error("新增失敗");
      setMessage("已新增案例");
      setForm({
        title: "",
        coverImageUrl: "",
        beforeImageUrl: "",
        afterImageUrl: "",
        vrLinkUrl: "",
        description: "",
        orderIndex: String(initialCases.length + 1),
      });
      window.location.reload();
    } catch {
      setError("新增失敗");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="font-semibold text-gray-900 mb-4">新增案例</h2>
      {message && (
        <div className="rounded-lg bg-green-50 border border-green-200 text-green-700 px-3 py-2 text-sm mb-4">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm mb-4">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            標題 *
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
            placeholder="例：新莊案例"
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
            placeholder="https://..."
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            前/後對比圖、VR 連結、描述（選填）
          </label>
          <input
            type="url"
            value={form.beforeImageUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, beforeImageUrl: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 mb-2"
            placeholder="老屋原圖網址"
          />
          <input
            type="url"
            value={form.afterImageUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, afterImageUrl: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 mb-2"
            placeholder="3D 效果圖網址"
          />
          <input
            type="url"
            value={form.vrLinkUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, vrLinkUrl: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 mb-2"
            placeholder="VR/酷家樂連結"
          />
          <input
            type="text"
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
            placeholder="一句描述"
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
              setForm((f) => ({ ...f, orderIndex: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[hsl(var(--primary))] text-white font-medium py-2 px-4 hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "新增中…" : "新增案例"}
        </button>
      </form>
    </section>
  );
}
