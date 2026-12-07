import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/blogs.$blogHandle.$articleHandle';
import {Image} from '@shopify/hydrogen';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {breadcrumbLd, seoMeta, SITE_ORIGIN, stripHtml} from '~/lib/seo';
import {formatArticleDate, readingTime} from '~/lib/article';
import {Button} from '~/components/ui/Button';

export const meta: Route.MetaFunction = ({data}) => {
  if (!data) return [{title: 'Le journal | Alone Hair'}];
  const {article, blogHandle} = data;
  const url = `${SITE_ORIGIN}/blogs/${blogHandle}/${article.handle}`;
  const description = article.seo?.description || article.excerpt || stripHtml(article.contentHtml).slice(0, 160);
  return seoMeta({
    title: article.seo?.title || article.title,
    description,
    url,
    type: 'article',
    image: article.image,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: article.title,
        description: stripHtml(description),
        url,
        mainEntityOfPage: url,
        inLanguage: 'fr-FR',
        datePublished: article.publishedAt,
        dateModified: article.publishedAt,
        image: article.image?.url,
        wordCount: stripHtml(article.contentHtml).split(/\s+/).length,
        keywords: article.tags.length ? article.tags.join(', ') : undefined,
        author: article.author?.name
          ? {'@type': 'Person', name: article.author.name}
          : {'@id': `${SITE_ORIGIN}/#organisation`},
        publisher: {
          '@type': 'Organization',
          '@id': `${SITE_ORIGIN}/#organisation`,
          name: 'Alone Hair',
          logo: {'@type': 'ImageObject', url: `${SITE_ORIGIN}/brand/logo-alone-hair.png`},
        },
      },
      breadcrumbLd(SITE_ORIGIN, [
        {name: 'Accueil', path: '/'},
        {name: 'Le journal', path: `/blogs/${blogHandle}`},
        {name: article.title, path: `/blogs/${blogHandle}/${article.handle}`},
      ]),
    ],
  });
};

export async function loader({context, request, params}: Route.LoaderArgs) {
  const {blogHandle, articleHandle} = params;
  if (!articleHandle || !blogHandle) throw new Response('Article introuvable', {status: 404});

  const {blog} = await context.storefront.query(ARTICLE_QUERY, {variables: {blogHandle, articleHandle}});
  if (!blog?.articleByHandle) throw new Response('Article introuvable', {status: 404});

  redirectIfHandleIsLocalized(request, {handle: articleHandle, data: blog.articleByHandle}, {handle: blogHandle, data: blog});
  return {article: blog.articleByHandle, blogHandle: blog.handle};
}

export default function Article() {
  const {article, blogHandle} = useLoaderData<typeof loader>();
  const {title, image, contentHtml, author} = article;

  return (
    <article className="post">
      <header className="post__head container">
        <nav aria-label="Fil d’Ariane" className="breadcrumb">
          <ol>
            <li>
              <Link to="/">Accueil</Link>
            </li>
            <li>
              <Link to={`/blogs/${blogHandle}`}>Le journal</Link>
            </li>
          </ol>
        </nav>
        <h1 className="h1 post__title">{title}</h1>
        <p className="post__meta text-soft">
          <time dateTime={article.publishedAt}>{formatArticleDate(article.publishedAt)}</time>
          {author?.name ? <> · {author.name}</> : null} · {readingTime(contentHtml)} min de lecture
        </p>
      </header>

      {image && (
        <div className="post__image container">
          <Image data={image} alt={image.altText || title} aspectRatio="3/2" sizes="(min-width: 1024px) 1100px, 100vw" loading="eager" />
        </div>
      )}

      <div className="container">
        <div className="post__body prose rte" dangerouslySetInnerHTML={{__html: contentHtml}} />
        <aside className="post__cta">
          <p className="eyebrow">Alone Hair</p>
          <p className="post__cta-title">Des perruques en cheveux 100 % naturels, faites main sur commande.</p>
          <div className="post__cta-links">
            <Button to="/collections/perruques">Découvrir nos perruques</Button>
            <Button to={`/blogs/${blogHandle}`} variant="secondary">
              Tous les articles
            </Button>
          </div>
        </aside>
      </div>
    </article>
  );
}

const ARTICLE_QUERY = `#graphql
  query Article(
    $articleHandle: String!
    $blogHandle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    blog(handle: $blogHandle) {
      handle
      articleByHandle(handle: $articleHandle) {
        handle
        title
        contentHtml
        excerpt
        publishedAt
        tags
        author: authorV2 {
          name
        }
        image {
          id
          altText
          url
          width
          height
        }
        seo {
          description
          title
        }
      }
    }
  }
` as const;
