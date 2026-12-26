import { useCallback, useEffect, useState } from "react";
import { fetchMachine } from "@/lib/api";
import type { ApiError } from "@/lib/api/errors";
import type { MachineSlotsResponse, SlotStatus } from "@/types/api";

const REFRESH_MS = 15000;

export function useMachine(machineUuid: string) {
  const [data, setData] = useState<MachineSlotsResponse | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const reload = useCallback(async () => {
    try {
      setData(await fetchMachine(machineUuid));
      setError(null);
    } catch (err) {
      setError(err as ApiError);
    }
  }, [machineUuid]);

  useEffect(() => {
    void reload();
    const refresh = () => {
      if (document.visibilityState === "visible") void reload();
    };
    const timer = window.setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [reload]);

  /** ใช้ผลที่ backend แจ้งมาก่อนรอบ refresh ถัดไป */
  const setSlotStatus = useCallback((slotNumber: number, status: SlotStatus) => {
    setData((prev) => prev && {
      ...prev,
      slots: prev.slots.map((slot) => (slot.slot_number === slotNumber ? { ...slot, status } : slot)),
    });
  }, []);

  return { data, error, reload, setSlotStatus };
}
