import type { CustomerOrder, MachineSlotsResponse } from "@/types/api";
import { fetchWithTimeout, toApiError } from "@/lib/api/errors";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";
const base = () => (API_BASE ? API_BASE.replace(/\/$/, "") : window.location.origin);

let serverTimeOffset = 0;

export const getServerTime = () => Date.now() + serverTimeOffset;
export const getOrderSocketUrl = () => `${base().replace(/^http/, "ws")}/api/payments/ws`;

async function request<T>(path: string, { token, body, method = "GET" }: { token?: string | null; body?: unknown; method?: string } = {}) {
  const response = await fetchWithTimeout(`${base()}/api/customer${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const serverDate = response.headers.get("Date");
  if (serverDate) serverTimeOffset = new Date(serverDate).getTime() - Date.now();

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success !== true) throw toApiError(response.status, payload);
  return payload.data as T;
}

export const fetchMachine = (machineUuid: string) =>
  request<MachineSlotsResponse>(`/machines/${encodeURIComponent(machineUuid)}`);

/** previousToken: รายการที่ยังไม่จ่ายของเครื่องนี้จะถูกยกเลิกก่อน สินค้าจึงไม่ถูกจองค้าง */
export const createOrder = (machineUuid: string, slotNumber: number, previousToken: string | null) =>
  request<{ token: string; order: CustomerOrder }>(`/machines/${encodeURIComponent(machineUuid)}/orders`, {
    method: "POST",
    token: previousToken,
    body: { slot_number: slotNumber },
  });

const orderRequest = (path: string, token: string, method?: string) =>
  request<{ order: CustomerOrder }>(`/orders/current${path}`, { token, method }).then(({ order }) => order);

export const fetchOrder = (token: string) => orderRequest("", token);
export const fetchOrderWithPayment = (token: string) => orderRequest("?payment=true", token);
export const cancelOrder = (token: string) => orderRequest("/cancel", token, "POST");
export const mockPayOrder = (token: string) => orderRequest("/mock-pay", token, "POST");
