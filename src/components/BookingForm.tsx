"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { REGIONS, PURPOSES } from "@/lib/constants";

type Slot = { start: string; end: string; label: string };

export function BookingForm() {
  const router = useRouter();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    lineId: "",
    email: "",
    region: "",
    areaPing: "",
    purpose: "",
    slotStart: "",
    slotEnd: "",
  });

  useEffect(() => {
    fetch("/api/slots")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setSlots(data);
        else setSlots([]);
      })
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, []);

  const selectedSlot = slots.find((s) => s.start === form.slotStart);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim() || !form.phone.trim()) {
      setError("請填寫姓名與手機");
      return;
    }
    if (!form.region) {
      setError("請選擇物件區域");
      return;
    }
    if (!form.purpose) {
      setError("請選擇需求目的");
      return;
    }
    if (!form.slotStart || !form.slotEnd) {
      setError("請選擇預約時段");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          lineId: form.lineId.trim() || undefined,
          email: form.email.trim() || undefined,
          region: form.region,
          areaPing: form.areaPing ? Number(form.areaPing) : undefined,
          purpose: form.purpose,
          slotStart: form.slotStart,
          slotEnd: form.slotEnd,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "預約失敗");
        return;
      }
      router.push(`/booking/success?bookingId=${data.bookingId}`);
    } catch {
      setError("預約失敗，請稍後再試");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto">
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-2 text-sm">
          {error}
        </div>
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          姓名 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="您的姓名"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          手機 <span className="text-red-500">*</span>
        </label>
        <input
          type="tel"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="09xxxxxxxx"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Line ID</label>
        <input
          type="text"
          value={form.lineId}
          onChange={(e) => setForm((f) => ({ ...f, lineId: e.target.value }))}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="選填"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="選填"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          物件區域 <span className="text-red-500">*</span>
        </label>
        <select
          value={form.region}
          onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">請選擇</option>
          {REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">坪數（可估）</label>
        <input
          type="number"
          min="1"
          step="0.1"
          value={form.areaPing}
          onChange={(e) => setForm((f) => ({ ...f, areaPing: e.target.value }))}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="例：25"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          需求目的 <span className="text-red-500">*</span>
        </label>
        <select
          value={form.purpose}
          onChange={(e) => setForm((f) => ({ ...f, purpose: e.target.value }))}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">請選擇</option>
          {PURPOSES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          預約時段（30 分鐘電話訪談） <span className="text-red-500">*</span>
        </label>
        {loading ? (
          <p className="text-sm text-gray-500">載入可預約時段中…</p>
        ) : slots.length === 0 ? (
          <p className="text-sm text-amber-600">目前無可預約時段，請稍後再試或聯繫我們。</p>
        ) : (
          <select
            value={form.slotStart}
            onChange={(e) => {
              const s = slots.find((x) => x.start === e.target.value);
              setForm((f) => ({
                ...f,
                slotStart: s?.start ?? "",
                slotEnd: s?.end ?? "",
              }));
            }}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">請選擇</option>
            {slots.map((s) => (
              <option key={s.start} value={s.start}>
                {s.label}
              </option>
            ))}
          </select>
        )}
      </div>
      <button
        type="submit"
        disabled={submitting || loading || !selectedSlot}
        className="w-full rounded-lg bg-[hsl(var(--primary))] text-white font-medium py-3 px-4 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? "送出中…" : "確認預約"}
      </button>
    </form>
  );
}
