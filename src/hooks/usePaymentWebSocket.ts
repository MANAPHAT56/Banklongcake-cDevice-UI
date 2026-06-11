import { useEffect, useRef, useState } from "react";
import { getPaymentWebSocketUrl } from "@/lib/api";
import { th } from "@/i18n/th";

const TERMINAL_STATUSES = new Set(["SUCCEEDED", "FAILED", "CANCELLED", "EXPIRED"]);

function normalizePaymentStatus(status: string | null | undefined) {
  if (!status) return null;
  const normalized = status.toUpperCase();

  if (normalized === "SUCCEEDED" || normalized === "SUCCESS" || normalized === "PAID") {
    return "SUCCEEDED";
  }

  if (normalized === "FAILED" || normalized === "PAYMENT_FAILED") {
    return "FAILED";
  }

  if (normalized === "CANCELED") {
    return "CANCELLED";
  }

  if (normalized === "EXPIRED") {
    return "EXPIRED";
  }

  return normalized;
}

const HEARTBEAT_INTERVAL_MS = 30000;

export interface KioskCheckoutPayload {
  amount: number;
  slot_number: number;
  transaction_id: number;
  promptpay?: {
    image_url_png?: string;
    image_url_svg?: string;
  } | null;
}

export function usePaymentWebSocket(
  machineUuid: string | null | undefined,
  transactionId: number | null | undefined,
  enabled: boolean
) {
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [kioskCheckoutPayload, setKioskCheckoutPayload] = useState<KioskCheckoutPayload | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!enabled || !machineUuid) {
      setPaymentStatus(null);
      setConnectionError(null);
      setKioskCheckoutPayload(null);
      return undefined;
    }

    let closed = false;
    let heartbeatIntervalId: number | undefined;

    const ws = new WebSocket(getPaymentWebSocketUrl());
    wsRef.current = ws;

    const stopHeartbeat = () => {
      if (heartbeatIntervalId !== undefined) {
        window.clearInterval(heartbeatIntervalId);
        heartbeatIntervalId = undefined;
      }
    };

    ws.onopen = () => {
      if (closed) return;
      setConnectionError(null);

      ws.send(JSON.stringify({
        action: "subscribe",
        machine_uuid: machineUuid,
        transaction_id: transactionId,
      }));

      stopHeartbeat();
      heartbeatIntervalId = window.setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ action: "ping" }));
        }
      }, HEARTBEAT_INTERVAL_MS);
    };

    ws.onmessage = (event) => {
      if (closed) return;

      let message: {
        type?: string;
        transaction_id?: number;
        payment_status?: string;
        message?: string;
        amount?: number;
        slot_number?: number;
        promptpay?: {
          image_url_png?: string;
          image_url_svg?: string;
        } | null;
      };

      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }

      if (message.type === "pong") return;

      if (message.type === "error") {
        setConnectionError(message.message ?? th.wsError);
        return;
      }

      const isTargetTransaction =
        !transactionId || Number(message.transaction_id) === Number(transactionId);

      if (!isTargetTransaction) return;

      if (message.type === "SESSION_INVALIDATED") {
        setPaymentStatus("INVALIDATED");
        setConnectionError(null);
        return;
      }

      if (message.type === "CART_UPDATED") {
        setPaymentStatus("CART_UPDATED");
        setConnectionError(null);
        return;
      }

      if (message.type === "KIOSK_SWITCH_CANCELLED") {
        setPaymentStatus("KIOSK_SWITCH_CANCELLED");
        setConnectionError(null);
        // ไม่ปิด WS เพราะ mobile อาจยังต้องรอจ่ายต่อ
        return;
      }

      if (message.type === "KIOSK_CHECKOUT") {
        // เก็บ payload ทั้งหมดไว้ให้ mobile-entry ใช้อัปเดต session โดยตรง
        // โดยไม่ต้องรอ API call
        setKioskCheckoutPayload({
          amount: message.amount ?? 0,
          slot_number: message.slot_number ?? 0,
          transaction_id: message.transaction_id ?? 0,
          promptpay: message.promptpay ?? null,
        });
        setPaymentStatus("KIOSK_CHECKOUT");
        setConnectionError(null);
        // ไม่ปิด WS เพราะ session ยังไม่จบ
        return;
      }

      if (
        message.type === "payment.updated" ||
        message.type === "MOBILE_PAYMENT_SUCCESS" ||
        message.type === "CHECKOUT_TRANSFERRED_TO_KIOSK"
      ) {
        const status = normalizePaymentStatus(
          message.type === "CHECKOUT_TRANSFERRED_TO_KIOSK"
            ? "SWITCH_TO_KIOSK"
            : message.payment_status ?? "SUCCEEDED",
        );
        setPaymentStatus(status);
        setConnectionError(null);

        if (status && TERMINAL_STATUSES.has(status)) {
          ws.close();
        }
      }
    };

    ws.onerror = () => {
      if (!closed) {
        setConnectionError(th.wsConnectFailed);
      }
    };

    ws.onclose = () => {
      wsRef.current = null;
      stopHeartbeat();
    };

    return () => {
      closed = true;
      stopHeartbeat();
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
      wsRef.current = null;
    };
  }, [transactionId, machineUuid, enabled]);

  return { paymentStatus, connectionError, kioskCheckoutPayload };
}