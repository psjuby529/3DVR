"use client";

import { signOut } from "next-auth/react";

export function AdminNavSignOut() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/admin/login" })}
      className="text-sm text-red-600 hover:underline"
    >
      登出
    </button>
  );
}
