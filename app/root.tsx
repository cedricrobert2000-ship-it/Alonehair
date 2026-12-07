import {Analytics, getShopAnalytics, useNonce} from '@shopify/hydrogen';
import {MarketingPixels} from '~/components/MarketingPixels';
import {
  Outlet,
  useRouteError,
  isRouteErrorResponse,
  type ShouldRevalidateFunction,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
} from 'react-router';
import type {Route} from './+types/root';
import {FOOTER_QUERY, HEADER_QUERY} from '~/lib/fragments';
import tokenStyles from '~/styles/tokens.css?url';
import uiStyles from '~/styles/ui.css?url';
import layoutStyles from '~/styles/layout.css?url';
import pageStyles from '~/styles/pages.css?url';
import {RevealObserver} from '~/components/ui/Reveal';
import {SmoothScroll} from '~/components/ui/SmoothScroll';
import {PageLayout} from './components/PageLayout';

export type RootLoader = typeof loader;

/**
 * This is important to avoid re-fetching root queries on sub-navigations
 */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  formMethod,
  currentUrl,
  nextUrl,
}) => {
  // revalidate when a mutation is performed e.g add to cart, login...
  if (formMethod && formMethod !== 'GET') return true;

  // revalidate when manually revalidating via useRevalidator
  if (currentUrl.toString() === nextUrl.toString()) return true;

  // Defaulting to no revalidation for root loader data to improve performance.
  // When using this feature, you risk your UI getting out of sync with your server.
  // Use with caution. If you are uncomfortable with this optimization, update the
  // line below to `return defaultShouldRevalidate` instead.
  // For more details see: https://remix.run/docs/en/main/route/should-revalidate
  return false;
};

/**
 * The main and reset stylesheets are added in the Layout component
 * to prevent a bug in development HMR updates.
 *
 * This avoids the "failed to execute 'insertBefore' on 'Node'" error
 * that occurs after editing and navigating to another page.
 *
 * It's a temporary fix until the issue is resolved.
 * https://github.com/remix-run/remix/issues/9242
 */
