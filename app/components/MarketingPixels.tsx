import {useEffect, useRef} from 'react';
import {useAnalytics} from '@shopify/hydrogen';

/**
 * Pixels publicitaires Meta et TikTok.
 * - chargés UNIQUEMENT si la visiteuse accepte les cookies marketing dans la
 *   bannière Shopify (Customer Privacy API) ; rien n'est envoyé sinon ;
 * - identifiants dans les variables d'environnement Oxygen
 *   PUBLIC_META_PIXEL_ID et PUBLIC_TIKTOK_PIXEL_ID (vides = pixel désactivé) ;
 * - événements : vue de page, vue produit, ajout au panier, début de paiement
 *   (l'achat lui-même est suivi par les applications Shopify « Facebook &
 *   Instagram » et « TikTok », qui voient la page de paiement).
 */

type Fbq = ((...args: unknown[]) => void) & {queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown; callMethod?: (...a: unknown[]) => void};
type Ttq = {load: (id: string) => void; page: () => void; track: (event: string, data?: Record<string, unknown>) => void} & Record<string, unknown>;
type PixelWindow = Window & {
  fbq?: Fbq;
  _fbq?: Fbq;
  ttq?: Ttq;
  TiktokAnalyticsObject?: string;
  Shopify?: {customerPrivacy?: {marketingAllowed?: () => boolean}};
};

type Money = {amount?: string; currencyCode?: string} | null | undefined;
type Variant = {id?: string; price?: Money; product?: {title?: string; id?: string}} | null | undefined;

const marketingAllowed = () => {
  try {
    return Boolean((window as PixelWindow).Shopify?.customerPrivacy?.marketingAllowed?.());
  } catch {
    return false;
  }
};

function loadMeta(id: string) {
  const w = window as PixelWindow;
  if (w.fbq) return;
  const fbq: Fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue!.push(args);
  } as Fbq;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.push = fbq;
  w.fbq = fbq;
  w._fbq = fbq;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://connect.facebook.net/fr_FR/fbevents.js';
  document.head.appendChild(s);
  fbq('init', id);
}

function loadTikTok(id: string) {
  const w = window as PixelWindow;
  if (w.ttq) return;
  w.TiktokAnalyticsObject = 'ttq';
  const queue: unknown[][] = [];
  const ttq = {_q: queue} as unknown as Ttq;
  for (const m of ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie']) {
    ttq[m] = (...args: unknown[]) => queue.push([m, ...args]);
  }
  ttq.load = (pixelId: string) => {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${encodeURIComponent(pixelId)}&lib=ttq`;
    document.head.appendChild(s);
  };
  w.ttq = ttq;
  ttq.load(id);
}

const productData = (variant: Variant, quantity = 1) => {
  const value = Number(variant?.price?.amount ?? 0) * quantity;
  return {
    content_ids: [variant?.product?.id ?? variant?.id].filter(Boolean),
    content_name: variant?.product?.title,
    content_type: 'product',
    value,
    currency: variant?.price?.currencyCode ?? 'EUR',
  };
};

export function MarketingPixels({metaPixelId, tiktokPixelId}: {metaPixelId?: string; tiktokPixelId?: string}) {
  const {subscribe, register} = useAnalytics();
  const {ready} = register('MarketingPixels');
  const loaded = useRef(false);

  useEffect(() => {
    if (!metaPixelId && !tiktokPixelId) {
      ready();
      return;
    }
    const w = window as PixelWindow;

    /** charge les pixels si le consentement le permet ; vrai s'ils viennent d'être chargés */
    const start = () => {
      if (loaded.current || !marketingAllowed()) return false;
      loaded.current = true;
      if (metaPixelId) loadMeta(metaPixelId);
      if (tiktokPixelId) loadTikTok(tiktokPixelId);
      return true;
    };
    const track = (meta: string, tiktok: string, data?: Record<string, unknown>) => {
      start();
      if (!loaded.current) return;
      w.fbq?.('track', meta, data);
      if (tiktok === 'Pageview') w.ttq?.page();
      else w.ttq?.track(tiktok, data);
    };

    // consentement donné (ou modifié) dans la bannière cookies
    const onConsent = () => {
      // pixels chargés à l'instant : on compte la page en cours
      if (start()) track('PageView', 'Pageview');
    };
    document.addEventListener('visitorConsentCollected', onConsent);

    subscribe('page_viewed', () => track('PageView', 'Pageview'));
    subscribe('product_viewed', (data) => {
      const variant = (data as {products?: Array<{variantId?: string; price?: string; title?: string; id?: string}>}).products?.[0];
      track('ViewContent', 'ViewContent', {
        content_ids: [variant?.id].filter(Boolean),
        content_name: variant?.title,
        content_type: 'product',
        value: Number(variant?.price ?? 0),
        currency: 'EUR',
      });
    });
    subscribe('product_added_to_cart', (data) => {
      const line = (data as {currentLine?: {merchandise?: Variant; quantity?: number}}).currentLine;
      track('AddToCart', 'AddToCart', productData(line?.merchandise, line?.quantity ?? 1));
    });

    // début de paiement : le lien « Paiement sécurisé » émet cet événement
    const onCheckout = (e: Event) => {
      const detail = (e as CustomEvent<{value?: number; currency?: string}>).detail ?? {};
      track('InitiateCheckout', 'InitiateCheckout', {value: detail.value, currency: detail.currency ?? 'EUR'});
    };
    window.addEventListener('ah:checkout', onCheckout);

    ready();
    return () => {
      document.removeEventListener('visitorConsentCollected', onConsent);
      window.removeEventListener('ah:checkout', onCheckout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- abonnement unique au montage
  }, []);

  return null;
}
