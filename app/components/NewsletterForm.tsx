import {Link, useFetcher} from 'react-router';

type Result = {ok: boolean; error?: string};

/** Inscription newsletter (pied de page) — consentement explicite, désinscription en un clic. */
export function NewsletterForm() {
  const fetcher = useFetcher<Result>();
  const busy = fetcher.state !== 'idle';
  const done = fetcher.data?.ok;

  return (
    <div className="newsletter">
      <p className="eyebrow">La lettre Alone Hair</p>
      <p className="newsletter__title">Conseils d’entretien, nouvelles pièces et coulisses, une fois par mois.</p>
      {done ? (
        <p className="newsletter__done" role="status">
          Merci, votre inscription est confirmée.
        </p>
      ) : (
        <fetcher.Form method="post" action="/newsletter" className="newsletter__form">
          <label className="sr-only" htmlFor="newsletter-email">
            Votre adresse e-mail
          </label>
          <input
            id="newsletter-email"
            className="input newsletter__input"
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="Votre adresse e-mail"
          />
          {/* champ piège pour les robots, invisible */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
          <button type="submit" className="btn btn--light newsletter__btn" disabled={busy} aria-busy={busy || undefined}>
            <span className="btn__label">{busy ? 'Envoi…' : 'S’inscrire'}</span>
          </button>
        </fetcher.Form>
      )}
      {fetcher.data?.error && (
        <p className="newsletter__error" role="alert">
          {fetcher.data.error}
        </p>
      )}
      <p className="newsletter__legal">
        En vous inscrivant, vous acceptez de recevoir nos e-mails. Désinscription en un clic.{' '}
        <Link to="/policies/privacy-policy">Confidentialité</Link>
      </p>
    </div>
  );
}
