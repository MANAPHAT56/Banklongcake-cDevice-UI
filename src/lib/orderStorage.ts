const key = (machineUuid: string) => `banklongcake.order.${machineUuid}`;

/**
 * เก็บสิทธิ์ดูรายการไว้ในเครื่อง ลูกค้าสลับไปแอปธนาคารหรือรีเฟรชแล้วกลับมาที่รายการเดิมได้
 * โหมดส่วนตัวบางเบราว์เซอร์ห้ามใช้ storage: ยังสั่งซื้อได้ แค่กลับมาต่อหลังรีเฟรชไม่ได้
 */
export function readOrderToken(machineUuid: string): string | null {
  try {
    return localStorage.getItem(key(machineUuid));
  } catch {
    return null;
  }
}

export function writeOrderToken(machineUuid: string, token: string | null) {
  try {
    if (token) localStorage.setItem(key(machineUuid), token);
    else localStorage.removeItem(key(machineUuid));
  } catch {
    // ดูหมายเหตุด้านบน
  }
}
