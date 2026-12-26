import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Catalog } from "@/components/Catalog";
import { MobileShell } from "@/components/MobileShell";
import { OrderPayment } from "@/components/OrderPayment";
import { OrderResult } from "@/components/OrderResult";
import { ProductDetailModal } from "@/components/ProductDetailModal";
import { StatusBlock } from "@/components/StatusBlock";
import { useLiveUpdates } from "@/hooks/useLiveUpdates";
import { useMachine } from "@/hooks/useMachine";
import { useOrder } from "@/hooks/useOrder";
import { th } from "@/i18n/th";
import { getServerTime } from "@/lib/api";
import type { ApiError } from "@/lib/api/errors";

export const Route = createFileRoute("/m/$machineUuid")({ component: MachinePage });

function MachinePage() {
  const { machineUuid } = Route.useParams();
  // key: สแกนตู้อื่นในแท็บเดิมต้องเริ่มใหม่ทั้งหมด
  return <MachineOrder key={machineUuid} machineUuid={machineUuid} />;
}

function MachineOrder({ machineUuid }: { machineUuid: string }) {
  const { data, error: machineError, reload, setSlotStatus } = useMachine(machineUuid);
  const { token, order, error: orderError, offline, resuming, resume, refresh, place, cancel, clear, mockPay } = useOrder(machineUuid);
  const [selected, setSelected] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useLiveUpdates(machineUuid, token, {
    onOrder: (reason) => {
      if (reason === "SLOT_UNAVAILABLE" && order) setNotice(th.slotClosedWhileOrdering(order.slot_number));
      void refresh();
    },
    onSlotStatus: setSlotStatus,
  });

  const paymentStatus = order?.payment_status;

  // รายการจบโดยไม่ได้ชำระ: กลับไปเลือกสินค้าพร้อมบอกเหตุผล
  useEffect(() => {
    if (paymentStatus !== "EXPIRED" && paymentStatus !== "FAILED" && paymentStatus !== "CANCELLED") return;
    setNotice((prev) => prev ?? (paymentStatus === "FAILED" ? th.paymentNotCompleted : paymentStatus === "EXPIRED" ? th.orderExpired : th.orderCancelled));
    clear();
    void reload();
  }, [paymentStatus, clear, reload]);

  // ครบเวลา: ยกเลิก QR ทันที ไม่รอรอบทำงานของ server ถ้าเงินเข้าพอดี server จะไม่ยอมให้ยกเลิก
  const expiresAt = paymentStatus === "PENDING" ? order!.expires_at : null;
  useEffect(() => {
    if (!expiresAt) return;
    const timer = window.setTimeout(() => {
      setNotice(th.orderExpired);
      cancel().catch(() => void refresh());
    }, Math.max(0, new Date(expiresAt).getTime() - getServerTime()));
    return () => window.clearTimeout(timer);
  }, [expiresAt, cancel, refresh]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setProblem(null);
    try {
      await action();
      return true;
    } catch (err) {
      const { code, message } = err as ApiError;
      setProblem(message);
      if (code !== "ORDER_ALREADY_PAID") void reload();
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function buy(slotNumber: number) {
    setNotice(null);
    if (await run(() => place(slotNumber))) setSelected(null);
  }

  if (machineError && !data) {
    const unknown = machineError.code === "MACHINE_NOT_FOUND" || machineError.code === "VALIDATION_ERROR";
    return (
      <MobileShell>
        <StatusBlock
          state="error"
          title={unknown ? th.machineNotFound : th.loadFailed}
          message={unknown ? th.scanAgain : machineError.message}
          onRetry={unknown ? undefined : reload}
        />
      </MobileShell>
    );
  }
  if (orderError) {
    return (
      <MobileShell machine={data?.machine}>
        <StatusBlock state="error" title={th.orderLoadFailed} message={orderError.message} onRetry={resume} />
      </MobileShell>
    );
  }
  if (!data || resuming) {
    return <MobileShell machine={data?.machine}><StatusBlock state="loading" message={th.loadingSession} /></MobileShell>;
  }

  const { machine, slots } = data;
  const available = machine.status === "ACTIVE" && machine.is_online;

  if (order?.payment_status === "SUCCEEDED") {
    return (
      <MobileShell machine={machine}>
        <OrderResult order={order} onDone={() => { setNotice(null); clear(); void reload(); }} />
      </MobileShell>
    );
  }
  if (order?.payment_status === "PENDING") {
    return (
      <MobileShell machine={machine} expiresAt={order.expires_at}>
        <OrderPayment
          order={order}
          available={available}
          problem={problem ?? (offline ? th.wsConnectFailed : null)}
          busy={busy}
          onCancel={() => void run(cancel)}
          onMockPay={() => void run(mockPay)}
        />
      </MobileShell>
    );
  }
  if (!available) {
    return (
      <MobileShell machine={machine}>
        <StatusBlock state="error" title={th.machineUnavailable} message={th.machineUnavailableDesc} />
      </MobileShell>
    );
  }

  const slot = slots.find(({ slot_number }) => slot_number === selected);
  return (
    <MobileShell machine={machine}>
      <Catalog slots={slots} notice={notice} stale={Boolean(machineError)} onSelect={({ slot_number }) => { setProblem(null); setSelected(slot_number); }} />
      {slot && (
        <ProductDetailModal slot={slot} busy={busy} problem={problem} onClose={() => setSelected(null)} onBuy={() => void buy(slot.slot_number)} />
      )}
    </MobileShell>
  );
}
