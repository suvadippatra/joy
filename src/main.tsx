import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import katex from 'katex';
import renderMathInElement from 'katex/dist/contrib/auto-render.mjs';
import 'katex/dist/katex.min.css';
import './index.css';

// Expose KaTeX & auto-render globally so that any offline iframes or tests can access them directly from RAM
(window as any).katex = katex;
(window as any).renderMathInElement = renderMathInElement;

// Register Service Worker only in production builds; in dev mode clean up any stale dev SWs
if (import.meta.env.PROD) {
  try {
    import('virtual:pwa-register').then(({ registerSW }) => {
      registerSW({ immediate: true });
    }).catch(() => {
      // Ignore SW registration errors in sandboxed iframes
    });
  } catch {
    // Safe fallback
  }
} else if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations.forEach((reg) => {
      reg.unregister().catch(() => {});
    });
  }).catch(() => {});
}

// Clean up any malformed GitHub Pages 404 redirect paths without breaking HashRouter
try {
  const path = window.location.pathname;
  const match = path.match(/(\/subject\/.*|\/bank\/.*|\/test\/.*|\/reports|\/recent|\/settings|\/doc-studio|\/maker|\/qp-maker|\/weather|\/aakash)$/);
  if (match) {
    const base = path.slice(0, path.length - match[1].length);
    if (base !== path) {
      window.history.replaceState(null, '', base + window.location.search + window.location.hash);
    }
  }

  // Ensure new sessions and server restarts/builds always boot to the main CBT Hub dashboard (#/)
  // unless an active live exam session is genuinely open in sessionStorage.
  const currentBootId = import.meta.env.VITE_APP_BOOT_ID || 'dev';
  const prevBootId = sessionStorage.getItem('cbt_app_boot_id');
  if (prevBootId !== currentBootId) {
    sessionStorage.setItem('cbt_app_boot_id', currentBootId);
    const currentHash = window.location.hash || '';
    const activeExamMatch = currentHash.match(/^#\/bank\/[^/]+\/exam\/([^/?#]+)/);
    const hasLiveQbSession = activeExamMatch
      ? Boolean(sessionStorage.getItem(`qb_active_session_${activeExamMatch[1]}`))
      : false;
    const isLiveLegacyTest = currentHash.startsWith('#/test/');
    if (
      !hasLiveQbSession &&
      !isLiveLegacyTest &&
      currentHash &&
      currentHash !== '#/' &&
      currentHash !== '#'
    ) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search + '#/'
      );
    }
  }
} catch (e) {
  // Ignore URL rewrite errors
}

// Pre-warm offline KaTeX font data URIs so HTML exam iframes render math & text in 0ms
import('./utils/katexFontBridge').then(({ warmUpKatexFontCache }) => {
  warmUpKatexFontCache().catch(() => {});
});

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
