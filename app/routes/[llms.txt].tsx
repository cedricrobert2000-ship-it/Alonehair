import type {Route} from './+types/[llms.txt]';
import {FAQ, CONTACT} from '~/content/pages';
import {SITE_ORIGIN, isPublicHost, policyTitle, stripHtml} from '~/lib/seo';

/**
 * /llms.txt : résumé du site pour les moteurs de réponse IA (GEO).
 * Tout vient de Shopify (boutique, collections, produits, prix) ou de la FAQ
 * du site : rien n'est recopié ici à la main.
 */
export async function loader({request, context}: Route.LoaderArgs) {
  const data = await context.storefront.query(LLMS_QUERY, {cache: context.storefront.CacheLong()});
  const {shop, collections, wigs} = data;
  const money = (m: {amount: string}) => `${Math.round(Number(m.amount))} €`;

  const lines: string[] = [];
  lines.push(`# ${shop.name}`, '');
  if (shop.description) lines.push(`> ${stripHtml(shop.description)}`, '');
  lines.push(
    `Site officiel : ${SITE_ORIGIN}. Boutique en ligne française (France, euros). Langue : français.`,
    '',
    '## Collections',
  );
  for (const c of collections.nodes.filter((x) => x.handle !== 'nos-wigs')) {
    const desc = c.description ? ` : ${stripHtml(c.description).slice(0, 220)}` : '';
    lines.push(`- [${c.title}](${SITE_ORIGIN}/collections/${c.handle})${desc}`);
  }
  lines.push('', '## Perruques');
  for (const p of wigs?.products.nodes ?? []) {
    const min = p.priceRange.minVariantPrice;
    const max = p.priceRange.maxVariantPrice;
    const price = min.amount === max.amount ? money(min) : `de ${money(min)} à ${money(max)}`;
    const opts = p.options
      .filter((o) => o.optionValues.length)
      .map((o) => `${o.name} : ${o.optionValues.map((v) => v.name).join(', ')}`)
      .join(' ; ');
    lines.push(`- [${p.title}](${SITE_ORIGIN}/products/${p.handle}) — ${price}${opts ? ` — ${opts}` : ''}`);
  }
  lines.push('', '## Questions fréquentes');
  for (const g of FAQ.groups) {
    for (const item of g.items) {
      lines.push('', `### ${item.question}`, ...item.answer, ...(item.points ?? []).map((pt) => `- ${pt}`));
    }
  }
  lines.push(
    '',
    '## Pages utiles',
    `- [À propos](${SITE_ORIGIN}/pages/a-propos)`,
    `- [FAQ](${SITE_ORIGIN}/pages/faq)`,
    `- [Entretien des perruques](${SITE_ORIGIN}/pages/entretien)`,
    `- [Contact](${SITE_ORIGIN}/pages/contact)`,
    ...[shop.refundPolicy, shop.shippingPolicy, shop.privacyPolicy, shop.termsOfService]
      .filter(Boolean)
      .map((p) => `- [${policyTitle(p!.handle, p!.title)}](${SITE_ORIGIN}/policies/${p!.handle})`),
    ...CONTACT.channels.map((c) => `- ${c.title} : ${c.href}`),
    '',
  );

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': `max-age=${60 * 60 * 6}`,
      ...(isPublicHost(request) ? {} : {'X-Robots-Tag': 'noindex'}),
    },
  });
}

const LLMS_QUERY = `#graphql
  fragment LlmsPolicy on ShopPolicy {
    handle
    title
  }
  query Llms($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    shop {
      name
      description
      refundPolicy { ...LlmsPolicy }
      shippingPolicy { ...LlmsPolicy }
      privacyPolicy { ...LlmsPolicy }
      termsOfService { ...LlmsPolicy }
    }
    collections(first: 20, sortKey: TITLE) {
      nodes {
        handle
        title
        description
      }
    }
    wigs: collection(handle: "perruques") {
      products(first: 60) {
        nodes {
          handle
          title
          priceRange {
            minVariantPrice { amount currencyCode }
            maxVariantPrice { amount currencyCode }
          }
          options {
            name
            optionValues { name }
          }
        }
      }
    }
  }
` as const;
