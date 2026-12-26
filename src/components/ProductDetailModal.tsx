import { Loader2, X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import type { ApiSlot } from "@/types/api";
import { CakeImage } from "@/components/CakeImage";
import { Notice } from "@/components/Notice";
import { SlotStateBadge } from "@/components/SlotStateBadge";
import { th } from "@/i18n/th";
import { getSlotState } from "@/lib/slotState";

type Props = { slot: ApiSlot; busy: boolean; problem: string | null; onClose: () => void; onBuy: () => void };

/** render เมื่อต้องการเปิด: <dialog> จัดการ focus trap, Esc และคืนโฟกัสให้การ์ดเดิม */
export function ProductDetailModal({ slot, busy, problem, onClose, onBuy }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const { product } = slot;
  const state = getSlotState(slot);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  if (!product) return null;

  return (
    <dialog
      ref={ref}
      aria-labelledby="product-title"
      className="ds-dialog"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onMouseDown={(event) => event.target === ref.current && !busy && onClose()}
    >
      <CakeImage src={product.image_url} alt="" className="aspect-[4/3] w-full" />
      <div className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-fg-secondary">{th.slot(slot.slot_number)}</p>
            <h2 id="product-title" className="text-xl font-semibold break-words">{product.name}</h2>
          </div>
          <p className="text-2xl font-bold">{th.baht(product.price)}</p>
        </div>
        {product.description?.trim() && <p className="text-fg-secondary">{product.description}</p>}
        <SlotStateBadge slot={slot} />
        {state === "UNAVAILABLE" && <p className="text-sm">{th.slotUnavailableDesc}</p>}
        {state === "EMPTY" && <p className="text-sm">{th.soldOutDesc}</p>}
        {state === "STOCKED" && <p className="text-sm">{th.payAtMachine}</p>}
        {problem && <Notice tone="danger" message={problem} />}
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <button type="button" disabled={busy} onClick={onClose} className="ds-btn ds-btn-secondary ds-btn-lg">
            <X aria-hidden="true" />
            {th.close}
          </button>
          <button type="button" onClick={onBuy} disabled={busy || state !== "STOCKED"} aria-busy={busy} className="ds-btn ds-btn-primary ds-btn-lg">
            {busy && <Loader2 aria-hidden="true" className="animate-spin" />}
            {th.buy(product.price)}
          </button>
        </div>
      </div>
    </dialog>
  );
}
