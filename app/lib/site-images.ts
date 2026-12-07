import type {HeroVideo} from '~/lib/hero';

/**
 * Images d'ambiance hébergées dans le dépôt GitHub (dossier public/images).
 * Pour les remplacer sans toucher au code : public/images/LISEZMOI.md.
 *
 * Mettre une entrée à `null` pour revenir au contenu Shopify
 * (hero : vidéo du métaobjet home_hero ; autres blocs : photo produit).
 */
export type SiteImage = {
  src: string;
  /** versions plus légères pour les petits écrans */
  srcSet?: Array<{src: string; width: number}>;
  width: number;
  height: number;
  alt: string;
  /** cadrage quand l'image est recadrée (CSS object-position) */
  position?: string;
};

const DIR = '/images/accueil';

export const SITE_IMAGES: {
  heroHome: SiteImage | null;
  qualities: SiteImage | null;
  instagram: SiteImage | null;
} = {
  heroHome: {
    src: `${DIR}/hero.webp`,
    srcSet: [
      {src: `${DIR}/hero-640.webp`, width: 640},
      {src: `${DIR}/hero-1024.webp`, width: 1024},
    ],
    width: 1512,
    height: 2000,
    alt: 'Femme aux cheveux bouclés châtain cuivré, veste pied-de-poule',
    position: '50% 30%',
  },
  qualities: {
    src: `${DIR}/qualites.webp`,
    srcSet: [
      {src: `${DIR}/qualites-800.webp`, width: 800},
      {src: `${DIR}/qualites-1280.webp`, width: 1280},
    ],
    width: 2000,
    height: 1125,
    alt: 'Longues boucles châtain doré sur une chemise à carreaux',
  },
  instagram: {
    src: `${DIR}/instagram.webp`,
    srcSet: [
      {src: `${DIR}/instagram-640.webp`, width: 640},
      {src: `${DIR}/instagram-1024.webp`, width: 1024},
    ],
    width: 1333,
    height: 2000,
    alt: 'Femme aux cheveux longs bruns méchés, chemise rayée',
    position: '50% 25%',
  },
};

/**
 * Vidéos d'ambiance hébergées dans le dépôt (dossier public/videos).
 * Prioritaires sur l'image du même bloc. `null` = revenir à l'image,
 * puis à la vidéo du métaobjet home_hero.
 * Encodage conseillé : MP4 H.264 sans son, SDR BT.709 (jamais HDR), ≈ 3 Mo
 * par version, « faststart ». Commandes : public/images/LISEZMOI.md.
 */
const VDIR = '/videos/accueil';

export const SITE_VIDEOS: {
  heroHome: {video: HeroVideo; videoMobile: HeroVideo} | null;
  /** hero des collections et de Contact, comme le site actuel ; null = pas de hero */
  heroPages: {video: HeroVideo; videoMobile: HeroVideo} | null;
} = {
  heroHome: {
    // Vidéo iPhone du 28/11/2026 (12,8 s en boucle), convertie du HDR en SDR
    // (BT.709) pour éviter l'effet HDR sur iPhone. Vidéo portrait qui remplit
    // l'écran (comme le site actuel) : ordinateur 900×1600 (2,7 Mo), mobile 540×960 (1,5 Mo).
    video: {poster: `${VDIR}/hero-poster.webp`, sources: [{url: `${VDIR}/hero.mp4`, height: 1080}]},
    videoMobile: {poster: `${VDIR}/hero-poster-mobile.webp`, sources: [{url: `${VDIR}/hero-mobile.mp4`, height: 720}]},
  },
  heroPages: {
    // « Anne » : tournage Alone Hair (vidéo des pages du site actuel), 20 s en boucle
    video: {poster: '/videos/pages/marque-poster.webp', sources: [{url: '/videos/pages/marque.mp4', height: 810}]},
    videoMobile: {poster: '/videos/pages/marque-poster-mobile.webp', sources: [{url: '/videos/pages/marque-mobile.mp4', height: 720}]},
  },
};

export function srcSetOf(image: SiteImage) {
  return [...(image.srcSet ?? []), {src: image.src, width: image.width}]
    .map((s) => `${s.src} ${s.width}w`)
    .join(', ');
}
