import { Info, Loader2, RefreshCw, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { th } from "@/i18n/th";

type Props = {
  state: "loading" | "error" | "empty";
  title?: string;
  message: string;
  onRetry?: () => void;
  children?: ReactNode;
};

export function StatusBlock({ state, title, message, onRetry, children }: Props) {
  const Icon = state === "loading" ? Loader2 : state === "error" ? TriangleAlert : Info;
  return (
    <section
      role={state === "error" ? "alert" : "status"}
      className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center"
    >
      <Icon
        aria-hidden="true"
        className={`size-10 ${state === "loading" ? "animate-spin text-primary" : state === "error" ? "text-danger" : "text-fg-muted"}`}
      />
      {title && <h2 className="text-xl font-semibold">{title}</h2>}
      <p className="max-w-xs text-fg-secondary">{message}</p>
      {children}
      {onRetry && (
        <button type="button" onClick={onRetry} className="ds-btn ds-btn-secondary ds-btn-lg mt-3">
          <RefreshCw aria-hidden="true" />
          {th.retry}
        </button>
      )}
    </section>
  );
}
