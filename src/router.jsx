import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { routeTree } from "./routeTree.gen";
import { DefaultCatchBoundary, isModuleImportError, reloadOnceForModuleError } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { createQueryClient } from "@/lib/query-client";

function isBrowserExtensionError(error) {
  const stack = typeof error?.stack === "string" ? error.stack : "";
  const message = typeof error?.message === "string" ? error.message : String(error ?? "");
  if (!/(?:chrome|moz|safari-web)-extension:\/\//i.test(stack)) return false;
  if (/Failed to connect to MetaMask/i.test(message)) return true;
  const frames = stack.split("\n").filter((line) => /^\s*at\s/.test(line));
  return frames.length > 0 && frames.every((line) => /(?:chrome|moz|safari-web)-extension:\/\//i.test(line));
}

if (typeof window !== "undefined") {
  window.addEventListener("vite:preloadError", (event) => {
    event.preventDefault();
    reloadOnceForModuleError();
  });
  window.addEventListener(
    "unhandledrejection",
    (event) => {
      if (isBrowserExtensionError(event?.reason)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      if (isModuleImportError(event?.reason) && reloadOnceForModuleError()) {
        event.preventDefault();
      }
    },
    true,
  );
  window.addEventListener(
    "error",
    (event) => {
      if (
        /^(?:chrome|moz|safari-web)-extension:\/\//i.test(event?.filename || "") ||
        isBrowserExtensionError(event?.error)
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true,
  );
}

export function getRouter() {
  const queryClient = createQueryClient();
  const router = createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    defaultErrorComponent: DefaultCatchBoundary,
    defaultNotFoundComponent: () => <NotFound />,
    scrollRestoration: true,
  });
  // Provides QueryClientProvider and ships queries fetched during SSR to the browser cache.
  setupRouterSsrQueryIntegration({ router, queryClient });
  return router;
}