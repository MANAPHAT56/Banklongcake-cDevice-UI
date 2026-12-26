import { CakeImage } from "@/components/CakeImage";
import { Notice } from "@/components/Notice";
import { SlotStateBadge } from "@/components/SlotStateBadge";
import { StatusBlock } from "@/components/StatusBlock";
import { th } from "@/i18n/th";
import { getSlotState } from "@/lib/slotState";
import type { ApiSlot } from "@/types/api";

type Props = { slots: ApiSlot[]; notice: string | null; stale: boolean; onSelect: (slot: ApiSlot) => void };

export function Catalog({ slots, notice, stale, onSelect }: Props) {
  const withProduct = slots.filter((slot) => slot.product);
  const ready = withProduct.filter((slot) => getSlotState(slot) === "STOCKED").length;

  if (withProduct.length === 0) {
    return <StatusBlock state="empty" title={th.noProducts} message={th.noProductsDesc} />;
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">{th.products}</h2>
        <p role="status" className="text-fg-secondary">{th.readyCount(ready)}</p>
      </div>
      {notice && <Notice message={notice} />}
      {stale && <Notice message={th.stockRefreshFailed} />}
      <ul className="grid grid-cols-2 gap-3">
        {withProduct.map((slot) => (
          <li key={slot.slot_number}>
            <SlotCard slot={slot} onClick={() => onSelect(slot)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function SlotCard({ slot, onClick }: { slot: ApiSlot; onClick: () => void }) {
  const { product } = slot;
  if (!product) return null;
  const sellable = getSlotState(slot) === "STOCKED";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-full w-full flex-col overflow-hidden rounded-lg border text-left ${
        sellable ? "border-line-strong bg-surface active:bg-secondary" : "border-line bg-surface-sunken"
      }`}
    >
      <CakeImage src={product.image_url} alt="" className={`aspect-[4/3] w-full ${sellable ? "" : "opacity-50 grayscale"}`} />
      <span className="flex flex-1 flex-col items-start gap-1 p-3">
        <span className="text-sm text-fg-secondary">{th.slot(slot.slot_number)}</span>
        <span className="line-clamp-2 font-semibold">{product.name}</span>
        <span className="mt-auto pt-1 text-lg font-bold">{th.baht(product.price)}</span>
        <SlotStateBadge slot={slot} />
      </span>
    </button>
  );
}
