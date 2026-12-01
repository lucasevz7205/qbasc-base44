import { HeadContent, Outlet, Scripts, createRootRoute, useLocation } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { QBStudyPanels } from "@/components/qb/QBStudyPanels";
import { AuthProvider } from "@/lib/AuthContext";
import { isAuthPage } from "@/lib/authReturnTo";
import { RealStudyGate } from "@/lib/qb-real-data";
import { QBStudyProvider } from "@/lib/QBStudyContext";
import { Base44Scripts } from "base44:document";
import appCss from "@/index.css?url";

export const Route = createRootRoute({
  // Per-page <title>/meta come from each route's head(); this is the shared base.
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Quebrando a Banca — A Ascensão" },
      { name: "description", content: "Conhecimento · Estratégia · Disciplina · Conquista" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/assets/logo/qbasc-favicon.ico", type: "image/x-icon", sizes: "16x16 32x32 48x48" },
      { rel: "apple-touch-icon", href: "/assets/logo/qbasc-touch-icon.png", sizes: "180x180" },
    ],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  shellComponent: RootDocument,
  component: RootComponent,
});

function RootComponent() {
  const pathname = useLocation({ select: location => location.pathname });
  return (
    <AuthProvider>
      {(isAuthPage(pathname) || pathname.replace(/\/$/, '') === '/administracao') ? <Outlet /> : (
        <RealStudyGate>
          <QBStudyProvider>
            <Outlet />
            <QBStudyPanels />
          </QBStudyProvider>
        </RealStudyGate>
      )}
      <Toaster />
    </AuthProvider>
  );
}

// The document. There is no index.html: the server renders <html> from here.
function RootDocument({ children }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      {/* data-react-root: the builder's preview bridge looks for #root and falls back to this. */}
      <body data-react-root="true">
        {children}
        <Base44Scripts />
        <Scripts />
      </body>
    </html>
  );
}
