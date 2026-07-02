import { useEffect, useRef } from "react";
import { getPaymentWebSocketUrl } from "@/lib/api";
import { th } from "@/i18n/th";

// ─── constants ────────────────────────────────────────────────────────────────

const TERMINAL_STATUSES = new Set(["SUCCEEDED", "FAILED", "CANCELLED", "EXPIRED"]);
const HEARTBEAT_INTERVAL_MS = 30000;

// ─── types ────────────────────────────────────────────────────────────────────

export interface KioskCheckoutPayload {
  amount: number;
  slot_number: number;
  transaction_id: number;
  promptpay?: { image_url_png?: string; image_url_svg?: string } | null;
}

/**
 * union ของทุก event ที่ hook ส่งออกมาผ่าน onEvent callback
 *
 * STATUS          — payment_status ปกติ เช่น SUCCEEDED / FAILED / INVALIDATED …
 * KIOSK_CHECKOUT  — ตู้เริ่ม checkout ใหม่ พร้อม payload ครบ
 * CONNECTION_ERROR — WebSocket error / ไม่สามารถเชื่อมต่อได้
 */
export type PaymentEvent =
  | { type: "STATUS"; status: string }
  | { type: "KIOSK_CHECKOUT"; payload: KioskCheckoutPayload }
  | { type: "CONNECTION_ERROR"; message: string };

// ─── helpers ──────────────────────────────────────────────────────────────────

function normalizePaymentStatus(status: string | null | undefined): string | null {
  if (!status) return null;
  const s = status.toUpperCase();
  if (s === "SUCCEEDED" || s === "SUCCESS" || s === "PAID") return "SUCCEEDED";
  if (s === "FAILED" || s === "PAYMENT_FAILED") return "FAILED";
  if (s === "CANCELED") return "CANCELLED";
  if (s === "EXPIRED") return "EXPIRED";
  return s;
}

// map message.type → STATUS string สำหรับ event ที่ไม่ต้องแปลง payment_status
const SIMPLE_STATUS_MAP: Record<string, string> = {
  SESSION_INVALIDATED: "INVALIDATED",
  CART_UPDATED: "CART_UPDATED",
  KIOSK_SWITCH_CANCELLED: "KIOSK_SWITCH_CANCELLED",
};

// ─── hook ─────────────────────────────────────────────────────────────────────

/**
 * usePaymentWebSocket
 *
 * เชื่อมต่อ WebSocket และส่ง event กลับผ่าน onEvent callback
 *
 * **ไม่เก็บ state ไว้ภายใน hook เลย** — ทุก event ถูก fire ครั้งเดียวแล้วจบ
 * consumer รับผิดชอบ state ทั้งหมดเอง ป้องกัน effect re-run จาก stale state
 *
 * @param machineUuid  UUID ของตู้ที่ต้องการ subscribe
 * @param transactionId  filter เฉพาะ transaction นี้ (null = ทุก transaction)
 * @param enabled  เปิด/ปิด connection (false = disconnect ทันที)
 * @param onEvent  callback ที่ถูกเรียกทุกครั้งที่มี event ใหม่
 */
export function usePaymentWebSocket(
  machineUuid: string | null | undefined,
  transactionId: number | null | undefined,
  enabled: boolean,
  onEvent: (event: PaymentEvent) => void,
): void {
  // ใช้ ref เก็บ callback ล่าสุดเสมอ
  // → ไม่ต้องใส่ onEvent ใน dependency array ของ effect หลัก
  // → ป้องกัน WebSocket reconnect ทุกครั้งที่ parent re-render
  const onEventRef = useRef(onEvent);
  useEffect(() => {
    onEventRef.current = onEvent;
  });

  useEffect(() => {
    if (!enabled || !machineUuid) return;

    let closed = false;
    let heartbeatId: number | undefined;

    const ws = new WebSocket(getPaymentWebSocketUrl());

    // ── helpers ──────────────────────────────────────────────────────────────

    const emit = (event: PaymentEvent) => onEventRef.current(event);

    const stopHeartbeat = () => {
      if (heartbeatId !== undefined) {
        window.clearInterval(heartbeatId);
        heartbeatId = undefined;
      }
    };

    // ── handlers ─────────────────────────────────────────────────────────────

    ws.onopen = () => {
      if (closed) return;

      ws.send(
        JSON.stringify({
          action: "subscribe",
          machine_uuid: machineUuid,
          transaction_id: transactionId,
        }),
      );

      stopHeartbeat();
      heartbeatId = window.setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ action: "ping" }));
        }
      }, HEARTBEAT_INTERVAL_MS);
    };

    ws.onmessage = (event) => {
      if (closed) return;

      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(event.data as string);
      } catch {
        return;
      }

      // ── ข้ามทันที ─────────────────────────────────────────────────────────
      if (msg.type === "pong") return;

      // ── WebSocket error ───────────────────────────────────────────────────
      if (msg.type === "error") {
        emit({ type: "CONNECTION_ERROR", message: (msg.message as string) ?? th.wsError });
        return;
      }

      // ── filter transaction ────────────────────────────────────────────────
      const isTarget =
        !transactionId || Number(msg.transaction_id) === Number(transactionId);
      if (!isTarget) return;

      // ── KIOSK_CHECKOUT ────────────────────────────────────────────────────
      if (msg.type === "KIOSK_CHECKOUT") {
        emit({
          type: "KIOSK_CHECKOUT",
          payload: {
            amount: (msg.amount as number) ?? 0,
            slot_number: (msg.slot_number as number) ?? 0,
            transaction_id: (msg.transaction_id as number) ?? 0,
            promptpay:
              (msg.promptpay as KioskCheckoutPayload["promptpay"]) ?? null,
          },
        });
        // ไม่ปิด WS — session ยังไม่จบ
        return;
      }

      // ── simple status map ─────────────────────────────────────────────────
      if (msg.type && SIMPLE_STATUS_MAP[msg.type as string]) {
        emit({ type: "STATUS", status: SIMPLE_STATUS_MAP[msg.type as string] });
        return;
      }

      // ── payment events ────────────────────────────────────────────────────
      if (
        msg.type === "payment.updated" ||
        msg.type === "MOBILE_PAYMENT_SUCCESS" ||
        msg.type === "CHECKOUT_TRANSFERRED_TO_KIOSK"
      ) {
        const rawStatus =
          msg.type === "CHECKOUT_TRANSFERRED_TO_KIOSK"
            ? "SWITCH_TO_KIOSK"
            : ((msg.payment_status as string) ?? "SUCCEEDED");

        const status = normalizePaymentStatus(rawStatus);
        if (!status) return;

        emit({ type: "STATUS", status });

        if (TERMINAL_STATUSES.has(status)) {
          ws.close();
        }
      }
    };

    ws.onerror = () => {
      if (!closed) emit({ type: "CONNECTION_ERROR", message: th.wsConnectFailed });
    };

    ws.onclose = () => {
      stopHeartbeat();
    };

    // ── cleanup ───────────────────────────────────────────────────────────────
    return () => {
      closed = true;
      stopHeartbeat();
      if (
        ws.readyState === WebSocket.OPEN ||
        ws.readyState === WebSocket.CONNECTING
      ) {
        ws.close();
      }
    };
  }, [transactionId, machineUuid, enabled]);
  // หมายเหตุ: onEvent ไม่อยู่ใน deps เพราะใช้ ref แทน
}