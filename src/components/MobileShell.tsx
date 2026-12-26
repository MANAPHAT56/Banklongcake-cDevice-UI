import { ArrowLeft, Clock } from "lucide-react";
import type { ReactNode } from "react";
import type { MobileMachine } from "@/types/api";
import { th } from "@/i18n/th";
import { useTransactionCountdown } from "@/hooks/useTransactionCountdown";

type Props = {
  machine?: MobileMachine | null;
  onBack?: () => void;
  expiresAt?: string | null;
  children: ReactNode;
};

export function MobileShell({ machine, onBack, expiresAt, children }: Props) {
  const countdown = useTransactionCountdown(expiresAt);
  const badge = countdown?.isCritical
    ? "ds-badge-danger"
    : countdown?.isWarning
      ? "ds-badge-warning"
      : "ds-badge-neutral";

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-mobile flex-col">
      <header className="sticky top-0 z-(--z-sticky) flex items-center gap-2 border-b border-line bg-surface px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
        {onBack && (
          <button type="button" onClick={onBack} aria-label={th.back} className="ds-icon-btn -ml-2">
            <ArrowLeft aria-hidden="true" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold">{machine?.name ?? th.brand}</h1>
          {machine?.location && <p className="truncate text-sm text-fg-secondary">{machine.location}</p>}
        </div>
        {countdown && !countdown.isExpired && (
          <p className={`ds-badge ${badge}`}>
            <Clock aria-hidden="true" />
            <span className="sr-only">{th.timeLeft} </span>
            <span className="text-sm tabular-nums">{countdown.label}</span>
          </p>
        )}
      </header>
      <main className="flex flex-1 flex-col px-4 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</main>
    </div>
  );
}
