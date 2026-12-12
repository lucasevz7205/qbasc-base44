import { useEffect } from "react";
import { HeadContent, Outlet, Scripts, createRootRoute, useLocation } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { QBStudyPanels } from "@/components/qb/QBStudyPanels";
import { AuthProvider } from "@/lib/AuthContext";
import { isAuthPage } from "@/lib/authReturnTo";
import { RealStudyGate } from "@/lib/qb-real-data";
import { QBStudyProvider } from "@/lib/QBStudyContext";
import { STUDY_PREFS_KEY, STUDY_THEME_VERSION, createStudyThemeBoot, resolveStudyTheme } from "@/lib/qb-study-theme";
import { Base44Scripts } from "base44:document";
import appCss from "@/index.css?url";
import desktopLayoutCss from "@/components/qb/desktop-layout.css?url";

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
      { rel: "stylesheet", href: desktopLayoutCss },
      { rel: "icon", href: "/assets/logo/qbasc-favicon.ico", type: "image/x-icon", sizes: "16x16 32x32 48x48" },
      { rel: "apple-touch-icon", href: "/assets/logo/qbasc-touch-icon.png", sizes: "180x180" },
    ],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  shellComponent: RootDocument,
  component: RootComponent,
});

// Tema salvo em localStorage ("qb-uikit-v2"), aplicado no <html> antes da primeira pintura para
// não piscar escuro. As telas de entrada têm cores próprias e ficam sempre no tema escuro.
const THEME_BOOT = createStudyThemeBoot();

// Filtra erros originados exclusivamente em extensões do navegador (ex.: MetaMask) antes que
// outros scripts registrem listeners globais de erro.
const EXTENSION_ERROR_GUARD = `(function(){var ext=/(?:chrome|moz|safari-web)-extension:\\/\\//i;function isExt(e){var s=e&&typeof e.stack==='string'?e.stack:'',m=e&&typeof e.message==='string'?e.message:String(e||'');if(!ext.test(s))return false;if(/Failed to connect to MetaMask/i.test(m))return true;var f=s.split('\\n').filter(function(l){return /^\\s*at\\s/.test(l)});return f.length>0&&f.every(function(l){return ext.test(l)})}window.addEventListener('unhandledrejection',function(ev){if(isExt(ev&&ev.reason)){ev.preventDefault();ev.stopImmediatePropagation()}},true);window.addEventListener('error',function(ev){if((ev&&typeof ev.filename==='string'&&ext.test(ev.filename))||isExt(ev&&ev.error)){ev.preventDefault();ev.stopImmediatePropagation()}},true)})();`;

function RootComponent() {
  const pathname = useLocation({ select: location => location.pathname });
  useEffect(() => {
    const root = document.documentElement;
    if (isAuthPage(pathname)) {
      root.removeAttribute('data-qb-theme');
      return;
    }
    if (root.hasAttribute('data-qb-theme')) return;
    let prefs;
    try {
      prefs = JSON.parse(localStorage.getItem(STUDY_PREFS_KEY))?.prefs;
    } catch {
      // Use the default even when storage is unavailable.
    }
    root.setAttribute('data-qb-theme', resolveStudyTheme(prefs, STUDY_THEME_VERSION));
  }, [pathname]);
  return (
    <AuthProvider>
      {(isAuthPage(pathname) || pathname.replace(/\/$/, '') === '/administracao' || pathname.replace(/\/$/, '') === '/oauth/consent') ? <Outlet /> : (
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
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: EXTENSION_ERROR_GUARD }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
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