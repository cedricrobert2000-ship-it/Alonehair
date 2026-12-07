# Audit du 7/12/2026 — suivi des actions

## Fait dans le code

| Point de l'audit | Ce qui a été fait |
|---|---|
| Pixels Meta et TikTok | Composant `MarketingPixels` : chargés seulement après accord « marketing » dans la bannière cookies ; événements PageView, ViewContent, AddToCart, InitiateCheckout. Il manque les identifiants (voir plus bas). |
| Délai sur la fiche | « Fabriquée sur commande, expédiée sous 2 à 4 semaines » sous le bouton (`MAKING_DELAY`, `app/content/pages.ts`). |
| Paiement en plusieurs fois | « Payez en 4 fois avec PayPal » sous le prix ; dans le panier, rappel « choisissez PayPal puis « Payer en 4 fois » » ; question ajoutée à la FAQ (`SPLIT_PAYMENT`, `SPLIT_PAYMENT_HOW`). Le bouton PayPal de l'ancien thème n'existe pas en Hydrogen : PayPal se choisit sur la page de paiement Shopify. |
| Avis | Bloc d'avis sur la fiche produit et l'accueil, alimenté par les métaobjets `home_review` ; masqué tant qu'il n'y a aucun avis. |
| Lien « Refund Policy » | Affiché « Politique de retour et d'échange » partout. |
| Vide sous la galerie | Galerie fixe pendant le défilement (ordinateur). |
| Panier | « Livraison offerte · Échange sous 14 jours · Paiement en 3 ou 4 fois » (titres des engagements Shopify). |
| Bandeau des collections | Réduit à 26 % de l'écran, sans bouton ; description limitée à 2 lignes : produits visibles dès l'arrivée. |
| Compteur de produits | Nombre exact (« 16 produits »). |
| Newsletter | Formulaire en pied de page (consentement + lien confidentialité) : crée une cliente abonnée aux e-mails dans Shopify. |
| Vidéos TikTok | Section placée au-dessus des engagements sur l'accueil (s'affiche dès que des fiches ont un lien TikTok). |
| Collection `nos-wigs` | Redirection permanente vers `/collections/perruques`. |
| Page 404 | Titre « Page introuvable » + noindex. |
| Vidéos | Accueil 1,5 Mo (mobile) / 2,7 Mo ; pages 1,2 Mo / 2,2 Mo. |
| Accessibilité | Images décoratives vraiment sans texte (cartes, bandes photo) ; les boutons étaient déjà lus en entier (point de l'audit vérifié : faux positif). |

## À faire hors code (dans l'ordre)

### 1. Pixels (Cédric, 15 min)
1. **Meta** : Gestionnaire d'événements → votre pixel → copier l'**identifiant** (15–16 chiffres).
2. **TikTok** : TikTok Ads Manager → Outils → Événements → Web → copier l'**ID du pixel**.
3. Shopify → **Hydrogen** → storefront → **Paramètres du storefront** → **Environnements et variables** →
   environnement **Production** → ajouter :
   - `PUBLIC_META_PIXEL_ID` = l'identifiant Meta
   - `PUBLIC_TIKTOK_PIXEL_ID` = l'identifiant TikTok
4. Redéployer (ou attendre le prochain déploiement), puis vérifier avec l'extension « Meta Pixel Helper »
   **après avoir cliqué « Accepter » dans la bannière cookies**.
5. Installer l'app Shopify **Facebook & Instagram** (et **TikTok**) : catalogue + événement d'achat
   (le paiement est sur Shopify, c'est l'app qui envoie « Purchase » et l'API Conversions).

### 2. Domaine de paiement (Cédric)
L'enregistrement DNS `checkout` existe. Il reste à **connecter** `checkout.alonehair.com` dans
Paramètres → Domaines (cible : Boutique en ligne). Ensuite, dans Hydrogen → Environnements et variables →
Production, vérifier que `PUBLIC_CHECKOUT_DOMAIN` vaut `checkout.alonehair.com` (sinon le corriger).

### 3. Pages légales (propriétaires + juriste)
Paramètres → **Politiques** : remplir **Conditions générales de vente**, **Mentions légales**
(raison sociale, SIRET, adresse, hébergeur Shopify), **Politique d'expédition**. Elles apparaissent
automatiquement dans le pied de page. Corriger la **politique de retour** : mentionner l'échange sous
14 jours et retirer le caractère parasite « 7.1. Principe général` ». Faire valider l'exclusion du droit
de rétractation (produits personnalisés) par un juriste.

### 4. Filtres de collection (Cédric, 10 min)
App **Search & Discovery** → Filtres → ajouter **Longueur**, **Type de lace**, **Type de cheveux**
(options de variantes). Ils s'affichent seuls sur le site.

### 5. Avis clientes (propriétaires, en continu)
Contenu → Métaobjets → **Avis accueil** (`home_review`) → Ajouter : prénom, ville, texte, note.
Ils s'affichent sur l'accueil et les fiches dès le premier avis.

### 6. Newsletter : test (Cédric, 2 min)
Sur alonehair.com, s'inscrire en bas de page avec une adresse personnelle, puis vérifier dans
Clients qu'elle apparaît « abonnée ». Si un message d'erreur s'affiche, prévenir : l'inscription passe
par l'ancien système de comptes Shopify, à confirmer avec les nouveaux comptes clients.

### 7. Google (Cédric)
- Search Console : soumettre `https://alonehair.com/sitemap.xml`.
- Merchant Center (canal « Google & YouTube ») : livraison offerte, échange 14 jours.
- Google Business Profile de la boutique (43 rue des Tournelles).

### 8. Avant la première campagne
Test complet sur iPhone **dans Instagram et TikTok** (navigateurs intégrés), jusqu'à la page de paiement.
Vérifier une fois que brunewig.com redirige vers alonehair.com.
