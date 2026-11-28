import {TextLink} from '~/components/ui/TextLink';

type Quality = {handle: string; title: string; text?: string | null};

/**
 * Bloc « engagements » façon Veloraskin (« At Velora, we believe… ») :
 * une phrase centrée avec un mot en italique, et les engagements
 * (métaobjets home_promise) en cartes grises posées en quinconce autour.
 * Sur mobile, les cartes passent en grille sous la phrase.
 */
export function Qualities({qualities, text}: {qualities: Quality[]; text?: string | null}) {
  if (!qualities.length) return null;
  return (
    <section className="believe section" aria-labelledby="believe-title">
      <div className="container believe__inner">
        <div className="believe__head" data-reveal>
          <h2 className="believe__title" id="believe-title">
            Chez <span className="accent">Alone Hair,</span> chaque perruque est unique
          </h2>
          {text && <p className="believe__text">{text}</p>}
          <TextLink to="/pages/a-propos">Notre histoire</TextLink>
        </div>
        <ul className="believe__cards" data-reveal-group>
          {qualities.slice(0, 4).map((q, i) => (
            <li key={q.handle} className={`believe-card believe-card--${i + 1}`} style={{'--i': i} as React.CSSProperties}>
              <span className="believe-card__icon">
                <QualityIcon handle={q.handle} />
              </span>
              <p className="believe-card__title">{q.title}</p>
              {q.text && <p className="believe-card__text">{q.text}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Pictogramme selon l'engagement (identifiant du métaobjet). */
function QualityIcon({handle}: {handle: string}) {
  const common = {width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, 'aria-hidden': true} as const;
  if (/livr/i.test(handle)) {
    return (
      <svg {...common}>
        <path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7" />
        <circle cx="6.5" cy="17" r="1.6" />
        <circle cx="17" cy="17" r="1.6" />
      </svg>
    );
  }
  if (/chang|retour/i.test(handle)) {
    return (
      <svg {...common}>
        <path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5" />
      </svg>
    );
  }
  if (/main|fait/i.test(handle)) {
    return (
      <svg {...common}>
        <path d="M12 3.5l2.4 5 5.4.7-4 3.7 1 5.4L12 15.7l-4.8 2.6 1-5.4-4-3.7 5.4-.7z" />
      </svg>
    );
  }
  if (/sav|contact|aide/i.test(handle)) {
    return (
      <svg {...common}>
        <path d="M4 5h16v11H9l-5 4z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="8" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </svg>
  );
}
