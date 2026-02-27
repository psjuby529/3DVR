import Link from "next/link";

export default function BookingSuccessPage({
  searchParams,
}: {
  searchParams: { bookingId?: string };
}) {
  const bookingId = searchParams.bookingId;

  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-md mx-auto text-center">
        <div className="rounded-full bg-green-100 w-16 h-16 flex items-center justify-center mx-auto mb-6 text-green-600 text-2xl">
          ✓
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">預約成功</h1>
        <p className="text-gray-600 mb-6">
          我們已收到您的預約，將於預約時段前與您聯繫確認。
        </p>
        {bookingId && (
          <p className="text-sm text-gray-500 mb-6">
            預約編號：{bookingId}
          </p>
        )}
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-800 mb-8">
          <p className="font-medium mb-1">注意事項：</p>
          <ul className="list-disc list-inside space-y-1">
            <li>電話訪談後將安排現場丈量與拍片。</li>
            <li>未完成丈量與現場拍片，恕不接設計案。</li>
            <li>若有任何問題，請以預約時留下的聯絡方式與我們聯繫。</li>
          </ul>
        </div>
        <Link
          href="/"
          className="inline-block rounded-lg bg-[hsl(var(--primary))] text-white font-medium py-2 px-6 hover:opacity-90"
        >
          返回首頁
        </Link>
      </div>
    </div>
  );
}
