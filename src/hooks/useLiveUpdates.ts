import { useEffect, useRef } from "react";
import { getOrderSocketUrl } from "@/lib/api";
import type { SlotStatus } from "@/types/api";

const HEARTBEAT_MS = 30000;
const RECONNECT_MS = 3000;

type Handlers = {
  onOrder: (reason: string | null) => void;
  onSlotStatus: (slotNumber: number, status: SlotStatus) => void;
};

/** แจ้งสดจากตู้และรายการของตัวเอง ถ้าหลุดจะต่อใหม่เอง ข้อมูลจริงยังมาจาก API */
export function useLiveUpdates(machineUuid: string, orderToken: string | null, handlers: Handlers) {
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });

  useEffect(() => {
    let closed = false;
    let heartbeat: number | undefined;
    let reconnect: number | undefined;
    let ws: WebSocket;

    const connect = () => {
      ws = new WebSocket(getOrderSocketUrl());
      ws.onopen = () => {
        if (closed) return ws.close();
        ws.send(JSON.stringify({ action: "subscribe", machine_uuid: machineUuid, order_token: orderToken ?? undefined }));
        heartbeat = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ action: "ping" }));
        }, HEARTBEAT_MS);
      };
      ws.onmessage = ({ data }) => {
        if (closed) return;
        const message = JSON.parse(data as string);
        if (message.type === "ORDER_UPDATED") latest.current.onOrder(message.reason ?? null);
        if (message.type === "SLOT_STATUS_UPDATED") latest.current.onSlotStatus(message.slot_number, message.status);
      };
      ws.onclose = () => {
        window.clearInterval(heartbeat);
        if (!closed) reconnect = window.setTimeout(connect, RECONNECT_MS);
      };
    };
    connect();

    return () => {
      closed = true;
      window.clearTimeout(reconnect);
      window.clearInterval(heartbeat);
      if (ws.readyState === WebSocket.OPEN) ws.close();
    };
  }, [machineUuid, orderToken]);
}
