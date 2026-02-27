"use client";

import { useState } from "react";

const WEEKDAY = ["日", "一", "二", "三", "四", "五", "六"];

type Rule = {
  id: string;
  weekday: number;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  enabled: boolean;
};

type BlackoutItem = { date: string; reason: string };

type Props = {
  initialRules: Rule[];
  initialBlackout: BlackoutItem[];
};

export function AvailabilityPageClient({
  initialRules,
  initialBlackout,
}: Props) {
  const [rules, setRules] = useState(initialRules);
  const [blackout, setBlackout] = useState(initialBlackout);
  const [blockForm, setBlockForm] = useState({
    date: "",
    startTime: "",
    endTime: "",
    notes: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const addBlackout = async () => {
    const date = (document.getElementById("blackout-date") as HTMLInputElement)
      ?.value;
    const reason = (document.getElementById("blackout-reason") as HTMLInputElement)
      ?.value;
    if (!date) {
      setError("請選擇日期");
      return;
    }
    setError("");
    try {
      const res = await fetch("/api/admin/blackout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, reason: reason || undefined }),
      });
      if (!res.ok) throw new Error("新增失敗");
      setBlackout((prev) => [...prev, { date, reason: reason || "" }].sort((a, b) => a.date.localeCompare(b.date)));
      setMessage("已新增不可預約日");
    } catch {
      setError("新增失敗");
    }
  };

  const createBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockForm.date || !blockForm.startTime || !blockForm.endTime) {
      setError("請填寫日期與起迄時間");
      return;
    }
    setError("");
    try {
      const startAt = new Date(`${blockForm.date}T${blockForm.startTime}:00`);
      const endAt = new Date(`${blockForm.date}T${blockForm.endTime}:00`);
      const res = await fetch("/api/admin/block", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startAt: startAt.toISOString(),
          endAt: endAt.toISOString(),
          notes: blockForm.notes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "建立失敗");
      setMessage("已建立佔用時段");
      setBlockForm({ date: "", startTime: "", endTime: "", notes: "" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "建立失敗");
    }
  };

  const toggleRule = async (rule: Rule) => {
    try {
      const res = await fetch("/api/admin/availability", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: rule.id, enabled: !rule.enabled }),
      });
      if (!res.ok) throw new Error();
      setRules((prev) =>
        prev.map((r) =>
          r.id === rule.id ? { ...r, enabled: !r.enabled } : r
        )
      );
      setMessage("已更新規則");
    } catch {
      setError("更新失敗");
    }
  };

  return (
    <div className="space-y-8">
      {message && (
        <div className="rounded-lg bg-green-50 border border-green-200 text-green-700 px-3 py-2 text-sm">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm">
          {error}
        </div>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-gray-900 mb-4">每週可預約規則（電話 30 分鐘一格）</h2>
        <p className="text-sm text-gray-500 mb-4">
          預設：週一至週日 10:00–20:00，30 分鐘一格，可預約未來 14 天。
        </p>
        <ul className="space-y-2 text-sm">
          {rules.map((r) => (
            <li key={r.id} className="flex items-center gap-4">
              <span>週{WEEKDAY[r.weekday]}</span>
              <span>{r.startTime} – {r.endTime}</span>
              <button
                type="button"
                onClick={() => toggleRule(r)}
                className={`rounded px-2 py-1 text-xs ${r.enabled ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"}`}
              >
                {r.enabled ? "開啟" : "關閉"}
              </button>
            </li>
          ))}
        </ul>
        {rules.length === 0 && (
          <p className="text-gray-500">尚無規則，請執行 seed 建立預設規則。</p>
        )}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-gray-900 mb-4">不可預約日（Blackout）</h2>
        <div className="flex gap-2 mb-4">
          <input
            id="blackout-date"
            type="date"
            className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
          <input
            id="blackout-reason"
            type="text"
            placeholder="原因（選填）"
            className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900 flex-1"
          />
          <button
            type="button"
            onClick={addBlackout}
            className="rounded-lg bg-[hsl(var(--primary))] text-white font-medium py-2 px-4 hover:opacity-90"
          >
            新增
          </button>
        </div>
        <ul className="text-sm text-gray-600">
          {blackout.map((b) => (
            <li key={b.date}>
              {b.date} {b.reason && `— ${b.reason}`}
            </li>
          ))}
          {blackout.length === 0 && <li className="text-gray-500">無</li>}
        </ul>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-gray-900 mb-4">建立佔用（BLOCK）</h2>
        <p className="text-sm text-gray-500 mb-4">
          手動佔用某時段，該時段將不會出現在客戶可預約選項中。
        </p>
        <form onSubmit={createBlock} className="space-y-4 max-w-md">
          <div className="flex gap-2">
            <input
              type="date"
              value={blockForm.date}
              onChange={(e) =>
                setBlockForm((f) => ({ ...f, date: e.target.value }))
              }
              className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
            />
            <input
              type="time"
              value={blockForm.startTime}
              onChange={(e) =>
                setBlockForm((f) => ({ ...f, startTime: e.target.value }))
              }
              className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
            />
            <input
              type="time"
              value={blockForm.endTime}
              onChange={(e) =>
                setBlockForm((f) => ({ ...f, endTime: e.target.value }))
              }
              className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
            />
          </div>
          <input
            type="text"
            value={blockForm.notes}
            onChange={(e) =>
              setBlockForm((f) => ({ ...f, notes: e.target.value }))
            }
            placeholder="備註（選填）"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
          <button
            type="submit"
            className="rounded-lg bg-[hsl(var(--primary))] text-white font-medium py-2 px-4 hover:opacity-90"
          >
            建立佔用
          </button>
        </form>
      </section>
    </div>
  );
}
