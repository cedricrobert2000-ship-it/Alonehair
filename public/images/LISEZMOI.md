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
| `hero.mp4` | ordinateur : vidéo portrait au centre, fond flouté sur les côtés, 1600×900 (≈ 3 Mo) |
| `hero-mobile.mp4` | mobile : même vidéo 16:9 en 960×540 (≈ 1,2 Mo) |
| `hero-poster.webp` / `hero-poster-mobile.webp` | images affichées pendant le chargement |

Le hero est un cadre 16:9 qui suit la largeur de l'écran : les vidéos doivent être en 16:9.

Pour changer de vidéo : remplacer ces fichiers en gardant les mêmes noms, puis pousser sur GitHub.
Pour revenir à la photo : mettre `heroHome: null` dans `SITE_VIDEOS` (`app/lib/site-images.ts`).

**Vidéos d'iPhone : toujours convertir le HDR en SDR**, sinon l'iPhone affiche la vidéo
en HDR (trop lumineuse, couleurs différentes du reste du site). Commandes utilisées (ffmpeg) :

```bash
TM="zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
```

```bash
ffmpeg -i hero.mp4 -an -vf "scale=960:540" -c:v libx264 -preset slow -crf 27 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart hero-mobile.mp4
```

```bash
ffmpeg -i source.MOV -an -filter_complex "[0:v]$TM,split[a][b];[a]scale=1600:-2,crop=1600:900,boxblur=30:2,eq=brightness=-0.04[bg];[b]scale=-2:900[fg];[bg][fg]overlay=(W-w)/2:0,format=yuv420p" -c:v libx264 -preset slow -crf 27 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart hero.mp4
```

```bash
ffmpeg -i hero.mp4 -frames:v 1 -c:v libwebp -quality 80 hero-poster.webp
```

```bash
ffmpeg -i hero-mobile.mp4 -frames:v 1 -c:v libwebp -quality 80 hero-poster-mobile.webp
```

Pour une vidéo filmée à l'horizontale, la version ordinateur peut être un simple `scale=1600:-2` (sans fond flouté).
