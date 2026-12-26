import { useCallback, useEffect, useRef, useState } from "react";
import { cancelOrder, createOrder, fetchOrder, fetchOrderWithPayment, getServerTime, mockPayOrder } from "@/lib/api";
import type { ApiError } from "@/lib/api/errors";
import { readOrderToken, writeOrderToken } from "@/lib/orderStorage";
import type { CustomerOrder } from "@/types/api";

const POLL_MS = 3000;
/** ผลสำเร็จเก่ากว่านี้ไม่ต้องแสดงอีก ลูกค้าน่าจะสแกนเพื่อซื้อใหม่ */
const FORGET_COMPLETED_MS = 15 * 60 * 1000;

/** หลังส่งคำสั่งแล้ว รอผลจากตู้เท่านี้: คำสั่งหมดอายุ 30 วินาที และตู้เปิดทีละช่อง */
const DOOR_RESULT_WAIT_MS = 75_000;

const isGone = (err: unknown) => ["ORDER_NOT_FOUND", "ORDER_ACCESS_EXPIRED"].includes((err as ApiError).code ?? "");
/** ยังมีผลที่ต้องรอ: รอเงินเข้า หรือเงินเข้าแล้วแต่ยังไม่รู้ว่าช่องเปิดหรือไม่ */
const isWaiting = (order: CustomerOrder) =>
  order.payment_status === "PENDING" || (order.payment_status === "SUCCEEDED" && !order.dispense_status);

/** ส่งคำสั่งแล้วแต่ตู้ยังไม่รายงาน แสดงผลได้เลย แต่ต้องตามต่อเผื่อตู้ปฏิเสธ */
const isAwaitingDoor = (order: CustomerOrder) => order.dispense_status === "COMMAND_SENT" && !order.door_opened;

/**
 * รายการของเครื่องนี้ที่ตู้นี้ ผลลัพธ์อ่านจาก API เสมอ
 * WebSocket แค่บอกให้อ่านเร็วขึ้น เพราะมันหลุดทุกครั้งที่ลูกค้าสลับไปแอปธนาคาร
 */
export function useOrder(machineUuid: string) {
  const [token, setToken] = useState<string | null>(() => readOrderToken(machineUuid));
  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [offline, setOffline] = useState(false);
  const tokenRef = useRef(token);

  const store = useCallback((nextToken: string | null, nextOrder: CustomerOrder | null) => {
    tokenRef.current = nextToken;
    writeOrderToken(machineUuid, nextToken);
    setToken(nextToken);
    setOrder(nextOrder);
    setOffline(false);
  }, [machineUuid]);

  const clear = useCallback(() => store(null, null), [store]);

  /** คำตอบที่มาถึงหลังลูกค้าเริ่มรายการใหม่ต้องไม่ทับรายการปัจจุบัน */
  const apply = useCallback((forToken: string, next: CustomerOrder) => {
    if (tokenRef.current !== forToken) return;
    setOffline(false);
    setOrder((prev) => ({ ...next, payment_qr: next.payment_qr ?? prev?.payment_qr ?? null }));
  }, []);

  const resume = useCallback(async () => {
    const current = tokenRef.current;
    if (!current) return;
    setError(null);
    try {
      const found = await fetchOrderWithPayment(current);
      const age = getServerTime() - new Date(found.created_at).getTime();
      const finished = found.payment_status !== "PENDING" && found.payment_status !== "SUCCEEDED";
      if (finished || (found.dispense_status === "COMMAND_SENT" && age > FORGET_COMPLETED_MS)) clear();
      else apply(current, found);
    } catch (err) {
      if (isGone(err)) clear();
      else setError(err as ApiError);
    }
  }, [apply, clear]);

  useEffect(() => {
    void resume();
  }, [resume]);

  const refresh = useCallback(async () => {
    const current = tokenRef.current;
    if (!current) return;
    try {
      apply(current, await fetchOrder(current));
    } catch (err) {
      if (isGone(err)) clear();
      else setOffline(true);
    }
  }, [apply, clear]);

  const waiting = order !== null && isWaiting(order);
  const awaitingDoor = order !== null && isAwaitingDoor(order);
  useEffect(() => {
    if (!waiting && !awaitingDoor) return;
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const timer = window.setInterval(onVisible, POLL_MS);
    const giveUp = awaitingDoor ? window.setTimeout(() => window.clearInterval(timer), DOOR_RESULT_WAIT_MS) : undefined;
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(giveUp);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [waiting, awaitingDoor, refresh]);

  const place = useCallback(async (slotNumber: number) => {
    try {
      const created = await createOrder(machineUuid, slotNumber, tokenRef.current);
      store(created.token, created.order);
    } catch (err) {
      // เงินของรายการก่อนหน้าเพิ่งเข้า: พาไปดูผลแทนการเริ่มรายการใหม่
      if ((err as ApiError).code === "ORDER_ALREADY_PAID") await resume();
      throw err;
    }
  }, [machineUuid, resume, store]);

  const cancel = useCallback(async () => {
    const current = tokenRef.current;
    if (current) apply(current, await cancelOrder(current));
  }, [apply]);

  const mockPay = useCallback(async () => {
    const current = tokenRef.current;
    if (current) apply(current, await mockPayOrder(current));
  }, [apply]);

  return { token, order, error, offline, resuming: token !== null && order === null && error === null, resume, refresh, place, cancel, clear, mockPay };
}