export function links() {
  return [
    {
      rel: 'preconnect',
      href: 'https://cdn.shopify.com',
    },
    {
      rel: 'preconnect',
      href: 'https://shop.app',
    },
    {rel: 'preconnect', href: 'https://fonts.googleapis.com'},
    {
      rel: 'preconnect',
      href: 'https://fonts.gstatic.com',
      crossOrigin: 'anonymous',
    },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=Noto+Sans:wght@200;300;400;500&display=swap',
    },
    {rel: 'icon', type: 'image/png', href: '/brand/favicon.png'},
  ];
}

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  const {storefront, env} = args.context;

  return {
    ...deferredData,
    ...criticalData,
    publicStoreDomain: env.PUBLIC_STORE_DOMAIN,
    // pixels publicitaires (variables Oxygen) ; vides = désactivés
    pixels: {
      meta:
        (env as unknown as Record<string, string | undefined>)
          .PUBLIC_META_PIXEL_ID || undefined,
      tiktok:
        (env as unknown as Record<string, string | undefined>)
          .PUBLIC_TIKTOK_PIXEL_ID || undefined,
    },
    shop: getShopAnalytics({
      storefront,
      publicStorefrontId: env.PUBLIC_STOREFRONT_ID,
    }),
    consent: {
      checkoutDomain: env.PUBLIC_CHECKOUT_DOMAIN,
      storefrontAccessToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      withPrivacyBanner: true, // bandeau de consentement cookies Shopify (RGPD)
      // localize the privacy banner
      country: args.context.storefront.i18n.country,
      language: args.context.storefront.i18n.language,
    },
  };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context}: Route.LoaderArgs) {
  const {storefront} = context;

  const [header] = await Promise.all([
    storefront.query(HEADER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        headerMenuHandle: 'main-menu', // Adjust to your header menu handle
      },
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  return {header};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  const {storefront, customerAccount, cart} = context;

  // defer the footer query (below the fold)
  const footer = storefront
    .query(FOOTER_QUERY, {cache: storefront.CacheLong()})
    .catch((error: Error) => {
      // Log query errors, but don't throw them so the page can still render
      console.error(error);
      return null;
    });
  return {
    cart: cart.get(),
    isLoggedIn: customerAccount.isLoggedIn(),
    footer,
  };
}

export function Layout({children}: {children?: React.ReactNode}) {
  const nonce = useNonce();

  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        {/* Active les animations d'apparition uniquement si le JS tourne ;
            filet de sécurité : tout s'affiche après 3 s si l'hydratation échoue. */}
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html:
              "var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!window.__ahReveal)d.classList.add('reveal-off')},4000);" +
              // Écran de chargement : désactivé pour un site plus simple et plus rapide.
              // Pour le réactiver : passer SHOW_INTRO à true en haut de ce fichier.
              (SHOW_INTRO
                ? "try{var s=sessionStorage,m=matchMedia('(prefers-reduced-motion: reduce)').matches,b=/bot|crawl|spider|lighthouse|pagespeed/i.test(navigator.userAgent);" +
                  "if(!s.getItem('ah-intro')&&!m&&!b){d.classList.add('intro-on');s.setItem('ah-intro','1');" +
                  "setTimeout(function(){d.classList.add('intro-out')},1250);setTimeout(function(){d.classList.remove('intro-on','intro-out')},2100)}}catch(e){}"
                : ''),
          }}
        />
        <link rel="stylesheet" href={tokenStyles}></link>
        <link rel="stylesheet" href={uiStyles}></link>
        <link rel="stylesheet" href={layoutStyles}></link>
        <link rel="stylesheet" href={pageStyles}></link>
        <Meta />
        <Links />
      </head>
      <body>
        {SHOW_INTRO && (
          <div className="intro" aria-hidden="true">
            <div className="intro__word">
              {'ALONE HAIR'.split('').map((c, i) => (
                // eslint-disable-next-line react/no-array-index-key
                <span key={i} style={{'--i': i} as React.CSSProperties}>
                  {c === ' ' ? '\u00a0' : c}
                </span>
              ))}
            </div>
            <p className="intro__tag">Designed to be rare</p>
            <span className="intro__bar" />
          </div>
        )}
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  const data = useRouteLoaderData<RootLoader>('root');

  if (!data) {
    return <Outlet />;
  }

  return (
    <Analytics.Provider
      cart={data.cart}
      shop={data.shop}
      consent={data.consent}
    >
      <PageLayout {...data}>
        <Outlet />
      </PageLayout>
      <RevealObserver />
      <SmoothScroll />
      <MarketingPixels
        metaPixelId={data.pixels.meta}
        tiktokPixelId={data.pixels.tiktok}
      />
    </Analytics.Provider>
  );
}

/** Titre des pages d'erreur (404…) : jamais indexées. */
/** Écran de chargement « ALONE HAIR » à la première visite (désactivé : site simplifié). */
const SHOW_INTRO = false;

export const meta: Route.MetaFunction = ({error}) => {
  if (!error) return [];
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return [
    {
      title: notFound
        ? 'Page introuvable | Alone Hair'
        : 'Un souci technique | Alone Hair',
    },
    {name: 'robots', content: 'noindex'},
  ];
};

export function ErrorBoundary() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const notFound = status === 404;

  return (
    <div className="error-page container">
      <p className="eyebrow">Erreur {status}</p>
      <h1 className="display">
        {notFound ? 'Page introuvable' : 'Un souci technique'}
      </h1>
      <p className="lead text-soft">
        {notFound
          ? "Cette page n'existe pas ou a changé d'adresse."
          : 'Le site a rencontré un problème. Réessayez dans un instant.'}
      </p>
      <p>
        <a className="btn" href="/collections/perruques">
          Voir les perruques
        </a>{' '}
        <a className="link" href="/">
          Retour à l&apos;accueil
        </a>
      </p>
    </div>
  );
}
