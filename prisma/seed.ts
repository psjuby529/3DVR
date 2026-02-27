import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Seed 僅負責 demo 資料：可預約規則、範例案例。
 * Admin 帳號請用：npx tsx scripts/reset-admin.ts（依 .env 的 ADMIN_EMAIL / ADMIN_PASSWORD）
 */
async function main() {
  const rulesCount = await prisma.availabilityRule.count();
  if (rulesCount === 0) {
    for (let w = 0; w <= 6; w++) {
      await prisma.availabilityRule.create({
        data: {
          weekday: w,
          startTime: "10:00",
          endTime: "20:00",
          slotMinutes: 30,
          enabled: true,
        },
      });
    }
    console.log("Availability rules: 7 days, 10:00–20:00, 30 min slots");
  } else {
    console.log("Availability rules already exist, skip.");
  }

  // 可選：建立一筆範例案例（圖片 URL 可之後在後台改）
  const existingCase = await prisma.case.findFirst();
  if (!existingCase) {
    await prisma.case.create({
      data: {
        title: "範例案例",
        coverImageUrl: "https://placehold.co/600x400?text=案例封面",
        description: "上架圖片後在後台編輯此案例。",
        orderIndex: 0,
      },
    });
    console.log("Created sample case.");
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
