/**
 * 初始化或重置後台 Admin 帳號
 * 從 .env 讀取 ADMIN_EMAIL / ADMIN_PASSWORD，寫入 DB user 表（create 或 update 密碼）
 * 執行：npx tsx scripts/reset-admin.ts（請在專案根目錄執行，且 DATABASE_URL 已設定）
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  if (!process.env.DATABASE_URL?.trim()) {
    console.error("ERROR: .env 缺少 DATABASE_URL");
    process.exit(1);
  }
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email?.trim()) {
    console.error("ERROR: .env 缺少 ADMIN_EMAIL");
    process.exit(1);
  }
  if (!password?.trim()) {
    console.error("ERROR: .env 缺少 ADMIN_PASSWORD");
    process.exit(1);
  }

  const existing = await prisma.user.findUnique({ where: { email: email.trim() } });
  const hashed = await hash(password.trim(), 10);

  if (existing) {
    await prisma.user.update({
      where: { email: email.trim() },
      data: { password: hashed, name: existing.name ?? "Admin" },
    });
    console.log("Admin reset");
  } else {
    await prisma.user.create({
      data: {
        email: email.trim(),
        name: "Admin",
        password: hashed,
      },
    });
    console.log("Admin created");
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
