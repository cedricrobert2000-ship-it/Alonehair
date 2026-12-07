import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/blogs.$blogHandle._index';
import {Image, getPaginationVariables} from '@shopify/hydrogen';
import type {ArticleItemFragment} from 'storefrontapi.generated';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {Button} from '~/components/ui/Button';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {breadcrumbLd, seoMeta, SITE_ORIGIN, stripHtml} from '~/lib/seo';
import {formatArticleDate, readingTime} from '~/lib/article';

export const meta: Route.MetaFunction = ({data}) => {
  if (!data) return [{title: 'Le journal | Alone Hair'}];
  const {blog} = data;
  const url = `${SITE_ORIGIN}/blogs/${blog.handle}`;
  return seoMeta({
    title: blog.seo?.title || `Le journal – ${blog.title}`,
    description:
      blog.seo?.description ||
      'Conseils, entretien et coulisses Alone Hair : tout savoir sur les perruques en cheveux 100 % naturels.',
    url,
    // tant qu'il n'y a aucun article, la page n'a pas de contenu à indexer
    noindex: blog.articles.nodes.length === 0,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: `Le journal Alone Hair – ${blog.title}`,
        url,
        inLanguage: 'fr-FR',
        publisher: {'@id': `${SITE_ORIGIN}/#organisation`},
        blogPost: blog.articles.nodes.map((a) => ({
          '@type': 'BlogPosting',
          headline: a.title,
          url: `${SITE_ORIGIN}/blogs/${blog.handle}/${a.handle}`,
          datePublished: a.publishedAt,
        })),
      },
      breadcrumbLd(SITE_ORIGIN, [
        {name: 'Accueil', path: '/'},
        {name: 'Le journal', path: `/blogs/${blog.handle}`},
      ]),
    ],
  });
};

export async function loader({context, request, params}: Route.LoaderArgs) {
  const paginationVariables = getPaginationVariables(request, {pageBy: 12});
  if (!params.blogHandle) throw new Response('Blog introuvable', {status: 404});

  const {blog} = await context.storefront.query(BLOG_QUERY, {
    variables: {blogHandle: params.blogHandle, ...paginationVariables},
  });
  if (!blog?.articles) throw new Response('Blog introuvable', {status: 404});

  redirectIfHandleIsLocalized(request, {handle: params.blogHandle, data: blog});
  return {blog};
}

export default function Blog() {
  const {blog} = useLoaderData<typeof loader>();
  const {articles} = blog;
  const empty = articles.nodes.length === 0;

  return (
    <div className="journal container">
      <header className="journal__head" data-reveal>
        <p className="eyebrow">Alone Hair</p>
        <h1 className="h1">Le journal</h1>
        <p className="journal__lead text-soft">
          Conseils d’entretien, choix de la bonne perruque, coulisses de la fabrication : tout ce qu’il faut savoir
          sur les cheveux 100 % naturels.
        </p>
      </header>

      {empty ? (
        <div className="journal__empty">
          <p>Nos premiers articles arrivent bientôt.</p>
          <p className="text-soft">En attendant, nos conseils d’entretien et nos réponses aux questions fréquentes sont en ligne.</p>
          <div className="journal__empty-links">
            <Button to="/pages/entretien">Entretien</Button>
            <Button to="/pages/faq" variant="secondary">
              FAQ
            </Button>
          </div>
        </div>
      ) : (
        <PaginatedResourceSection<ArticleItemFragment> connection={articles} resourcesClassName="journal__grid">
          {({node: article, index}) => (
            <ArticleCard article={article} key={article.id} loading={index < 3 ? 'eager' : 'lazy'} />
          )}
        </PaginatedResourceSection>
      )}
    </div>
  );
}

function ArticleCard({article, loading}: {article: ArticleItemFragment; loading?: 'eager' | 'lazy'}) {
  const to = `/blogs/${article.blog.handle}/${article.handle}`;
  const excerpt = article.excerpt ? stripHtml(article.excerpt) : stripHtml(article.contentHtml).slice(0, 160);
  return (
    <article className="jcard" data-reveal>
      <Link to={to} prefetch="intent" className="jcard__media" tabIndex={-1} aria-hidden="true">
        {article.image ? (
          <Image
            alt=""
            aspectRatio="4/3"
            data={{...article.image, altText: ''}}
            loading={loading}
            sizes="(min-width: 1024px) 33vw, (min-width: 600px) 50vw, 100vw"
          />
        ) : (
          <span className="jcard__placeholder" />
        )}
      </Link>
      <p className="jcard__meta">
        <time dateTime={article.publishedAt}>{formatArticleDate(article.publishedAt)}</time> ·{' '}
        {readingTime(article.contentHtml)} min de lecture
      </p>
      <h2 className="jcard__title">
        <Link to={to} prefetch="intent">
          {article.title}
        </Link>
      </h2>
      {excerpt && <p className="jcard__excerpt">{excerpt}</p>}
      <Link to={to} prefetch="intent" className="link">
        Lire l’article<span className="sr-only"> : {article.title}</span>
      </Link>
    </article>
  );
}

const BLOG_QUERY = `#graphql
  query Blog(
    $language: LanguageCode
    $blogHandle: String!
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(language: $language) {
    blog(handle: $blogHandle) {
      title
      handle
      seo {
        title
        description
      }
      articles(first: $first, last: $last, before: $startCursor, after: $endCursor, sortKey: PUBLISHED_AT, reverse: true) {
        nodes {
          ...ArticleItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
      }
    }
  }
  fragment ArticleItem on Article {
    contentHtml
    excerpt
    handle
    id
    image {
      id
      altText
      url
      width
      height
    }
    publishedAt
    title
    blog {
      handle
    }
  }
` as const;
