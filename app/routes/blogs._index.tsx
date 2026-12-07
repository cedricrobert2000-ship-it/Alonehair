import {redirect, Link, useLoaderData} from 'react-router';
import type {Route} from './+types/blogs._index';
import {seoMeta, SITE_ORIGIN} from '~/lib/seo';

export const meta: Route.MetaFunction = () =>
  seoMeta({
    title: 'Le journal',
    description: 'Conseils, entretien et coulisses Alone Hair : tout savoir sur les perruques en cheveux 100 % naturels.',
    url: `${SITE_ORIGIN}/blogs`,
  });

/** Un seul blog (« infos ») : /blogs mène directement à sa liste d'articles. */
export async function loader({context}: Route.LoaderArgs) {
  const {blogs} = await context.storefront.query(BLOGS_QUERY, {cache: context.storefront.CacheLong()});
  if (blogs.nodes.length === 1) throw redirect(`/blogs/${blogs.nodes[0].handle}`, 301);
  return {blogs: blogs.nodes};
}

export default function Blogs() {
  const {blogs} = useLoaderData<typeof loader>();
  return (
    <div className="journal container">
      <header className="journal__head">
        <p className="eyebrow">Alone Hair</p>
        <h1 className="h1">Le journal</h1>
      </header>
      <ul className="journal__blogs">
        {blogs.map((b) => (
          <li key={b.handle}>
            <Link className="link" to={`/blogs/${b.handle}`} prefetch="intent">
              {b.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const BLOGS_QUERY = `#graphql
  query Blogs($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    blogs(first: 20) {
      nodes {
        title
        handle
      }
    }
  }
` as const;
