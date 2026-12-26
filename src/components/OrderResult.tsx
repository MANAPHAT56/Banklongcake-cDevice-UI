import { CircleCheck, TriangleAlert } from "lucide-react";
import { StatusBlock } from "@/components/StatusBlock";
import { th } from "@/i18n/th";
import type { CustomerOrder } from "@/types/api";

export function OrderResult({ order, onDone }: { order: CustomerOrder; onDone: () => void }) {
  if (!order.dispense_status) {
    return <StatusBlock state="loading" title={th.paymentSuccess} message={th.openingSlot(order.slot_number)} />;
  }

  const dispensed = order.dispense_status === "COMMAND_SENT";
  const Icon = dispensed ? CircleCheck : TriangleAlert;
  return (
    <section role={dispensed ? "status" : "alert"} className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <Icon aria-hidden="true" className={`size-16 ${dispensed ? "text-success" : "text-warning"}`} />
      <h2 className="text-2xl font-bold">{dispensed ? th.paymentSuccess : th.paidNotDispensed}</h2>
      {dispensed && <p className="text-xl font-semibold">{order.door_opened ? th.slotOpened(order.slot_number) : th.collectAt(order.slot_number)}</p>}
      <p className="max-w-xs text-fg-secondary">
        {dispensed ? th.doorNotOpen(order.order_number) : th.paidNotDispensedDesc(order.order_number)}
      </p>
      <button type="button" onClick={onDone} className="ds-btn ds-btn-secondary ds-btn-lg mt-6">{th.orderMore}</button>
    </section>
  );
}
