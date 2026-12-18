import { Loading } from "@/components/fanecto/loading";
import { createRouter } from "@tanstack/react-router";
import { AppErrorComponent } from "@/lib/error-component";
import { routeTree } from "./routeTree.gen";
import { NotFoundPage } from "@/components/fanecto/not-found";

export function getRouter() {
  return createRouter({
    routeTree,
    defaultPendingMs: 220,
    defaultPendingMinMs: 180,
    defaultPendingComponent: () => (
      <div className="mx-auto max-w-3xl p-6">
        <Loading />
      </div>
    ),
    defaultErrorComponent: AppErrorComponent,
    defaultNotFoundComponent: NotFoundPage,
    defaultPreload: "intent",
    scrollRestoration: true,
  });
}
