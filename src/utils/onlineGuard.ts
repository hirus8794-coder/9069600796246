import { isBackendProxyLikelyAvailable } from '../services/tiktokSearchService';

export function classifyConnectivityState(params: {
  navigatorOnLine: boolean;
  probeSucceeded: boolean;
}): boolean {
  if (!params.navigatorOnLine) return false;
  return params.probeSucceeded;
}

export function pauseAllActiveMedia(doc?: Document): void {
  const targetDoc = doc || (typeof document !== 'undefined' ? document : null);
  if (!targetDoc) return;
  try {
    const mediaEls = targetDoc.querySelectorAll('video, audio');
    mediaEls.forEach((el) => {
      try {
        (el as HTMLMediaElement).pause();
      } catch {
        // Ignore individual element pause failure
      }
    });
  } catch {
    // Ignore DOM query errors
  }
}

export async function probeInternetConnectivity(timeoutMs = 4500): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  if (typeof fetch === 'undefined') {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer =
    controller && typeof window !== 'undefined'
      ? window.setTimeout(() => controller.abort(), timeoutMs)
      : null;

  try {
    const useSameOriginHealth =
      typeof window !== 'undefined' &&
      isBackendProxyLikelyAvailable() &&
      window.location.protocol.startsWith('http');

    const probeUrl = useSameOriginHealth
      ? `/api/health?_t=${Date.now()}`
      : `https://www.gstatic.com/generate_204?_t=${Date.now()}`;

    await fetch(probeUrl, {
      method: 'GET',
      mode: useSameOriginHealth ? 'same-origin' : 'no-cors',
      cache: 'no-store',
      signal: controller?.signal,
    });
    return true;
  } catch {
    // Network unreachable, DNS failure, or aborted offline timeout
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return false;
    }
    return false;
  } finally {
    if (timer !== null && typeof window !== 'undefined') {
      window.clearTimeout(timer);
    }
  }
}
