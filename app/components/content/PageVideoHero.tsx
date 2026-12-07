import {BrandVideo} from '~/components/ui/BrandVideo';
import {Button} from '~/components/ui/Button';
import {SITE_VIDEOS} from '~/lib/site-images';

/**
 * Hero vidéo des pages (collections, Contact), comme le site actuel :
 * vidéo de marque sous l'en-tête, « ALONE HAIR » fin et espacé, la phrase et
 * un bouton blanc en bas à gauche. Le titre de la page (h1) reste en dessous,
 * donc le nom de la marque n'est pas un titre ici.
 */
export function PageVideoHero({
  cta = {label: 'Découvrir nos produits', to: '/collections/all'},
  compact = false,
}: {
  cta?: {label: string; to: string} | null;
  /** bandeau bas (~40 % de l'écran) : les produits restent visibles dès l'arrivée */
  compact?: boolean;
}) {
  const media = SITE_VIDEOS.heroPages;
  if (!media) return null;
  return (
    <section className={`page-vhero${compact ? ' page-vhero--compact' : ''}`} aria-label="Alone Hair">
      <div className="page-vhero__media">
        <BrandVideo video={media.video} videoMobile={media.videoMobile} className="hero__video" controlClassName="page-vhero__toggle" controls={false} />
      </div>
      <div className="page-vhero__content container">
        <div className="hero__text">
          <p className="hero__title">ALONE HAIR</p>
          <p className="hero__lead">Designed to be rare</p>
          {cta && (
            <Button to={cta.to} variant="light" className="hero__btn">
              {cta.label}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
