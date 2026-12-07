import {Section, SectionHead} from '~/components/ui';
import {stripHtml} from '~/lib/seo';

type Field = {key: string; value?: string | null};
export type ReviewNode = {id: string; fields: Field[]};

const field = (fields: Field[], key: string) => fields.find((f) => f.key === key)?.value;

/**
 * Avis clientes (métaobjets home_review saisis par les propriétaires).
 * Aucun avis saisi : la section n'existe pas (rien d'inventé).
 */
export function Reviews({nodes, title = 'Elles en parlent'}: {nodes?: ReviewNode[] | null; title?: string}) {
  const reviews = (nodes ?? [])
    .map((n) => ({
      id: n.id,
      author: field(n.fields, 'author'),
      city: field(n.fields, 'city'),
      text: field(n.fields, 'text'),
      rating: Number(field(n.fields, 'rating') ?? 0),
    }))
    .filter((r) => r.text && r.author);
  if (!reviews.length) return null;
  return (
    <Section>
      <SectionHead eyebrow="Avis" title={title} />
      <ul className="reviews" data-reveal-group>
        {reviews.map((r) => (
          <li key={r.id} className="review">
            {r.rating > 0 && (
              <p className="review__stars" aria-label={`${r.rating} sur 5`}>
                {'★'.repeat(Math.min(5, r.rating))}
                <span aria-hidden="true">{'☆'.repeat(Math.max(0, 5 - r.rating))}</span>
              </p>
            )}
            <blockquote>« {stripHtml(r.text!)} »</blockquote>
            <p className="text-soft text-sm">
              {r.author}
              {r.city ? `, ${r.city}` : ''}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
