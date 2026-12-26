export type ApiProduct = {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
  description: string | null;
};

/** null = ช่องยังไม่ได้ตั้งค่า */
export type SlotStatus = "AVAILABLE" | "UNAVAILABLE" | null;

export type ApiSlot = {
  id: number | null;
  slot_number: number;
  stock_quantity: number;
  status?: SlotStatus;
  product: ApiProduct | null;
};
export type MachineSlotsResponse = {
  machine: {
    machine_uuid: string;
    name: string;
    location: string;
    status: string;
    is_online: boolean;
  };
  slots: ApiSlot[];
};
export type MobileMachine = MachineSlotsResponse["machine"];

export type CustomerOrder = {
  order_number: number;
  machine_uuid: string;
  slot_number: number;
  amount: number;
  product: { name: string; image_url: string | null };
  payment_status: "PENDING" | "SUCCEEDED" | "FAILED" | "CANCELLED" | "EXPIRED";
  /** null = ยังไม่ชำระ หรือกำลังส่งคำสั่งเปิดช่อง */
  dispense_status: "COMMAND_SENT" | "NOT_DISPENSED" | null;
  /** ตู้รายงานว่าเปิดช่องแล้ว ตู้ที่ใช้เฟิร์มแวร์ก่อน 2.0.0 ไม่รายงาน */
  door_opened?: boolean;
  created_at: string;
  expires_at: string;
  payment_qr: string | null;
  mock_payment: boolean;
};

export type Cake = {
  id: string;
  productId: number;
  slotNumber: number;
  name: string;
  tagline: string;
  price: number;
  image: string;
  description: string;
  storage: string;
  stockQuantity: number;
  available: boolean;
};
