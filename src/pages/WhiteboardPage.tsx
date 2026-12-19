import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  Info,
  Maximize2,
  Minimize2,
  Moon,
  MoreVertical,
  Palette,
  RefreshCw,
  Sun,
  WifiOff,
  X,
} from 'lucide-react';
import { useTheme } from '../components/ThemeProvider';

const DRAW_CHAT_URL = 'https://draw.chat/';

export default function WhiteboardPage() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const canvasStageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [frameKey, setFrameKey] = useState(0);
  const [showLoaderOverlay, setShowLoaderOverlay] = useState(true);
  const [frameLoaded, setFrameLoaded] = useState(false);

  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isFallbackFullscreen, setIsFallbackFullscreen] = useState(false);

  const isFullscreenActive = isNativeFullscreen || isFallbackFullscreen;

  // Track online/offline connectivity for live frame vs offline shell notice
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-dismiss startup loader smoothly once loaded (or max fallback window)
  useEffect(() => {
    if (!isOnline || !showLoaderOverlay) return;

    const timer = window.setTimeout(
      () => {
        setShowLoaderOverlay(false);
      },
      frameLoaded ? 900 : 2200
    );

    return () => window.clearTimeout(timer);
  }, [isOnline, showLoaderOverlay, frameLoaded]);

  // Sync native browser Fullscreen API state
  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsNativeFullscreen(active);
      if (!active) {
        setIsFallbackFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Close triple-dot menu on Escape, outside pointerdown, or clicking into the iframe (window blur)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isMenuOpen) setIsMenuOpen(false);
        if (isInfoOpen) setIsInfoOpen(false);
        if (isFallbackFullscreen && !document.fullscreenElement) {
          setIsFallbackFullscreen(false);
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (
        isMenuOpen &&
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };

    const handleWindowBlur = () => {
      // Clicking inside a cross-origin iframe blurs the parent window
      if (isMenuOpen) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [isMenuOpen, isInfoOpen, isFallbackFullscreen]);

  const handleReloadWhiteboard = useCallback(() => {
    setIsMenuOpen(false);
    setFrameLoaded(false);
    setShowLoaderOverlay(true);
    setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
    setFrameKey((prev) => prev + 1);
  }, []);

  const handleEnterFullscreen = useCallback(async () => {
    setIsMenuOpen(false);
    const stage = canvasStageRef.current;
    if (!stage) return;

    if (stage.requestFullscreen) {
      try {
        await stage.requestFullscreen();
        setIsNativeFullscreen(true);
        return;
      } catch {
        // Fallback if Fullscreen API is blocked in an embedded viewport
      }
    }
    setIsFallbackFullscreen(true);
  }, []);

  const handleExitFullscreen = useCallback(async () => {
    setIsMenuOpen(false);
    if (document.fullscreenElement && document.exitFullscreen) {
      try {
        await document.exitFullscreen();
      } catch {
        // ignore exit error
      }
    }
    setIsNativeFullscreen(false);
    setIsFallbackFullscreen(false);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (isFullscreenActive) {
      void handleExitFullscreen();
    } else {
      void handleEnterFullscreen();
    }
  }, [isFullscreenActive, handleExitFullscreen, handleEnterFullscreen]);

  const handleToggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
    setIsMenuOpen(false);
  }, [theme, setTheme]);

  return (
    <div className="h-[100dvh] w-full max-w-full flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Slim Top Header */}
      <header className="h-11 px-2.5 sm:px-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2 shrink-0 z-30">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-rose-500 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Palette size={15} />
          </div>
          <h1 className="text-xs sm:text-sm font-extrabold tracking-tight text-slate-800 dark:text-slate-100 truncate">
            Whiteboard · Draw.Chat
          </h1>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Circular Info Button */}
          <button
            type="button"
            onClick={() => {
              setIsMenuOpen(false);
              setIsInfoOpen(true);
            }}
            aria-label="Whiteboard guide and attribution"
            title="Whiteboard Info"
            className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors"
          >
            <Info size={16} />
          </button>

          {/* Circular Triple-Dot Menu Button */}
          <div ref={menuContainerRef} className="relative">
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label="Whiteboard actions menu"
              aria-expanded={isMenuOpen}
              title="More options"
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors"
            >
              <MoreVertical size={16} />
            </button>

            {isMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-1.5 w-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    navigate('/');
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5"
                >
                  <ArrowLeft size={14} className="text-slate-500" />
                  <span>Back to Home</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleReloadWhiteboard}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5"
                >
                  <RefreshCw size={14} className="text-blue-500" />
                  <span>Reload Whiteboard</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleToggleFullscreen}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5"
                >
                  {isFullscreenActive ? (
                    <Minimize2 size={14} className="text-emerald-500" />
                  ) : (
                    <Maximize2 size={14} className="text-emerald-500" />
                  )}
                  <span>{isFullscreenActive ? 'Exit Fullscreen' : 'Fullscreen'}</span>
                </button>

                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleToggleTheme}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5"
                >
                  {theme === 'dark' ? (
                    <Sun size={14} className="text-amber-500" />
                  ) : (
                    <Moon size={14} className="text-indigo-500" />
                  )}
                  <span>Switch Theme</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Whiteboard Stage */}
      <div
        ref={canvasStageRef}
        className={
          isFallbackFullscreen
            ? 'fixed inset-0 z-50 w-full h-[100dvh] bg-white dark:bg-slate-950'
            : 'relative flex-1 w-full min-h-0 bg-white dark:bg-slate-950'
        }
      >
        {isOnline ? (
          <>
            <iframe
              ref={iframeRef}
              key={frameKey}
              src={DRAW_CHAT_URL}
              title="Draw.Chat Interactive Whiteboard"
              allow="clipboard-read; clipboard-write; microphone; camera; display-capture; fullscreen"
              onLoad={() => setFrameLoaded(true)}
              className="w-full h-full border-0 block bg-white"
            />

            {/* In-Canvas Exit Fullscreen Button when fullscreen is active */}
            {isFullscreenActive && (
              <button
                type="button"
                onClick={() => void handleExitFullscreen()}
                className="absolute top-3 right-3 z-40 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-900 text-white border border-white/20 shadow-lg text-xs font-bold transition-colors"
              >
                <Minimize2 size={14} />
                <span>Exit Fullscreen</span>
              </button>
            )}

            {/* Startup Attribution Loader Overlay */}
            {showLoaderOverlay && (
              <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-white/95 dark:bg-slate-950/95">
                <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-5 sm:p-6 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 text-white flex items-center justify-center mx-auto shadow-md">
                    <Palette size={24} />
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
                      Whiteboard · Draw.Chat
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Connecting to the official Draw.Chat canvas. All whiteboard services,
                      branding, intellectual property, and copyrights belong to the Draw.Chat team.
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowLoaderOverlay(false)}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                    >
                      Enter Workspace
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Offline Connection Notice */
          <div className="w-full h-full flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                <WifiOff size={24} />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  Internet Connection Required
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  The whiteboard workspace shell is available offline, but loading the live
                  Draw.Chat canvas requires an active internet connection.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleReloadWhiteboard}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <RefreshCw size={14} />
                  <span>Retry Connection</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold transition-colors"
                >
                  <ArrowLeft size={14} />
                  <span>Back to Home</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Info & Attribution Modal */}
      {isInfoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="whiteboard-info-title"
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3 sm:px-5 sm:py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <Palette size={17} />
                </div>
                <h2
                  id="whiteboard-info-title"
                  className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 truncate"
                >
                  How to Use Draw.Chat Whiteboard
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsInfoOpen(false)}
                aria-label="Close whiteboard info"
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-h-[75dvh] overflow-y-auto">
              <ol className="space-y-2 list-decimal pl-5 leading-relaxed">
                <li>
                  <strong className="text-slate-900 dark:text-slate-100">Start or Open a Board:</strong>{' '}
                  Use the Draw.Chat start screen inside the canvas to launch a fresh whiteboard or join an existing session.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-slate-100">Draw &amp; Annotate:</strong>{' '}
                  Pick pens, highlighters, shapes, text, math grids, or drop PDFs and images onto the board.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-slate-100">Collaborate Live:</strong>{' '}
                  Share the board invite link generated by Draw.Chat for real-time drawing and chat.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-slate-100">Workspace Controls:</strong>{' '}
                  Use the top-right menu (⋮) anytime to toggle fullscreen, reload the canvas, switch theme, or return home.
                </li>
              </ol>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 space-y-1.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Ownership &amp; Attribution Notice
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  This page embeds the official external Draw.Chat web application directly. We are not
                  the owner, operator, or host of Draw.Chat. All intellectual property, trademarks,
                  software, and copyrights belong exclusively to the Draw.Chat team.
                </p>
                <a
                  href={DRAW_CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline pt-0.5"
                >
                  <span>Visit draw.chat</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>

            <div className="px-4 py-3 sm:px-5 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setIsInfoOpen(false)}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold transition-colors"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
