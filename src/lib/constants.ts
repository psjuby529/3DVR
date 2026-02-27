// PRD 鎖定參數
export const SLOT_MINUTES = 30;
export const ONSITE_DURATION_MINUTES = 120;
export const ONSITE_BUFFER_BEFORE = 30;
export const ONSITE_BUFFER_AFTER = 30;
export const BOOKING_WINDOW_DAYS = 14;

export const REGIONS = [
  "北投",
  "士林",
  "中山大同",
  "大安信義",
  "三重新莊",
  "其他",
] as const;

export const PURPOSES = [
  "買方決策",
  "房仲成交工具",
  "投資評估",
  "賣方包裝",
] as const;
