import { Download, Loader2 } from "lucide-react";
import { CakeImage } from "@/components/CakeImage";
import { Notice } from "@/components/Notice";
import { th } from "@/i18n/th";
import type { CustomerOrder } from "@/types/api";

type Props = {
  order: CustomerOrder;
  available: boolean;
  problem: string | null;
  busy: boolean;
  onCancel: () => void;
  onMockPay: () => void;
};

export function OrderPayment({ order, available, problem, busy, onCancel, onMockPay }: Props) {
  return (
    <div className="flex flex-1 flex-col gap-6">
      <section aria-label={th.yourOrder} className="ds-card flex items-center gap-4 p-4">
        <CakeImage src={order.product.image_url} alt="" className="size-16 shrink-0 rounded-md" />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-fg-secondary">{th.slot(order.slot_number)}</p>
          <p className="font-semibold break-words">{order.product.name}</p>
        </div>
        <p className="text-xl font-bold">{th.baht(order.amount)}</p>
      </section>

      {!available ? <Notice tone="danger" message={th.doNotPayNow} /> : (
        <section className="space-y-4">
          <h2 className="text-center text-xl font-semibold">{th.payWithPromptPay}</h2>
          {order.payment_qr ? (
            <>
              <img
                src={order.payment_qr}
                alt={th.promptPayQr}
                width={256}
                height={256}
                className="mx-auto size-64 rounded-md border border-line bg-surface"
              />
              <a href={order.payment_qr} download={`promptpay-${order.order_number}.png`} className="ds-btn ds-btn-primary ds-btn-lg w-full">
                <Download aria-hidden="true" />
                {th.saveQr}
              </a>
              <ol className="list-decimal space-y-1 pl-6">
                {th.paySteps.map((step) => <li key={step}>{step}</li>)}
              </ol>
              <p className="text-sm text-fg-secondary">{th.saveQrFallback}</p>
              <p role="status" className="flex items-center justify-center gap-2 font-semibold">
                <Loader2 aria-hidden="true" className="size-5 animate-spin text-primary" />
                {th.waitingConfirmation}
              </p>
            </>
          ) : <Notice tone="danger" message={th.qrUnavailable} />}
        </section>
      )}

      {problem && <Notice message={problem} />}

      <div className="mt-auto grid gap-3">
        {import.meta.env.DEV && order.mock_payment && (
          <button type="button" disabled={busy} onClick={onMockPay} className="ds-btn ds-btn-secondary ds-btn-lg">{th.mockPay}</button>
        )}
        <button type="button" disabled={busy} aria-busy={busy} onClick={onCancel} className="ds-btn ds-btn-ghost ds-btn-lg">{th.cancelOrder}</button>
        <p className="text-center text-sm text-fg-secondary">{th.orderNumber(order.order_number)}</p>
      </div>
    </div>
  );
}
