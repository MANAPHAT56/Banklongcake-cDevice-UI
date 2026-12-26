import { TriangleAlert } from "lucide-react";

export function Notice({ message, tone = "warning" }: { message: string; tone?: "warning" | "danger" }) {
  return (
    <div role="alert" className={`ds-alert ds-alert-${tone}`}>
      <TriangleAlert aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
