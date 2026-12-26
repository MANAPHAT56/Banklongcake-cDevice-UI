import { Ban, Package, PackageX } from "lucide-react";
import type { ApiSlot } from "@/types/api";
import { th } from "@/i18n/th";
import { getSlotState } from "@/lib/slotState";

export function SlotStateBadge({ slot }: { slot: ApiSlot }) {
  const state = getSlotState(slot);
  if (state === "UNAVAILABLE") {
    return <span className="ds-badge ds-badge-slot-unavailable"><Ban aria-hidden="true" />{th.slotUnavailable}</span>;
  }
  if (state === "STOCKED") {
    return <span className="ds-badge ds-badge-slot-stocked"><Package aria-hidden="true" />{th.inStock(slot.stock_quantity)}</span>;
  }
  return <span className="ds-badge ds-badge-slot-empty"><PackageX aria-hidden="true" />{th.soldOut}</span>;
}
