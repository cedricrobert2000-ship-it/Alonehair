import {Image} from '@shopify/hydrogen';
import {TextLink} from './TextLink';
import {BrandVideo} from './BrandVideo';
import type {HeroVideo} from '~/lib/hero';

type BannerImage = {
  url: string;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
};

/**
 * Grande bannière photo/vidéo avec encart blanc en bas à gauche (hero).
 * - vidéo muette, en boucle, en lecture inline ; bouton Pause/Lecture
 *   (obligatoire au-delà de 5 s d'animation, WCAG 2.2.2) ;
 * - si le téléphone demande moins d'animations, la vidéo ne démarre pas seule ;
 * - l'image/la vidéo est chargée en priorité (LCP).
 */
export function Banner({
  eyebrow,
  title,
  subtitle,
  cta,
  image,
  video,
  media,
  veil = true,
  animated = true,
  as: Heading = 'h1',
  className,
}: {
  eyebrow?: string;
  title: string;
  /** deuxième ligne du titre, en gris (Veloraskin : « Unicorn Product / Radiant Skin ») */
  subtitle?: string | null;
  /** média sur mesure (vidéo du dépôt, image du dépôt…) à la place de image/video */
  media?: React.ReactNode;
  className?: string;
  cta?: {label: string; to: string};
  image?: BannerImage | null;
  video?: HeroVideo | null;
  veil?: boolean;
  animated?: boolean;
  as?: 'h1' | 'h2' | 'p';
}) {
  return (
    <div
      className={['banner', !veil && 'banner--plain', animated && 'is-animated', className]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="banner__media">
        {media ? (
          media
        ) : video ? (
          <BrandVideo video={video} controlClassName="banner__pause" />
        ) : image ? (
          <Image
            data={image}
            alt={image.altText ?? ''}
            sizes="100vw"
            loading="eager"
            fetchPriority="high"
          />
        ) : null}
      </div>


      <div className="banner__box">
        <div className="banner__titles">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <Heading className="banner__title">
            <span>{title}</span>
            {subtitle && <span className="banner__sub">{subtitle}</span>}
          </Heading>
        </div>
        {cta && (
          <TextLink to={cta.to} className="banner__cta">
            {cta.label}
          </TextLink>
        )}
      </div>
    </div>
  );
}
