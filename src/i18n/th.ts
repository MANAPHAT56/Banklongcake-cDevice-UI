export const BRAND = "บ้านกล่องเค้ก";

export const th = {
  brand: BRAND,
  back: "กลับ",
  close: "ปิด",
  retry: "ลองอีกครั้ง",
  slot: (n: number | string) => `ช่อง ${n}`,
  baht: (amount: number) =>
    `฿${amount.toLocaleString("th-TH", { maximumFractionDigits: 2 })}`,
  timeLeft: "เวลาที่เหลือ",

  // เข้าหน้า
  loadingSession: "กำลังโหลดรายการสินค้า",
  loadFailed: "โหลดรายการสินค้าไม่สำเร็จ",
  scanAgain: "สแกน QR ที่หน้าตู้เพื่อเริ่มสั่งซื้อ",
  machineNotFound: "ไม่พบตู้นี้",
  orderLoadFailed: "โหลดรายการของคุณไม่สำเร็จ",

  // เลือกสินค้า
  products: "เลือกสินค้า",
  readyCount: (n: number) => (n > 0 ? `พร้อมขาย ${n} ช่อง` : "ตอนนี้ไม่มีสินค้าพร้อมขาย"),
  noProducts: "ตู้นี้ยังไม่มีสินค้า",
  noProductsDesc: "ลองดูตู้อื่นใกล้คุณ หรือกลับมาใหม่ภายหลัง",
  inStock: (n: number) => `เหลือ ${n} ชิ้น`,
  soldOut: "สินค้าหมด",
  slotUnavailable: "ปิดชั่วคราว",
  slotUnavailableDesc: "ช่องนี้ยังไม่เปิดขาย เลือกสินค้าจากช่องอื่นได้",
  soldOutDesc: "สินค้าในช่องนี้หมดแล้ว เลือกสินค้าจากช่องอื่นได้",
  slotClosedWhileOrdering: (n: number) =>
    `ช่อง ${n} ปิดชั่วคราว เลือกสินค้าจากช่องอื่นได้ ถ้าคุณเพิ่งโอนเงินไป ให้ติดต่อเจ้าหน้าที่ประจำตู้`,
  stockRefreshFailed: "อัปเดตสถานะสินค้าไม่ได้ ข้อมูลที่เห็นอาจไม่ใช่ล่าสุด",
  buy: (amount: number) => `ซื้อ ฿${amount.toLocaleString("th-TH", { maximumFractionDigits: 2 })}`,
  payAtMachine: "ช่องจะเปิดทันทีที่เงินเข้า ชำระเงินเมื่อคุณอยู่หน้าตู้แล้ว",

  // ชำระเงิน
  yourOrder: "สินค้าที่เลือก",
  payWithPromptPay: "ชำระด้วยพร้อมเพย์",
  promptPayQr: "QR พร้อมเพย์สำหรับชำระเงิน",
  saveQr: "บันทึก QR ลงเครื่อง",
  paySteps: ["บันทึก QR ลงเครื่อง", "เปิดแอปธนาคาร แล้วเลือกสแกนจากรูปภาพ", "ชำระเงิน แล้วกลับมาหน้านี้"],
  saveQrFallback: "ถ้าบันทึกไม่ได้ ให้แตะค้างที่ QR หรือจับภาพหน้าจอ",
  waitingConfirmation: "รอยืนยันการชำระเงิน",
  orderNumber: (id: number) => `รายการเลขที่ ${id}`,
  cancelOrder: "ยกเลิกและเลือกใหม่",
  mockPay: "จำลองการชำระเงิน (โหมดทดสอบ)",
  qrUnavailable: "สร้าง QR ชำระเงินไม่สำเร็จ ลองอีกครั้ง",
  doNotPayNow: "ตู้ขาดการเชื่อมต่อ อย่าเพิ่งชำระเงิน QR จะกลับมาเมื่อตู้พร้อม",
  paymentNotCompleted: "การชำระเงินไม่สำเร็จ เลือกสินค้าเพื่อลองใหม่",
  orderExpired: "หมดเวลาชำระเงิน เลือกสินค้าอีกครั้งเพื่อรับ QR ใหม่",
  orderCancelled: "ยกเลิกรายการแล้ว",
  alreadyPaid: "ได้รับเงินของรายการนี้แล้ว กำลังตรวจผล",

  // ผลลัพธ์
  paymentSuccess: "ชำระเงินสำเร็จ",
  slotOpened: (n: number | string) => `ช่อง ${n} เปิดแล้ว รับสินค้าได้เลย`,
  collectAt: (n: number | string) => `รับสินค้าที่ช่อง ${n}`,
  doorNotOpen: (id: number) =>
    `ถ้าประตูไม่เปิด แจ้งเลขที่รายการ ${id} กับเจ้าหน้าที่ประจำตู้`,
  paidNotDispensed: "ชำระเงินแล้ว แต่ตู้ยังไม่ได้จ่ายสินค้า",
  paidNotDispensedDesc: (id: number) =>
    `ไม่ต้องชำระซ้ำ แจ้งเลขที่รายการ ${id} กับเจ้าหน้าที่ประจำตู้เพื่อรับสินค้าหรือขอเงินคืน`,
  openingSlot: (n: number) => `กำลังเปิดช่อง ${n}`,
  orderMore: "เลือกสินค้าเพิ่ม",

  // ตู้และการเชื่อมต่อ
  machineUnavailable: "ตู้ยังไม่พร้อมให้บริการ",
  machineUnavailableDesc: "ตอนนี้ตู้ไม่พร้อมขาย หน้านี้จะกลับมาเองเมื่อตู้พร้อม",
  slotUnavailableError: "ช่องนี้ปิดชั่วคราว เลือกสินค้าจากช่องอื่น",
  slotReservedError: "มีลูกค้าอื่นกำลังชำระเงินชิ้นสุดท้าย ลองใหม่ภายหลังหรือเลือกช่องอื่น",
  outOfStockError: "สินค้าในช่องนี้หมดแล้ว เลือกสินค้าจากช่องอื่น",
  rateLimited: "ส่งคำขอถี่เกินไป รอสักครู่แล้วลองอีกครั้ง",
  requestFailed: "ทำรายการไม่สำเร็จ ลองอีกครั้ง",
  requestTimeout: "ระบบใช้เวลานานเกินไป ลองอีกครั้ง",
  networkError: "เชื่อมต่ออินเทอร์เน็ตไม่ได้ ตรวจสัญญาณแล้วลองอีกครั้ง",
  wsConnectFailed: "การเชื่อมต่อขาดช่วง กำลังเชื่อมต่อใหม่",

  pageNotFound: "ไม่พบหน้านี้",
  pageLoadFailed: "เปิดหน้านี้ไม่สำเร็จ",
  pageLoadFailedDesc: "ลองอีกครั้ง หรือสแกน QR ที่หน้าตู้ใหม่",

  // ใช้เฉพาะ CakeCard และ SuccessModal ซึ่งไม่มีหน้าใดเรียกใช้แล้ว
  viewDetails: "ดูรายละเอียด",
  thankYou: `ขอบคุณที่ใช้บริการ ${BRAND}`,
  product: "สินค้า",
  price: "ราคา",
  machineId: "หมายเลขตู้",
  productSlot: "ช่องสินค้า",
  transactionTime: "เวลาทำรายการ",
  dispensing: "กำลังจ่ายสินค้า กรุณารอรับสินค้าที่ช่องรับสินค้า",
  backToProducts: "กลับหน้าสินค้า",
} as const;
