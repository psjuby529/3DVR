"use client";

import { useState } from "react";

type Props = {
  leadId: string;
  initial: {
    hasFloorplan: boolean;
    styleKeywords: string;
    refLinks: string[];
    constraintsNotes: string;
    videoShot: boolean;
    status: string;
  };
  hasOnsite: boolean;
};

export function LeadDetailForm({ leadId, initial, hasOnsite }: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(initial);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/bookings/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hasFloorplan: form.hasFloorplan,
          styleKeywords: form.styleKeywords || undefined,
          refLinks: form.refLinks.filter(Boolean),
          constraintsNotes: form.constraintsNotes || undefined,
          videoShot: form.videoShot,
          status: form.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "儲存失敗");
        return;
      }
      setError("");
      window.location.reload();
    } catch {
      setError("儲存失敗");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="font-semibold text-gray-900 mb-4">訪談確認表</h2>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm">
            {error}
          </div>
        )}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="hasFloorplan"
            checked={form.hasFloorplan}
            onChange={(e) =>
              setForm((f) => ({ ...f, hasFloorplan: e.target.checked }))
            }
          />
          <label htmlFor="hasFloorplan">有平面圖</label>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            風格關鍵詞（3–5 個）
          </label>
          <input
            type="text"
            value={form.styleKeywords}
            onChange={(e) =>
              setForm((f) => ({ ...f, styleKeywords: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
            placeholder="例：日系極簡、奶油風"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            參考連結（最多 3 個，一行一個）
          </label>
          <textarea
            value={form.refLinks.join("\n")}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                refLinks: e.target.value.split("\n").slice(0, 3),
              }))
            }
            rows={3}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
            placeholder="https://..."
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            不可動條件備註（承重牆/管線/瓦斯/排煙等）
          </label>
          <textarea
            value={form.constraintsNotes}
            onChange={(e) =>
              setForm((f) => ({ ...f, constraintsNotes: e.target.value }))
            }
            rows={2}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="videoShot"
            checked={form.videoShot}
            onChange={(e) =>
              setForm((f) => ({ ...f, videoShot: e.target.checked }))
            }
          />
          <label htmlFor="videoShot">影片已拍（丈量完成必勾）</label>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            狀態
          </label>
          <select
            value={form.status}
            onChange={(e) =>
              setForm((f) => ({ ...f, status: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          >
            <option value="NEW">新案件</option>
            <option value="PHONE_BOOKED">已預約電話</option>
            <option value="PHONE_DONE">電話完成</option>
            <option value="ONSITE_SCHEDULED">已排丈量</option>
            <option value="ONSITE_DONE">丈量完成</option>
            <option value="DESIGN_IN_PROGRESS" disabled={!hasOnsite}>
              設計中{!hasOnsite ? "（需先安排丈量）" : ""}
            </option>
            <option value="DONE">完成</option>
            <option value="DROPPED">已放棄</option>
          </select>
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
