import Link from "next/link";
import { BookingForm } from "@/components/BookingForm";

export const dynamic = "force-dynamic";

async function getCases() {
  try {
    const base = process.env.NEXTAUTH_URL || "http://localhost:3000";
    const res = await fetch(`${base}/api/cases`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const cases = await getCases();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <header className="bg-[hsl(222,47%,18%)] text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            室內3D設計・VR漫遊體驗
          </h1>
          <p className="text-lg text-white/90 mb-6">
            丈量 → 平面 → 3D → VR → 粗估預算（成交工具）
          </p>
          <Link
            href="#booking"
            className="inline-block rounded-lg bg-[hsl(43,96%,56%)] text-[hsl(222,47%,11%)] font-semibold py-3 px-8 hover:opacity-90"
          >
            立即預約 30 分鐘電話訪談
          </Link>
        </div>
      </header>

      {/* 亮點 */}
      <section className="py-12 px-4 max-w-4xl mx-auto">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 text-center">
          為什麼選擇我們
        </h2>
        <ul className="grid gap-4 md:grid-cols-2 text-gray-700">
          <li className="rounded-lg border border-gray-200 p-4">
            讓買方更快決定
          </li>
          <li className="rounded-lg border border-gray-200 p-4">
            讓房仲更好成交
          </li>
          <li className="rounded-lg border border-gray-200 p-4">
            讓賣方包裝未來
          </li>
          <li className="rounded-lg border border-gray-200 p-4">
            粗估成本更安心
          </li>
        </ul>
      </section>

      {/* 價格 */}
      <section className="py-12 px-4 bg-gray-50">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 text-center">
            價格方案
          </h2>
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-gray-700 space-y-2">
            <p><strong>限時方案（40 坪內）</strong></p>
            <p>前 5 名：16,888 元</p>
            <p>第 6–10 名：18,888 元</p>
            <p>原價：20,000 元</p>
            <p className="text-sm text-gray-500 mt-4">
              超過 40 坪每坪加收 500 元；新北部分地區加價 1,000–2,000 元。
            </p>
            <p className="text-sm text-amber-700 mt-2 font-medium">
              ※ 未丈量不接設計，現場丈量與拍片為必做流程。
            </p>
          </div>
        </div>
      </section>

      {/* 案例 */}
      {cases.length > 0 && (
        <section className="py-12 px-4 max-w-4xl mx-auto">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 text-center">
            案例參考
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {cases.map((c: { id: string; title: string; coverImageUrl: string; vrLinkUrl?: string; description?: string }) => (
              <article
                key={c.id}
                className="rounded-xl border border-gray-200 overflow-hidden bg-white"
              >
                <img
                  src={c.coverImageUrl}
                  alt={c.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900">{c.title}</h3>
                  {c.description && (
                    <p className="text-sm text-gray-600 mt-1">{c.description}</p>
                  )}
                  {c.vrLinkUrl && (
                    <a
                      href={c.vrLinkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-2 text-sm text-blue-600 hover:underline"
                    >
                      看 VR 漫遊 →
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 預約表單 */}
      <section id="booking" className="py-12 px-4 bg-gray-50">
        <div className="max-w-lg mx-auto">
          <h2 className="text-xl font-semibold text-gray-900 mb-2 text-center">
            預約 30 分鐘電話訪談
          </h2>
          <p className="text-sm text-gray-600 mb-6 text-center">
            填寫後我們將與您確認。電話訪談後會安排現場丈量與拍片，未丈量不接設計。
          </p>
          <BookingForm />
        </div>
      </section>

      <footer className="py-8 px-4 text-center text-sm text-gray-500 border-t">
        <p>免費丈量範圍：台北市 / 三重 / 蘆洲 / 板橋</p>
        <p className="mt-1">挑戰全台 CP 值最高的室內設計・幫房仲提供成交率・幫購屋方提前評估成本・幫買方更快做決定・幫賣方包裝未來</p>
      </footer>
    </div>
  );
}
