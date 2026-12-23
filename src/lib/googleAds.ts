import { GoogleAdsSettings } from '../types';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let loadedTagId: string | null = null;

export function initGoogleTag(settings: GoogleAdsSettings): void {
  if (!settings.enabled) return;
  const primaryId = (settings.adsId || settings.ga4Id || '').trim();
  if (!primaryId) return;

  if (
    loadedTagId !== primaryId &&
    typeof window.gtag !== 'function' &&
    !document.getElementById('google-ads-gtag-script') &&
    !document.querySelector('script[src*="googletagmanager.com"]')
  ) {
    const script = document.createElement('script');
    script.id = 'google-ads-gtag-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryId)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    loadedTagId = primaryId;
  }

  if (typeof window.gtag === 'function') {
    if (settings.adsId?.trim()) {
      window.gtag('config', settings.adsId.trim());
    }
    if (settings.ga4Id?.trim()) {
      window.gtag('config', settings.ga4Id.trim());
    }
  }
}

export function trackGooglePurchase(
  settings: GoogleAdsSettings,
  orderId: string,
  totalAmount: number
): void {
  if (!settings.enabled || typeof window.gtag !== 'function') return;

  const adsId = settings.adsId?.trim();
  const label = settings.conversionLabel?.trim();
  if (adsId && label) {
    window.gtag('event', 'conversion', {
      send_to: `${adsId}/${label}`,
      value: Number(totalAmount || 0),
      currency: 'TRY',
      transaction_id: orderId
    });
  }

  if (settings.ga4Id?.trim()) {
    window.gtag('event', 'purchase', {
      transaction_id: orderId,
      value: Number(totalAmount || 0),
      currency: 'TRY'
    });
  }
}
