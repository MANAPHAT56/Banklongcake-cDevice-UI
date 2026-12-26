import type { ApiSlot } from "@/types/api";

export type SlotState = "UNCONFIGURED" | "UNAVAILABLE" | "EMPTY" | "STOCKED";

/** สถานะปิดใช้งานมาก่อนจำนวนสินค้าเสมอ และใช้ตัดสินแค่การแสดงผล: backend ตรวจซ้ำทุกครั้งที่สั่งซื้อ */
export function getSlotState(slot: ApiSlot): SlotState {
  if (!slot.product) return "UNCONFIGURED";
  if (slot.status === "UNAVAILABLE") return "UNAVAILABLE";
  return slot.stock_quantity > 0 ? "STOCKED" : "EMPTY";
}
