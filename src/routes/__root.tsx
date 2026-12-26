import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { MobileShell } from "../components/MobileShell";
import { StatusBlock } from "../components/StatusBlock";
import { th } from "../i18n/th";

function NotFoundComponent() {
  return (
    <MobileShell>
      <StatusBlock state="empty" title={th.pageNotFound} message={th.scanAgain} />
    </MobileShell>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <MobileShell>
      <StatusBlock
        state="error"
        title={th.pageLoadFailed}
        message={th.pageLoadFailedDesc}
        onRetry={() => {
          router.invalidate();
          reset();
        }}
      />
    </MobileShell>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
