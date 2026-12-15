import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { LanguageCode } from '../types';
import {
  classifyConnectivityState,
  pauseAllActiveMedia,
  probeInternetConnectivity,
} from '../utils/onlineGuard';

interface OfflineIndicatorProps {
  language?: LanguageCode;
}

export function OfflineIndicator({ language = 'en' }: OfflineIndicatorProps) {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [checking, setChecking] = useState(false);

  const verifyConnection = useCallback(async (showSpinner = false) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setIsOnline(false);
      pauseAllActiveMedia();
      return false;
    }

    if (showSpinner) setChecking(true);
    try {
      const probeSucceeded = await probeInternetConnectivity();
      const nextOnline = classifyConnectivityState({
        navigatorOnLine: typeof navigator !== 'undefined' ? navigator.onLine : true,
        probeSucceeded,
      });
      setIsOnline(nextOnline);
      if (!nextOnline) {
        pauseAllActiveMedia();
      }
      return nextOnline;
    } finally {
      if (showSpinner) setChecking(false);
    }
  }, []);

  useEffect(() => {
    void verifyConnection(false);

    const handleOnline = () => {
      void verifyConnection(false);
    };
    const handleOffline = () => {
      setIsOnline(false);
      pauseAllActiveMedia();
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void verifyConnection(false);
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);

    const navConn = (
      navigator as unknown as {
        connection?: {
          addEventListener?: (t: string, fn: () => void) => void;
          removeEventListener?: (t: string, fn: () => void) => void;
        };
      }
    ).connection;
    navConn?.addEventListener?.('change', handleOnline);

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void verifyConnection(false);
      }
    }, 15000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
      navConn?.removeEventListener?.('change', handleOnline);
      window.clearInterval(interval);
    };
  }, [verifyConnection]);

  if (isOnline) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Internet connection required"
      data-testid="online-only-blocker"
      className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center select-none"
    >
      <div className="max-w-sm w-full bg-[#121216] border border-[#FE2C55]/35 rounded-3xl p-6 space-y-5 shadow-2xl">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FE2C55]/15 border border-[#FE2C55]/30 flex items-center justify-center">
          <WifiOff className="w-8 h-8 text-[#FE2C55]" />
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-xl font-extrabold text-white">
            {language === 'si' ? 'අන්තර්ජාල සම්බන්ධතාවය නොමැත' : 'No Internet Connection'}
          </h2>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            {language === 'si'
              ? 'මෙම App එක ක්‍රියා කරන්නේ Online (අන්තර්ජාලය හරහා) පමණි. ඉදිරියට යාමට කරුණාකර Mobile Data හෝ Wi-Fi On කරන්න.'
              : 'SL TIKTOK works online only. Please turn on Mobile Data or Wi-Fi to continue.'}
          </p>
          <p className="text-[11px] text-[#71717A] leading-relaxed">
            {language === 'si'
              ? 'SL TIKTOK works online only. Turn on Data or Wi-Fi to continue.'
              : 'මෙම App එක ක්‍රියා කරන්නේ Online පමණි. කරුණාකර Data හෝ Wi-Fi On කරන්න.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void verifyConnection(true)}
          disabled={checking}
          className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-[#FE2C55] hover:bg-[#E51937] disabled:opacity-60 text-sm font-bold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
          <span>
            {checking
              ? language === 'si'
                ? 'පරීක්ෂා කරමින්...'
                : 'Checking...'
              : language === 'si'
              ? 'නැවත උත්සාහ කරන්න · Retry'
              : 'Retry Connection'}
          </span>
        </button>
      </div>
    </div>
  );
}
