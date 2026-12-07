# Images du site hébergées dans GitHub

Ces images sont servies directement par le site (Oxygen), sans passer par Shopify.

## Changer une image
1. Préparer l'image en **WebP**, au moins **2400 px de large** pour un plein écran
   (1600 px suffisent pour les autres blocs). Outil gratuit : squoosh.app.
2. Sur GitHub, ouvrir le dossier `public/images/accueil/`, cliquer sur le fichier
   à remplacer → « … » → *Upload files*, déposer la nouvelle image **avec exactement
   le même nom** (ex. `hero.webp`), puis *Commit changes*.
3. Le site se redéploie tout seul en 1 à 2 minutes.

Pour ajouter une image ou changer d'emplacement : `app/lib/site-images.ts`
(largeur, hauteur, texte alternatif, cadrage).

| Fichier | Où il apparaît |
|---|---|
| `accueil/hero.webp` (+ `hero-640`, `hero-1024`) | Grande image du haut de l'accueil |
| `accueil/qualites.webp` (+ `-800`, `-1280`) | Photo dans l'ovale du bloc « Naturels, faits main » |
| `accueil/instagram.webp` (+ `-640`, `-1024`) | Photo du bloc Instagram en bas de l'accueil |

Les fichiers `-640`, `-800`, `-1024`, `-1280` sont des versions plus légères pour
les téléphones. Si vous ne remplacez que le fichier principal, supprimez-les
(et retirez la ligne `srcSet` correspondante dans `app/lib/site-images.ts`)
pour que les téléphones n'affichent pas l'ancienne image.

Les photos produits, collections et l'histoire restent gérées dans Shopify.

## Vidéo du hero (accueil)

La vidéo du hero est dans `public/videos/accueil/` et passe avant l'image :

| Fichier | Rôle |
|---|---|
| `hero.mp4` | ordinateur : 900×1600 (≈ 2,7 Mo) ; la vidéo remplit l'écran, cadrage réglé par `--hero-focus` |
| `hero-mobile.mp4` | mobile : 540×960 (≈ 1,5 Mo) |
| `hero-poster.webp` / `hero-poster-mobile.webp` | images affichées pendant le chargement |

Le hero prend toute la hauteur de l'écran ; la vidéo le remplit (recadrée si besoin).

Pour changer de vidéo : remplacer ces fichiers en gardant les mêmes noms, puis pousser sur GitHub.
Pour revenir à la photo : mettre `heroHome: null` dans `SITE_VIDEOS` (`app/lib/site-images.ts`).

**Vidéos d'iPhone : toujours convertir le HDR en SDR**, sinon l'iPhone affiche la vidéo
en HDR (trop lumineuse, couleurs différentes du reste du site). Commandes utilisées (ffmpeg) :

```bash
TM="zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
```

```bash
ffmpeg -i source.MOV -an -vf "$TM,scale=540:960" -c:v libx264 -preset slow -crf 30 -maxrate 900k -bufsize 1800k -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart hero-mobile.mp4
```

```bash
ffmpeg -i source.MOV -an -vf "$TM,scale=900:1600" -c:v libx264 -preset slow -crf 30 -maxrate 1600k -bufsize 3200k -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart hero.mp4
```

```bash
ffmpeg -i hero.mp4 -frames:v 1 -c:v libwebp -quality 80 hero-poster.webp
```

```bash
ffmpeg -i hero-mobile.mp4 -frames:v 1 -c:v libwebp -quality 80 hero-poster-mobile.webp
```


## Vidéo des autres pages (collections, Contact)

Comme sur le site actuel, les pages collection (`/collections`, `/collections/…`) et Contact
commencent par un hero vidéo « ALONE HAIR / Designed to be rare / Découvrir nos produits ».
Fichiers dans `public/videos/pages/` : `marque.mp4` (ordinateur, 1280 px, 20 s, ≈ 2,2 Mo), `marque-mobile.mp4`
(mobile, 480×854, ≈ 1,2 Mo) et leurs images d'attente. Pour le retirer : `heroPages: null` dans
`SITE_VIDEOS` (`app/lib/site-images.ts`).

Objectif de poids (audit du 7/12/2026) : environ 1 à 1,5 Mo par vidéo mobile, pour un affichage rapide depuis une publicité.
