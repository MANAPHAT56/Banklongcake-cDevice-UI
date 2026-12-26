import { th } from "@/i18n/th";

export type ApiError = Error & { status?: number; code?: string };

const TIMEOUT_MS = 15000;

/** ข้อความจาก backend เป็นภาษาอังกฤษสำหรับนักพัฒนา ลูกค้าเห็นเฉพาะข้อความในตารางนี้ */
const MESSAGE_BY_CODE: Record<string, string> = {
  SLOT_UNAVAILABLE: th.slotUnavailableError,
  OUT_OF_STOCK: th.outOfStockError,
  SLOT_EMPTY: th.outOfStockError,
  MACHINE_UNAVAILABLE: th.machineUnavailableDesc,
  MACHINE_OFFLINE: th.machineUnavailableDesc,
  RATE_LIMIT_EXCEEDED: th.rateLimited,
  SLOT_RESERVED: th.slotReservedError,
  ORDER_ALREADY_PAID: th.alreadyPaid,
  PAYMENT_PROVIDER_ERROR: th.qrUnavailable,
};

function createApiError(message: string, status?: number, code?: string): ApiError {
  return Object.assign(new Error(message), { status, code });
}

export function toApiError(
  status: number,
  payload: { code?: string; error?: { code?: string } },
): ApiError {
  const code = payload.error?.code ?? payload.code;
  return createApiError(MESSAGE_BY_CODE[code ?? ""] ?? th.requestFailed, status, code);
}

export async function fetchWithTimeout(url: string, options: RequestInit): Promise<Response> {
  try {
    return await fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (err) {
    const timedOut = err instanceof DOMException && err.name === "TimeoutError";
    throw timedOut
      ? createApiError(th.requestTimeout, undefined, "TIMEOUT")
      : createApiError(th.networkError, undefined, "NETWORK_ERROR");
  }
}
