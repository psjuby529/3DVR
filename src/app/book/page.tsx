import Link from "next/link";
import { BookingForm } from "@/components/BookingForm";

export default function BookPage() {
  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-lg mx-auto">
        <Link href="/" className="text-sm text-blue-600 hover:underline mb-4 inline-block">
          ← 返回首頁
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          預約 30 分鐘電話訪談
        </h1>
        <p className="text-gray-600 mb-6">
          填寫以下資料並選擇時段。完成後我們將與您聯繫確認；電話後會安排現場丈量與拍片，未丈量不接設計。
        </p>
        <BookingForm />
      </div>
    </div>
  );
}
