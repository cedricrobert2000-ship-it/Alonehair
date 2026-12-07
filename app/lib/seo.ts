const SITE = 'Alone Hair';

/**
 * Domaine public du site. Les balises canoniques, les données structurées et
 * le sitemap pointent toujours ici, même depuis un aperçu Oxygen : Google
 * n'indexe ainsi qu'une seule version de chaque page.
 */
export const SITE_ORIGIN = 'https://alonehair.com';

/** Vrai sur le domaine public (et en local) ; faux sur les aperçus Oxygen. */
export function isPublicHost(request: Request) {
  const host = new URL(request.url).hostname;
  return host === 'alonehair.com' || host === 'www.alonehair.com';
}

/** Image de partage par défaut (réseaux sociaux, aperçus de liens), 1200×630. */
export const DEFAULT_OG_IMAGE = {
  url: 'https://cdn.shopify.com/s/files/1/0970/3102/9084/files/IMG_0581.jpg?width=1200&height=630&crop=center',
  width: 1200,
  height: 630,
  altText: 'Perruque Alone Hair en cheveux 100 % naturels portée',
};

type SeoInput = {
  title?: string | null;
  description?: string | null;
  /** URL absolue de la page (sans paramètres de suivi). */
  url?: string | null;
  image?: {url: string; width?: number | null; height?: number | null; altText?: string | null} | null;
  type?: 'website' | 'product' | 'article';
  noindex?: boolean;
  jsonLd?: Array<Record<string, unknown>>;
};

/**
 * Balises SEO d'une page : <title>, meta description, canonical,
 * Open Graph / Twitter et JSON-LD. Les textes viennent des champs SEO Shopify.
 */
export function seoMeta({title, description, url, image: pageImage, type = 'website', noindex, jsonLd = []}: SeoInput) {
  const image = pageImage?.url ? pageImage : DEFAULT_OG_IMAGE;
  const fullTitle = title ? (title.includes(SITE) ? title : `${title} | ${SITE}`) : SITE;
  const desc = description ? truncate(stripHtml(description), 160) : undefined;
  const tags: Array<Record<string, unknown>> = [
    {title: fullTitle},
    {property: 'og:site_name', content: SITE},
    {property: 'og:title', content: fullTitle},
    {property: 'og:type', content: type},
    {property: 'og:locale', content: 'fr_FR'},
    {name: 'twitter:card', content: 'summary_large_image'},
  ];
  if (desc) {
    tags.push({name: 'description', content: desc}, {property: 'og:description', content: desc});
  }
  if (url) {
    tags.push({tagName: 'link', rel: 'canonical', href: url}, {property: 'og:url', content: url});
  }
  if (image?.url) {
    tags.push({property: 'og:image', content: image.url});
    if (image.width) tags.push({property: 'og:image:width', content: String(image.width)});
    if (image.height) tags.push({property: 'og:image:height', content: String(image.height)});
    if (image.altText) tags.push({property: 'og:image:alt', content: image.altText});
  }
  if (noindex) tags.push({name: 'robots', content: 'noindex, follow'});
  else tags.push({name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1'});
  for (const data of jsonLd) tags.push({'script:ld+json': data});
  return tags;
}

/** URL canonique : origine + chemin, sans paramètres (sauf ceux listés). */
export function canonicalUrl(request: Request, keep: string[] = []) {
  const url = new URL(request.url);
  const params = new URLSearchParams();
  for (const k of keep) {
    const v = url.searchParams.get(k);
    if (v) params.set(k, v);
  }
  const qs = params.toString();
  return `${SITE_ORIGIN}${url.pathname}${qs ? `?${qs}` : ''}`;
}

export function breadcrumbLd(origin: string, items: Array<{name: string; path: string}>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

export function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** Titres français des politiques Shopify (la boutique les nomme en anglais). */
const POLICY_TITLES: Record<string, string> = {
  'privacy-policy': 'Politique de confidentialité',
  'refund-policy': 'Politique de retour et d’échange',
  'shipping-policy': 'Politique d’expédition',
  'terms-of-service': 'Conditions générales de vente',
  'contact-information': 'Coordonnées',
  'legal-notice': 'Mentions légales',
};

export function policyTitle(handle: string, fallback: string) {
  return POLICY_TITLES[handle] ?? fallback;
}
