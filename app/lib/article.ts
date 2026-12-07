/** Date d'article en français : « 7 décembre 2026 ». */
export function formatArticleDate(iso?: string | null) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'}).format(new Date(iso));
}

/** Temps de lecture estimé (≈ 220 mots par minute), au moins 1 minute. */
export function readingTime(html?: string | null) {
  const words = (html ?? '').replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
