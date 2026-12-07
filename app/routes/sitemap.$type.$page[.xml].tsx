import {SITE_ORIGIN} from '~/lib/seo';
import type {Route} from './+types/sitemap.$type.$page[.xml]';
import {getSitemap} from '@shopify/hydrogen';

export async function loader({
  request,
  params,
  context: {storefront},
}: Route.LoaderArgs) {
  const response = await getSitemap({
    storefront,
    request,
    params,
    // Site en français uniquement (France) : pas de versions /EN-US/… qui n'existent pas
    locales: [],
    getLink: ({type, handle}) => `${SITE_ORIGIN}/${type}/${handle}`,
  });

  response.headers.set('Cache-Control', `max-age=${60 * 60 * 24}`);

  return response;
}
