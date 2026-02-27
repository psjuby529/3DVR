import Link from "next/link";
import type { Session } from "next-auth";
import { AdminNavSignOut } from "./AdminNavSignOut";

export function AdminNav({ session }: { session: Session | null }) {
  if (!session?.user) return null;
  return (
    <nav className="border-b border-gray-200 bg-white px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center gap-6">
        <Link href="/admin" className="font-semibold text-gray-900">
          松本霖後台
        </Link>
        <Link href="/admin/bookings" className="text-gray-600 hover:text-gray-900 text-sm">
          預約列表
        </Link>
        <Link href="/admin/availability" className="text-gray-600 hover:text-gray-900 text-sm">
          可預約時段
        </Link>
        <Link href="/admin/cases" className="text-gray-600 hover:text-gray-900 text-sm">
          案例管理
        </Link>
        <span className="text-sm text-gray-500 ml-auto">{session.user.email}</span>
        <AdminNavSignOut />
      </div>
    </nav>
  );
}
