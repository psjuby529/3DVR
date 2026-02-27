"use client";

import { useState } from "react";

export function ScheduleOnsiteForm({ leadId }: { leadId: string }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState(""); // "10:00"
  const [notes, setNotes] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) {
      setError("請選擇日期與開始時間");
      return;
    }
    setError("");
    setSaving(true);
    const startAt = new Date(`${date}T${time}:00`);
    try {
      const res = await fetch(`/api/admin/bookings/${leadId}/onsite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startAt: startAt.toISOString(), notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "安排失敗");
        return;
      }
      window.location.reload();
    } catch {
      setError("安排失敗");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="font-semibold text-gray-900 mb-4">安排丈量拍片</h2>
      <p className="text-sm text-gray-600 mb-4">
        丈量拍片固定 120 分鐘，前後各 30 分鐘緩衝，不可與電話或其他丈量衝突。
      </p>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm">
            {error}
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            日期
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            開始時間
          </label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            備註
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
            placeholder="選填"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[hsl(var(--primary))] text-white font-medium py-2 px-4 hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "安排中…" : "安排丈量拍片"}
        </button>
      </form>
    </section>
  );
}
