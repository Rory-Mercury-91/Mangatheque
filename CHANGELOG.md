# Changelog

## [1.3.18] - 2026-12-27

### Ajouté
- Trackers : la page vérifie vraiment la session MAL / AniList. Un jeton expiré est renouvelé tout seul. Si le compte n'est plus reconnu, l'état passe à « Session expirée » avec un bouton Reconnecter.

### Corrigé
- Agenda Adkami : l'extraction suit la nouvelle page (colonnes de la semaine, horaires, liens d'épisodes).

## [1.3.17] - 2026-12-07

### Changé
- Bibliothèque mobile : la recherche reste visible. Tri, dossier, source et pastilles MAL / AniList sont dans le panneau replié. L'épingle et les séries masquées sont sur la ligne du résultat.

## [1.3.16] - 2026-12-07

### Changé
- Références : Liens et Sources Mihon sont deux encadrés identiques, côte à côte (l'un sous l'autre sur mobile).
- Archive locale : les dossiers du foyer s'affichent côte à côte (l'un sous l'autre sur mobile).

## [1.3.15] - 2026-12-07

### Ajouté
- Fiche série : la liste des tomes se replie, et un bouton inverse l'ordre (le tome 1 reste en haut par défaut).
- Contrôle : ordre des blocs des fiches lecture et animé, enregistré sur le compte.
- Références : les sources Mihon sont dans un encadré à droite des liens.

### Changé
- La synchronisation au démarrage se fait en arrière-plan, sans fenêtre bloquante.
- Les conflits tracker ne s'ouvrent que si un compteur a été modifié à la main. Sinon la valeur de l'API est conservée.
- La zone Parution n'apparaît que pour les séries en suivi chapitres.

### Corrigé
- Sync Nautiljon : une couverture collector ne remplace plus celle d'un tome simple. Le script Tampermonkey 1.19.1 présélectionne l'édition simple.

## [1.3.14] - 2026-11-27

### Corrigé
- Archives locales : le rangement utilise uniquement le dossier du compte connecté. Sans dossier personnel, les fichiers ne partent plus dans celui d'un autre.
- Contrôle : le choix du dossier d'archives n'est proposé que pour son propre compte.

## [1.3.13] - 2026-11-18

### Corrigé
- Import Nautiljon : le champ « Prix défaut (€) » de la fiche série dans la modale d'import est désormais correctement pré-rempli dès l'ouverture (avec repli sur le prix global de la fiche).

## [1.3.12] - 2026-11-11

### Corrigé
- Import Nautiljon : le bandeau et la fiche technique 2026 (type, genres, éditeur, tomes VF, prix, statut) sont lus par le scrape automatique et le script Tampermonkey 1.19.0.
- Fiche tome : la date de parution VF et le prix sont lus dans le bandeau.

## [1.3.11] - 2026-10-07

### Ajouté
- Fusion d'import : chaque différence se choisit entre la valeur en base et la valeur proposée.

## [1.3.10] - 2026-10-07

### Corrigé
- Import Nautiljon : la nouvelle fiche (faits sans deux-points, éditions repliées, chapitres webtoon) est de nouveau lue par le scrape automatique et le script Tampermonkey 1.18.0.
- Les tomes « à paraître » et les éditions hors VF ne sont plus importés.

## [1.3.9] - 2026-10-04

### Changé
- Planning ADKami : les séries « Pas encore diffusé » n'apparaissent plus dans le suivi agenda incomplet. Elles y reviennent dès que le statut de diffusion change.
- Sync anime MAL : le statut de diffusion est recopié sur les fiches déjà en bibliothèque.

## [1.3.8] - 2026-10-04

### Ajouté
- Attribution saisons ADKami : le mapping déjà enregistré sur le même ID est repris, pour ajouter une saison, un OAV ou un film sans retirer les cadenas.
- Rapport de suivi : bouton « Garder le tracker pour toutes les séries ».

### Changé
- Les fiches verrouillées sur une autre page ADKami restent masquées ; celles du même ID restent choisissables.

## [1.3.7] - 2026-09-15

### Corrigé
- CI Android : le paquet SDK `tools` n'existe plus ; installation limitée à `platform-tools`.

## [1.3.6] - 2026-09-15

### Corrigé
- Bibliothèque mobile : les filtres (select Mihon, saisie, toggles) restent actifs au retour d'une fiche. Seul le bouton reset les annule.

## [1.3.5] - 2026-09-14

### Ajouté
- Filtres mémorisés durablement (bibliothèque, journal, panneau Adkami).
- Planning Nautiljon : import manuel d'un fichier HTML si Cloudflare bloque.
- Trackers : bouton pour annuler les tomes créés par la dernière sync Nautiljon.

### Changé
- Parseur planning Nautiljon aligné sur le nouveau HTML (dates `data-planning-date`, URLs absolues).
- Sync planning : plus de création de tomes sur une série vide ; uniquement le prochain tome.
- Sync planning : dédoublonnage des inserts (NUMERIC / collector vs classique).

## [1.3.4] - 2026-08-13

### Ajouté
- Rapport de suivi tracker consultable (bouton header / Trackers / fin de sync au démarrage, sans ouverture auto).
- Résolution des conflits : garder le tracker (pull) ou garder l’app (push, y compris 0).

### Changé
- Sync manga : un côté vide s’aligne sur le côté rempli ; deux progressions > 0 différentes restent en conflit.
- Un pull déjà appliqué puis remis à 0 n’est plus re-tiré : conflit répété (« déjà proposé deux fois »).
- Tokens MAL / AniList : filtre explicite du compte connecté.
- Calendrier de parution : libellé « Dernier chapitre paru » (distinct de la lecture).

## [1.3.3] - 2026-08-11

### Ajouté
- Contrôle : racine d'archives locale par propriétaire (liaison compte + choix du dossier parent).

### Changé
- Modale archive : source affichée en premier ; libellé de déplacement allégé.
- Contrôle : contraste des options des menus « Navigateur pour les liens ».

## [1.3.2] - 2026-08-11

### Ajouté
- Archives locales : lien dossier PC, rescan, fusion directe / fusion scan (`-scan`), marquer comme complet (plafond forcé).
- Parution des chapitres (webtoon) : planning, catch-up, pause saison auto.
- Hub planning Animé / Webtoon.
- Fiche série : nav sections, synopsis repliable, badge archive incomplète, recommandations AniList en secours.

### Changé
- Fiche série : ordre des sections (lecture, synopsis, coûts, parution, références, archive).
- Possédés : tomes avec propriétaire uniquement ; plafond archive sur le compteur VF.

## [1.3.1] - 2026-08-08

### Ajouté
- Planning ADKami : filtres À voir / Vu / Ma liste / Tout (avec hors biblio après sync).

### Changé
- Sync sorties Nautiljon : fetch HTTP rapide puis WebView Cloudflare ; BDD sync allégée.
- Planning Nautiljon : ouverture WebView plus rapide si Cloudflare (cooldown HTTP).
- Suivi chapitres : plus d'écart forcé lus/disponibles ; +1 au max relève toujours les deux compteurs.
- Suivi Anime / Lectures : « En cours » triés du plus grand % au plus petit.
- Barres de progression : largeur alignée même sans bouton +1.

## [1.3.0] - 2026-08-06

### Changé
- Fiche série / animé : liens de références en badges compacts (au lieu de gros boutons).
- Fiche série : plus de doublon Mihon dans les références (les badges Sources Mihon ouvrent déjà le catalogue).

## [1.2.89] - 2026-08-06

### Ajouté
- Fiche série : modale `Références` (fiche source, trackers MAL/AniList, sources Mihon) avec sections repliables.
- Section `Références` sur les fiches détail : liens hors header, bouton `Gérer` unifié.

### Changé
- Modale `Modifier` : MAL ID / AniList ID déplacés vers la modale `Références`.
- Import Nautiljon (sas Mihon) : plus de badges d'appartenance propriétaire à l'enrichissement.
- Footers de modales : bouton Enregistrer/Valider aligné à droite.
- Actions de section (`Gérer`, `Traduire`, `Lier…`) : même densité et espacement.

## [1.2.88] - 2026-08-05

### Ajouté
- Fiche série : modale d'édition des sources Mihon avec ajout, modification et suppression manuelle.

### Corrigé
- Fiche série : accès aux sources Mihon déplacé sur la ligne dédiée au lieu du header.
- Nautiljon : repli visible du planning si Cloudflare bloque encore la WebView hors écran.
- Couvertures Nautiljon : proxy image durci pour réafficher les images servies derrière protection anti-bot.

## [1.2.87] - 2026-08-04

### Changed
- `findWorkByTitle` ne charge plus `select('*')` : uniquement `id`, `title`, `mal_id`, `anilist_id` (pas de titres alternatifs en table `works`).
- Import Mihon : un seul scan titres (`fetchWorkTitleMatchIndex`) pour remplir la map de dédoublonnage, au lieu d’un `findWorkByTitle` par entrée.


## [1.2.86] - 2026-08-04

### Changé

- Sas Mihon : pagination 100 entrées / page (file + ignorées).
- Sas Mihon : chargement allégé (colonnes tableau uniquement ; fiche complète à l'ouverture détail / enrich).

### Ajouté

- Sas Mihon : indicateur « Cache local · maj … » avec Actualiser ciblé.

## [1.2.85] - 2026-08-04

### Ajouté

- Sas Mihon : mémorisation des filtres, tri, recherche et compte Mihon entre les visites.
- Sas Mihon : cache IndexedDB de la file (affichage instantané, refresh réseau silencieux).

## [1.2.84] - 2026-08-04

### Changé

- Sync catalogue : listes `works` / `animes` allégées (sans synopsis ni JSONB lourds) ; fiches complètes toujours via détail.
- Bibliothèque / stats / export : un seul scan volumes pour meta + progression lecture.
- Dashboard : compteurs lecture depuis le cache biblio IndexedDB si disponible.
- Prefetch fiches : page suivante uniquement, favoris réutilisés (plus de scan global).

### Ajouté

- Cache mémoire + IndexedDB pour l'index sources Mihon (invalidé via `lastFetchedAt`).

## [1.2.83] - 2026-08-04

### Changé

- Sas Mihon : file d'attente en tableau triable (image, série, MAL, AniList, sources, actions).
- Suppression de l'affichage UUID et du bouton « Liste » (ancienne méthode Tampermonkey).

### Ajouté

- Flag « Ignorer » : la série quitte le sas et n'est plus réinjectée à l'import backup (filtre « Ignorées » pour restaurer).
- Migration `mihon_ignored_entries` pour persister les exclusions.

## [1.2.82] - 2026-08-03

### Corrigé

- Sync planning Nautiljon : plus d'échec « Évaluation WebView interrompue » (evals concurrentes / HTML trop lourd).

## [1.2.81] - 2026-08-03

### Ajouté

- Import backup Mihon : choix du propriétaire avant import ; les séries déjà présentes reçoivent le compte Mihon sans doublon.

## [1.2.80] - 2026-08-03

### Corrigé

- Après une action locale (ex. sortir une fiche du sas Mihon), la bibliothèque refetch immédiatement au lieu d'attendre la sync catalogue horaire.

## [1.2.79] - 2026-08-03

### Corrigé

- Enrichir Nautiljon et l'import guidé respectent le choix WebView / navigateur de Journal → Contrôle.

## [1.2.78] - 2026-08-02

### Changé

- Sync catalogue Supabase : alignement local au plus 1×/heure (premier plan), plus de Realtime ni poll 45 s.
- Bouton Sync (header + Contrôle) : force l'alignement et repart le délai d'1 h.
- Arrière-plan mobile : sync catalogue suspendue jusqu'au retour au premier plan.
- Chargement UI : cache local d'abord, moins de refetch réseau à la navigation.

## [1.2.77] - 2026-08-02

### Corrigé

- Enrichissement tomes : WebView2 reste actif hors écran (flags anti-throttle) sans ramener l'app au premier plan.

## [1.2.76] - 2026-08-02

### Corrigé

- Date d'ajout : recalée à la sortie du sas Mihon (entrée réelle en bibliothèque).
- Enrichissement tomes Nautiljon : plus de vol de focus Windows pendant le scrape hors écran.

## [1.2.75] - 2026-08-02

### Corrigé

- Build TypeScript : narrowing Map/Set dans `mihonSourceDisplay` (échec release v1.2.74).

## [1.2.74] - 2026-08-02

### Note

- Tag créé mais release échouée (erreur TypeScript TS2322). Contenu repris dans 1.2.75.

### Corrigé

- Sources Mihon : résolution des noms via l'index Keiyoushi à l'affichage (filtre biblio / sas / fiche).
- Backfill des `source_name` manquants après « MAJ index sources » et sync démarrage.

## [1.2.73] - 2026-08-02

### Ajouté

- Mobile : « Enrichir Nautiljon » ouvre la recherche BDD préremplie dans le navigateur (scrape / JSON manuel).

### Corrigé

- WebView scrape planning Nautiljon : fermeture systématique après sync (plus de fenêtre zombie sans bouton ×).

## [1.2.72] - 2026-07-31

### Ajouté

- Contrôle : choix d'ouverture des liens Nautiljon / catalogues (WebView Tauri ou navigateur préféré).

### Corrigé

- Enrichissement des fiches tome Nautiljon : une WebView hors écran réutilisée (plus de flash à chaque tome) + barre de progression fiable dans la modale d'import.

## [1.2.71] - 2026-07-30

### Corrigé

- `Cargo.toml` : virgule invalide en fin de ligne `version` (échec parse TOML / release v1.2.70).
- Build TypeScript : import inutilisé `extractNautiljonVolumeDetailsFromHtml` (échec release v1.2.69).

### Ajouté (contenu v1.2.69 non publié)

- Import Nautiljon guidé (WebView) : choix chapitres/tomes, appartenance Mihon/achat, barre de progression des fiches tome.
- Catalogue source Mihon dans une WebView dédiée (sans fermer Nautiljon).
- Fusion de fiches doublons depuis la fiche détail.
- Modales d'import flottantes (déplaçables, clics possibles derrière).

### Corrigé (contenu v1.2.69 non publié)

- Données Nautiljon prioritaires sur Mihon (titre, meta, cover, suivi).
- Tomes : édition VF uniquement (compteur VF, pas VO / pas non parus) ; dates, covers et prix scrapés.
- Scroll de la page verrouillé derrière les modales (fiche détail).

## [1.2.70] - 2026-07-30

### Note

- Tag créé mais release échouée (`Cargo.toml` TOML invalide). Contenu repris dans 1.2.71.

## [1.2.69] - 2026-07-30

### Note

- Tag créé mais release échouée (erreur TypeScript TS6133). Contenu repris dans 1.2.71.

## [1.2.68] - 2026-07-30

### Corrigé

- Sources Mihon : plus de faux « Source obsolète » (index Keiyoushi ~2000 IDs tronqué à 1000 par PostgREST).

## [1.2.67] - 2026-07-30

### Corrigé

- Import Mihon : plus de faux « Source déjà présente » quand l'URL catalogue manque (dédup par chemin).

## [1.2.66] - 2026-07-30

### Corrigé

- Sync globale : barre d'avancement AniList affichée pendant la passe manga (MAL+AniList).

## [1.2.65] - 2026-07-30

### Ajouté

- Sas Mihon : filtre **select** par source pour traiter une file ciblée.
- Bibliothèque lectures : filtre **Source** à côté du tri (sources Mihon présentes).

### Corrigé

- Sync lectures manga : préchargement listes MAL/AniList (bulk) au lieu du N+1 HTTP.
- Sync démarrage alignée sur la sync globale (`syncGlobalTrackers`) ; API = source de vérité.
- Index Keiyoushi : bascule sur `index.json` (fin des faux positifs « Source obsolète »).
- Détection obsolète uniquement via l'index chargé ; fiche détail branchée sur l'index.

## [1.2.64] - 2026-07-29

### Ajouté

- Import Mihon multi-sources : rattachement à une même fiche (MAL / AniList / titre exact) au lieu de créer des doublons.
- Table `work_mihon_sources` + affichage des sources (sas + fiche détail) avec lien catalogue.
- Sas Mihon : **Résoudre titres** (Jikan), **Vers bibliothèque** (sans Nautiljon), filtres Avec MAL / AniList, recherche.
- Sources absentes du catalogue Keiyoushi affichées comme **Source obsolète**.

### Corrigé

- Enrichissement Nautiljon depuis le sas : cover Nautiljon prioritaire, champs chapitres fusionnés, appartenance Mihon avec `targetWorkId`.
- Sync lecture MAL / AniList : exclusion du sas `pending_mihon` (ne synchronise plus ~800 fiches d'attente).
- Sas : plus d'auto-refresh ; chargement sources Mihon par lots (évite Bad Request PostgREST).

## [1.2.63] - 2026-07-29

### Corrigé

- **Envoi direct** Nautiljon avec fiche Mihon ciblée (`targetWorkId`) : met à jour la fiche et sort du sas (plus d'échec silencieux).
- File d'attente Mihon : rechargement après enregistrement (la ligne disparaît bien).
- Firefox : plus d'ouverture `mangatheque://` (erreur `file:///`) — secours presse-papiers + import au focus de l'app.
- Userscript **v1.17.5**.

## [1.2.62] - 2026-07-29

### Ajouté

- Import Nautiljon sous Firefox : secours **presse-papiers + `mangatheque://import-clipboard`** si `127.0.0.1` est bloqué.
- Userscript **v1.17.4** : export JSON Firefox sans `file:///` ; `@updateURL` GitHub.

### Corrigé

- Erreur Firefox « ne peut pas … vers file:/// » lors du renvoi Nautiljon → app (blocage HTTPS → local / téléchargement blob).

## [1.2.61] - 2026-07-29

### Corrigé

- Desktop : ouverture avec un navigateur choisi (Firefox, chemin `.exe`, etc.) — permission Tauri `openWith` + lancement natif pour les chemins `Program Files`.

## [1.2.60] - 2026-07-29

### Ajouté

- Contrôle (desktop) : choix du **navigateur** pour ouvrir les liens externes (Chrome, Firefox, Edge, Brave, Opera, ou commande personnalisée).

## [1.2.59] - 2026-07-29

### Ajouté

- Sas Mihon : bouton **Ouvrir la fiche** après enrichissement JSON (vérification rapide).
- Fiches Lectures : sections **Galerie** et **Recommandations** (Jikan), comme sur les fiches Animé.
- Desktop : suppression automatique du fichier JSON Nautiljon après import réussi.

### Corrigé

- Import JSON sas Mihon : `mihonOwnerName` correctement appliqué même sans tomes physiques (placeholder « Série numérique »).
- Fusion import : conservation / fusion des placeholders chapitres entrants.
- Userscript Nautiljon **v1.17.3** : export JSON instantané depuis la modale (plus d'attente prefetch / appel `127.0.0.1` bloquant).
- Userscript Nautiljon **v1.17.2** : export JSON / envoi réutilise le cache dates·prix déjà chargé dans la modale (plus de rescrape de 1–2 min).

## [1.2.58] - 2026-07-29

### Ajouté

- Sas Mihon : bouton **Joindre JSON** par fiche (enrichissement Nautiljon mobile sans serveur local).
- Sas Mihon : **Résoudre IDs** MAL ↔ AniList manquants sur la file d'attente.
- Import backup Mihon : résolution AniList depuis MAL (et inverse) à la création.
- Userscript Nautiljon **v1.17.1** : en fiche seule, choix **Version tomes** ou **Version chapitres** (même si seuls des tomes VO existent — défaut chapitres pour les scans).

## [1.2.57] - 2026-07-29

### Corrigé

- Android : plus de « Failed to fetch » à l'ouverture Nautiljon (le serveur local Tampermonkey n'existe que sur bureau).

## [1.2.56] - 2026-07-29

### Ajouté

- Modale sync démarrage : barre de progression temps réel pour Lecture MAL, Lecture AniList et Anime MAL.

## [1.2.55] - 2026-07-29

### Ajouté

- Release Windows Portable (`.zip`) en plus de l'installateur NSIS (`.exe`) ; plus de MSI.
- Sync auto au démarrage : pipeline modale (Nautiljon → Index Mihon → Lecture MAL → Lecture AniList → Anime MAL), 20 s après le Dashboard.
- Sas Mihon : barre de filtres rapides Sans MAL / Sans AniList ; boutons icônes sur mobile.

### Modifié

- Intervalle sync trackers auto : 1 h → 4 h (par étape) ; Nautiljon / Index Mihon : 1×/24 h.
- Verrou global : aucune sync manuelle ou auto si un processus est déjà en cours.
- Les syncs manuelles n'impactent plus les compteurs d'intervalle automatique.
- Trackers mobile : disposition Provider|État / icônes Sync·Déconnexion / barre de progression.

### Supprimé

- Contrôle : section Recherche Nautiljon et section Attribution saisons ADKami (reste via Scan IDs).
- Textes d'aide (infobulles / guides) sur Sas Mihon, Contrôle et Trackers.

## [1.2.54] - 2026-07-28

### Ajouté

- Recherche Nautiljon in-app (DuckDuckGo) et handoff Tampermonkey avec ID fiche armé.
- Sas Mihon (mode dév) : import backup `.tachibk`, file d’attente, enrichissement Nautiljon.
- Index sources Keiyoushi, URL catalogue ouvrable, réinitialisation / suppression du sas.
- Migrations `enrichment_status` et `mihon_sources` + champs catalogue sur `works`.

### Corrigé

- Import fiche Nautiljon via WebView abandonné (Cloudflare) au profit du mix navigateur + script.
- Affichage du résultat / file d’attente Mihon (espacement, récap, actions).

## [1.2.53] - 2026-07-28

### Ajouté

- Temps de visionnage (durée MAL × épisodes vus) sur le tableau de bord et le suivi animé.
- Switch Mois / Jours / Heures pour l’affichage du temps agrégé.
- Temps des séries terminées sur les cartes Terminé / Terminés.
- Temps visionné sur la carte Statut de Mon suivi (fiche animé, en heures).

## [1.2.52] - 2026-07-28

### Corrigé

- Attribution saisons : liste de recherche MAL en portal (plus coupée en bas de tableau).
- Menu élargi (~640 px) pour lire les titres complets.

## [1.2.51] - 2026-07-28

### Ajouté

- Contrôle : Mode dév déplacé depuis le Journal ; filtre **Validés 🔒**.
- Scan IDs : actions uniformes par ligne ; copie query / MAL / fiche.
- Attribution saisons : recherche MAL libre, retrait des préremplis, bloc « saison future ».
- Scan : fallback de query EN → titre principal → JA si aucun résultat.

### Corrigé

- Padding de la page Contrôle aligné sur le Journal.
- Fiche validée 🔒 ne reste plus « Introuvable » (passe en Traité).
- Types média lisibles (`tv_special`, `tv_series`…) + section ADKami FR.
- Listes d’attribution : fiches déjà validées exclues des propositions.

## [1.2.50] - 2026-07-26

### Ajouté

- Verrou mapping MAL ↔ ADKami (`adkami_mapping_validated`) : fiches validées masquées des autres pages.
- Case « Mapping ADKami validé (🔒) » sur la fiche animé.
- Attribution : OAV / films / spéciaux validables sans fiche MAL.

### Corrigé

- Sync MAL/AniList auto différée au démarrage + yield entre séries (moins de figeage UI).
- Un seul refresh bibliothèque en fin de sync manga (plus un reload par œuvre).

## [1.2.49] - 2026-07-26

### Ajouté

- Scan IDs : statuts **Traité** et **Pas encore sorti** ; boutons Masquer / Pas encore sorti.
- Filtre « Pas encore sortis » + option pour les masquer dans la vue Tous.
- Après attribution saisons : toutes les fiches du même ID ADKami passent en Traité.

### Corrigé

- Clics Masquer / Pas encore sorti sans effet UI (resync React + match ID numérique).

## [1.2.48] - 2026-07-26

### Ajouté

- Attribution multi-saisons ADKami (scrap fiche, plages éditables, scission Partie 1/2).
- Recherche ADKami par titre (`video?search=`) depuis la fiche et en scan bulk (Contrôle).
- Journal : hub Activité / Contrôle ; types ADKami inconnus signalés.
- Plages `adkami_episode_from` / `to`, index de saison, saison active planning.
- Digressions décimales (24.5, 24.9, 18.5…) sans arrondi forcé au demi.
- Défaut 12 épisodes si le total MAL/Jikan est inconnu (séries).

### Corrigé

- Matching planning par `adkami_id` + plage ; dédup agenda (id + épisode + horaire).
- Recherche bibliothèque : ignore accents et ponctuation.
- Scan IDs : toute la bibliothèque paginée (plus seulement les sans ID).
- Picker « Choisir » : enchaîne sur l’attribution des saisons ; ID manuel possible.
- Digressions / spéciaux peuvent partager une même fiche MAL.

## [1.2.47] - 2026-07-25

### Ajouté

- Mode dév (Journal) : filtres MAL / AniList / ADKami dans les bibliothèques.
- Offset épisodes ADKami (saisons fusionnées) + demi-épisodes (ex. 36.5).
- Titre de fiche copiable (clic bureau / appui long mobile).
- Lien externe dans les pickers MAL / AniList pour vérifier la fiche.
- Relations lecture ↔ animé sans MAL ID (liaison locale `workId`).

### Corrigé

- Planning : masque les animés cachés ; créneaux Japon en français.
- Relations API non retirables ; seules les liaisons manuelles le sont.
- Export historiques : libellés lectures / visionnage + TXT animés.
- Compteurs suivi : exclut « Pas encore diffusé ».
- Relations lectures : uniquement « Lier un animé » depuis la bibliothèque.

## [1.2.46] - 2026-07-24

### Ajouté

- **Masquer dans ma liste** (animé et lectures) : masquage personnel par compte, hors grille / compteurs / stats / alerte ADKami.
- Bouton œil dans les filtres pour afficher uniquement les séries masquées ; Masquer / Démasquer sur la fiche.
- Retour fiche : revient à la page précédente (filtres bibliothèque mémorisés par onglet).
- Sync trackers auto : cooldown 1 h + pas de chevauchement ; boutons grisés pendant une sync.

### Corrigé

- Recherche « Ajouter un animé » depuis une fiche manga : préremplit avec le titre de la série.
- Sync MAL / AniList retirée des fiches série (reste disponible via Trackers).

## [1.2.45] - 2026-07-24

### Ajouté

- Relations **manga ↔ animé** manuelles : lier / retirer depuis les fiches (complément quand MAL/Jikan est incomplet).
- Import XML ADKami hybride : applique `series_adk_id` à la création et aux fiches déjà présentes.
- Filtres journal pour les actions **animé**.

### Corrigé

- Sync manga / animé : plus de faux « lu aujourd’hui » — `updated_at` / `read_at` inchangés si la progression ne change pas.
- Journal d’activité : libellés FR pour les actions animé et les champs Nautiljon (`release_date` → « date de sortie », etc.).
- Liens externes (MAL / ADKami) plus lisibles sur mobile.
- Liens journal vers la fiche animé (`/anime/…`).

## [1.2.44] - 2026-07-24

### Ajouté

- **Domaine Animé** : bibliothèque, fiche détail, stats de visionnage, favoris foyer.
- **Planning ADKami** : agenda hebdomadaire, sync au lancement / à l’ouverture de la page (pas de polling), pastille « Vu » seulement pour les épisodes déjà sortis.
- Import **XML** sur le planning : mapping ADKami (`series_adk_id`) **ou** export liste MAL (séries en cours / à voir / en pause).
- Sync **anime MAL** (API) : création des fiches absentes + alignement de la progression (Trackers).
- Liens **streaming** sur la fiche animé (ADN, Crunchyroll, Netflix, Prime Video, YouTube…).
- Traduction **synopsis** (API Google gtx) + strip du suffixe MAL Rewrite.
- Relations **manga ↔ animé** enrichies via Jikan ; ajout manga depuis une relation.
- Labels FR pour genres / thèmes / démographies et sources MAL (`light_novel` → « Light novel », etc.).
- Liens externes MAL / ADKami sur les fiches ; IDs visibles en tooltip.
- Alerte planning « sans ID ADKami » avec bouton **Fiche** vers le détail.
- Logo / icône app **Nexus**.

### Corrigé

- Liens ADKami : sections `anime` / `hentai` / `drama` (URL du type `adkami.com/hentai/2267`), parse agenda + champ formulaire.
- Sync anime : plus de faux échecs « déjà en bibliothèque » (relecture MAL ID + création idempotente) ; catalogue animé paginé.
- UI : alertes de sync **persistantes** (fermeture manuelle) — Trackers, Planning, Nautiljon.
- Planning : plus de sync horaire ni de rechargement continu via le hub Supabase — sync au lancement (différée hors UI), à l’entrée sur la page (semaine non cachée), ou via Actualiser. Fetch HTTP ADKami en `spawn_blocking` (plus de freeze runtime).
- Sync liste animé MAL : paramètre `nsfw=true` (sans lui, les titres « gray » / NSFW étaient exclus de l’API alors qu’ils figurent dans l’export XML).
- Planning : les épisodes **futurs** ne sont plus marqués « Vu ».
- UI modales : actions Annuler / Enregistrer en icônes ; MAL + ADKami (ou AniList) côte à côte.

### Technique

- Migrations Supabase : `20260723210000_animes` … `20260723250000_animes_adkami_id_non_unique`.
- Fetch agenda ADKami via commande Rust (`fetch-adkami-agenda`).
- Schéma JSON / types catalogue animé (`animes`, `user_anime_progress`, `anime_agenda_entries`, favoris).

## [1.2.43] - 2026-07-21

### Ajouté

- Liens dynamiques **MyAnimeList** / **AniList** sur la fiche (comme Nautiljon).
- Résolution croisée des IDs via AniList (`idMal` ↔ media id) à l’enregistrement.
- Recherche d’ID depuis la **liste perso** MAL/AniList (+ catalogue si absente).
- Sync **bidirectionnelle** : pull + dernière MAJ gagne + push (création AniList/MAL si besoin).

### Corrigé

- Sync : une série absente de la liste AniList ne bloque plus le push (création d’entrée).
- Concurrence MAL/AniList : plus de `max` aveugle qui réécrit une baisse volontaire.

## [1.2.42] - 2026-07-21

### Corrigé

- Fiche œuvre : après sync MAL/AniList, la progression affichée se **rafraîchit** (plus de 0/N figé alors que le suivi de lecture montre 100 %).
- Hooks de lecture branchés sur le hub Supabase (même source que le suivi de lecture).
- Fiche alignée sur le **catalogue complet** : progression chapitres/tomes sans filtre possession (comme le suivi).

## [1.2.41] - 2026-07-21

### Corrigé

- Progression de lecture : les lectures (chapitres, tomes, abandonnée) filtrent toujours par **`user_id`** du compte cible.
- Depuis le SELECT foyer, sans ce filtre `maybeSingle` / sync pouvait prendre la progression d’**un autre membre** (ex. sync MAL du frère écrasée sur ton compte via `max(local_frère, remote)`).

### Notes

- Si une sync a déjà copié la progression d’un autre compte sur le tien, relancer une sync tracker **depuis ton compte** (ou corriger manuellement le +1) pour rétablir la bonne valeur.

## [1.2.40] - 2026-07-21

### Corrigé

- Sync AniList : utilise `Media.mediaListEntry` (compte Bearer) — `MediaList(mediaId)` seul pouvait renvoyer la progression d'**un autre utilisateur** (ex. 106 au lieu de 122).
- Sync multi-trackers : prend le **max** MAL/AniList/local si les deux IDs sont renseignés.
- Message sync fiche : affiche la valeur API reçue (`API 122 ch. · appliqué 122`).

### Notes

- Pas de récupération auto du MAL ID depuis AniList (cette série a `idMal: null` côté AniList).

## [1.2.39] - 2026-07-21

### Corrigé

- Sync tracker chapitres : relève le **catalogue local** si l'API renvoie plus que le total connu (ex. 122 API vs 106 catalogue → affichage 122/122).
- Sync tomes : appliquée sur **tout le catalogue** de tomes (plus seulement les tomes « possédés »).

### Ajouté

- **Sync automatique** des trackers liés : après OAuth, et une fois par session au démarrage.

## [1.2.38] - 2026-07-21

### Modifié

- **Suivi de lecture** : catalogue **complet** (toutes les séries), sans filtre possession. Le toggle choisit le **compte lié** dont on affiche la progression.
- Pastille par défaut = propriétaire lié au compte connecté (édition possible).

### Corrigé

- OAuth **MyAnimeList** : `Failed to fetch` — proxy HTTP natif aussi pour `api.myanimelist.net` (profil / sync), pas seulement l’échange de token.

## [1.2.37] - 2026-07-21

### Modifié

- **Suivi de lecture** : le switch propriétaire met à jour toute la page avec la **progression du propriétaire choisi** (compte lié).
- Édition (+1) uniquement sur le toggle lié au compte connecté ; sinon consultation seule.
- Trackers OAuth : échange de token via **proxy HTTP Rust** (contourne `Failed to fetch` / CORS sur Android).

### Technique

- Migration Supabase : `20260721140000_reading_progress_select_household.sql` (SELECT foyer sur les tables de progression).
- Commande Tauri `oauth_token_exchange` + permission `allow-oauth-token-exchange`.

## [1.2.36] - 2026-07-21

### Corrigé

- **Suivi de lecture** : progression toujours celle du compte auth connecté sur le catalogue foyer ; le filtre propriétaire ne change plus que le compteur « séries possédées ».
- Affichage chapitres : plus de forçage artificiel 16→15 ; à 100 % sur une série encore publiée, le statut reste « En cours ».
- Crash `Cannot read properties of undefined (reading 'map')` sur la fiche détail (ownerIds / mihonOwnerIds).
- Trackers OAuth **Android** : permission `deep-link:default`, écoute deep link plus robuste, Custom Tab (`inAppBrowser`).

### Notes release

- Sur MAL / AniList, l’URI mobile desktop doit être exactement `mangatheque://tracker-callback`.
- Secret AniList toujours requis : `VITE_ANILIST_CLIENT_SECRET`.

## [1.2.35] - 2026-07-21

### Corrigé

- Crash `Cannot read properties of undefined (reading 'length')` sur les listes d'appartenance Mihon / acheteurs.
- Switch propriétaire du **suivi de lecture** : toute la page (listes et totaux) se met à jour, plus seulement le premier bloc.
- OAuth **AniList** : Authorization Code + `VITE_ANILIST_CLIENT_SECRET` (fin de l'erreur `unsupported_grant_type`).
- OAuth **MyAnimeList** : retour du token vers l'app via deep link (PKCE / state en localStorage).

### Notes release

- Nouveau secret GitHub Actions / `.env` : `VITE_ANILIST_CLIENT_SECRET`.
- Sur AniList et MAL, enregistrer l'URI exacte affichée dans la modale Trackers (`mangatheque://tracker-callback` en desktop, ou `http://localhost:1420/tracker-oauth.html` en web).

## [1.2.34] - 2026-07-21

### Ajouté

- Trackers **MyAnimeList** et **AniList** : modale de connexion OAuth (Journal → Trackers), tokens liés au compte connecté.
- Champs **MAL ID** / **AniList ID** sur les œuvres ; boutons Sync sur la fiche détail et sync bibliothèque depuis la modale.
- Multi-Mihon : plusieurs comptes Mihon possibles sur le même tome (économie comptée une seule fois).

### Modifié

- Suivi de lecture : catalogue foyer (achat ou Mihon) lisible par tous ; progression toujours celle du compte connecté.
- Filtre propriétaire du suivi : ne change que le compteur « séries possédées ».

### Notes release

- Secrets GitHub Actions à renseigner : `VITE_ANILIST_CLIENT_ID`, `VITE_MAL_CLIENT_ID` (en plus des secrets Supabase existants).
- Migration Supabase : `20260721120000_tracker_mal_anilist.sql`.
- Redirect OAuth : web `…/tracker-oauth.html` ; Android/desktop `mangatheque://tracker-callback`.

## [1.2.33] - 2026-07-20

### Modifié

- Séries chapitrées encore **En cours** : la lecture à jour du catalogue ne passe plus en « Terminée » — écart d'1 chapitre (ex. 99/100) ; le **+1** relève lu et total (ex. 100/101). Les statuts Terminée / En attente / Abandonnée gardent le 100 % classique. Tomes inchangés.

## [1.2.32] - 2026-07-20

### Ajouté

- Bouton **+1** chapitres dans **Suivi de lecture → En cours** : incrémente la lecture directement depuis la liste (relève le total catalogue si besoin).

## [1.2.31] - 2026-07-20

### Ajouté

- Bouton **+1** sur la progression chapitres (fiche série) : incrémente les chapitres lus et relève le total catalogue si déjà à jour.

## [1.2.30] - 2026-07-20

### Ajouté

- Userscript Nautiljon **1.15.9** : mode **Fiche seule** — export / envoi des métadonnées sans choisir d'édition ni de liste de tomes/chapitres (préremplissage app, bascule Tomes ↔ Chapitres pour scan / trad).

## [1.2.29] - 2026-07-20

### Ajouté

- Bouton **Exporter historique de lecture** sur la page Suivi de lecture : fichier `.txt` (nom, progression tomes/chapitres, statut) pour partage ou analyse IA.

## [1.2.28] - 2026-07-13

### Ajouté

- Normalisation automatique des genres/thèmes à l'import Nautiljon et à la sauvegarde (alias canoniques, fusion Amour/Histoire, retrait Homosexualité).
- Volet **Tags** bibliothèque : recherche, redimensionnement à la souris, hauteur mémorisée.

### Modifié

- Saisie genres/thèmes dans la modale œuvre : texte libre pendant l'édition, parsing au blur/enregistrement (espaces et virgules fiables).

## [1.2.27] - 2026-07-13

### Ajouté

- Relevé automatique des totaux chapitres VF/VO lorsque la saisie « Chapitres lus » dépasse le catalogue enregistré.

### Modifié

- Saisie chapitres lus : plus de plafond bloquant à la validation — le catalogue s'aligne sur la progression saisie.

## [1.2.26] - 2026-07-13

### Ajouté

- Page **Suivi de lecture** : aperçu bibliothèque/possédées, tomes et chapitres lus, statuts cliquables, 6 dernières lectures, liste des séries en cours, filtre par propriétaire.

### Modifié

- Couvertures : normalisation centralisée des URLs Nautiljon (`imagesmin`, `mini`), variantes `CoverImage` (natural / tile / fill), grille bibliothèque et affichage fiche détail.
- Userscript Nautiljon 1.15.8 : prise en charge des éditions scan/trad et import sans édition VF obligatoire.
- Bibliothèque bureau : pagination 32 œuvres (4×8) et tuiles à largeur plafonnée.
- Sync Supabase : rechargement silencieux sur le suivi de lecture ; tables de progression utilisateur écoutées.

### Corrigé

- Pixellisation des couvertures (miniatures Nautiljon étirées).
- Flash de rechargement sur la page Suivi de lecture lors des syncs sans changement de données.

## [1.2.25] - 2026-06-22

### Corrigé

- Userscript Nautiljon 1.15.7 : export JSON Firefox Android — ancre blob en priorité (comme v1.15), `@downloadMode browser`, suppression du faux succès GM_download.

## [1.2.24] - 2026-06-22

### Corrigé

- Userscript Nautiljon 1.15.6 : téléchargement fichier JSON (data URL base64, partage Android, messages honnêtes si seul le presse-papiers fonctionne).

## [1.2.23] - 2026-06-22

### Corrigé

- Userscript Nautiljon 1.15.5 : export JSON fiable sur PC, Android et tablette (GM_download multi-stratégies, retour visuel, presse-papiers mobile en secours).

## [1.2.22] - 2026-06-22

### Corrigé

- Userscript Nautiljon 1.15.3 : bouton « Télécharger JSON » actif par défaut (type VF pré-coché), style distinct quand activé, export possible malgré les doublons de numéros.

## [1.2.21] - 2026-06-22

### Corrigé

- Fiche série : saisie « Chapitres lus » enregistrée à la validation (blur ou Entrée), plus à chaque chiffre tapé.

## [1.2.20] - 2026-06-22

### Corrigé

- Bibliothèque (bureau) : suppression de l'espace vide en bas de page causé par le préchargement de la page suivante dans le flux scroll.

## [1.2.19] - 2026-06-22

### Ajouté

- Cache local des fiches série (IndexedDB) : affichage instantané puis revalidation en arrière-plan.
- Préchargement des fiches des pages courante et suivante de la bibliothèque.
- Buffer pagination bibliothèque : page courante et suivante montées en DOM ; couvertures de la page suivante en chargement prioritaire.

### Modifié

- Tri bibliothèque par défaut : titre A→Z.
- Filtres bibliothèque : repli du tiroir principal au scroll volontaire de la liste.
- Journal d'activité : suppression du verrouillage du scroll quand le tiroir filtres est ouvert.

## [1.2.18] - 2026-06-23

### Modifié

- Filtres bibliothèque (mobile) : quatre groupes principaux sur une ligne ; repli auto des volets au scroll de la liste.
- Suppression du verrouillage du scroll quand le tiroir filtres est ouvert.
- Modale d'aide filtres : légende visuelle alignée sur les six groupes (icônes et disposition).

## [1.2.17] - 2026-06-22

### Corrigé

- Filtres bibliothèque (mobile / tablette) : deux rangées (4 + 2) au lieu des six groupes sur une seule ligne.

## [1.2.16] - 2026-06-22

### Modifié

- Filtres bibliothèque : Démographie (👥) et Genres (🏷️) avec icônes et libellés responsive.
- Mobile / tablette : les six groupes de filtres sur un seul accordéon horizontal.

## [1.2.15] - 2026-06-22

### Modifié

- Filtres bibliothèque : en-têtes Profil / Favoris / Statut / Lecture avec icônes.
- Mobile : onglets filtres en icône + chevron ; tablette et PC : icône, libellé et chevron.
- Tablette : accordéon horizontal pour les quatre groupes principaux (comme le mobile).

## [1.2.14] - 2026-06-22

### Corrigé

- Bibliothèque (téléphone) : libellé « Ajouter » visible à côté du + (règle CSS fiche série ne masquait plus tout l'app).

## [1.2.13] - 2026-06-22

### Modifié

- Modale série (mobile) : plus de repli automatique des sections au scroll (lecture complète des champs).
- Bibliothèque (mobile) : bouton « Ajouter » avec libellé visible, pas icône seule.

## [1.2.12] - 2026-06-22

### Modifié

- Modale série (édition) : accordéon comme en création (une section ouverte à la fois) ; « Informations communes » ouverte par défaut.
- Bibliothèque : bouton « Ajouter » aligné sur les boutons d'action du bandeau (style ghost).

## [1.2.11] - 2026-06-22

### Modifié

- Modale création série : bouton « Importer .json » dans la barre d'outils (toujours visible), sans zone de texte ni Appliquer.
- Création série : accordéon (une section ouverte à la fois) ; « Informations communes » ouverte par défaut.
- Userscript Nautiljon 1.15.2 : export JSON par téléchargement direct (plus de copie presse-papiers).

## [1.2.10] - 2026-06-22

### Modifié

- Modale série (mobile / tablette) : sections du haut repliées par défaut, repli auto au scroll si masquées.
- En-têtes de sections épinglés dans la modale ; sections repliées plus compactes.
- Scroll tactile : marges de scroll sur pages et modales pour éviter le contenu sous les barres fixes.

### Ajouté

- Hook `useAutoCollapseWhenObscured` pour les sections réductibles.

## [1.2.9] - 2026-06-22

### Modifié

- Modales série et tome (téléphone) : layout une colonne, couvertures réduites.
- Section Suivi et édition (tablette) : blocs tomes puis chapitres empilés ; champs en deux colonnes à l'intérieur.

### Ajouté

- Détection téléphone tactile (`touch-phone-layout`) distincte de la tablette.

## [1.2.8] - 2026-06-21

### Corrigé

- Détection tablette tactile : plus petit côté d'écran (Galaxy Tab vs S24), plus la largeur viewport.
- Layout tablette (finances, tomes, suivi) : classes explicites et priorité CSS sur le mode desktop une ligne.

## [1.2.7] - 2026-06-21

### Modifié

- Layout tablette tactile : détection via `touch-tablet-layout` (Galaxy Tab, viewport ≥ 768 px).
- Tableau de bord et fiche série : cartes financières sur deux lignes (totaux puis comptes).
- Modale tome et section Tomes : achat physique et Mihon côte à côte, label au-dessus.
- Section Suivi et édition : suivi tomes et chapitres en deux colonnes.

## [1.2.6] - 2026-06-21

### Modifié

- Filtres bibliothèque tablette : tri et épingle sur la ligne de recherche (comme PC).
- Modale d'aide filtres : présentation par appareil et précisions tri / statut / Ma lecture.
- Tableau de bord tablette : récap financier sur deux lignes (valeur catalogue + total dépensé, puis comptes).

## [1.2.5] - 2026-06-21

### Modifié

- Filtres bibliothèque mobile : accordéons dynamiques (Compte / Favoris / Statut / Ma lecture, puis Démographie / Genres).
- Filtres bibliothèque tablette : accordéon uniquement pour Démographie et Genres & thèmes.

## [1.2.4] - 2026-06-21

### Modifié

- Filtres bibliothèque mobile / tablette : labels au-dessus des pastilles (pleine largeur).

## [1.2.3] - 2026-06-21

Release consolidée (desktop Windows + APK Android).

### Ajouté

- Modale d'aide contextuelle sur le formulaire série (hors-série, éditions, achat / Mihon).
- Pagination bibliothèque adaptative selon la plateforme et la largeur (24 / 25 / 30 séries).

### Modifié

- Filtres bibliothèque : grille 4 colonnes sur PC (fenêtre réduite et plein écran).
- Mobile / tablette Tauri : barre recherche seule ; tri et filtres dans le tiroir.
- Détection tactile via la plateforme (`isMobileRuntime`), plus via la largeur viewport.
- Compteur de pagination sous la barre de recherche sur PC.
- Démographie : pastilles sur plusieurs lignes.
- Modale série : couverture responsive ; bouton aide dans l'en-tête.
- Pastilles Mihon : nom seul quand le label est déjà affiché.
- Modale tome : suppression via la ligne tome ; bouton « Dupliquer en Collector » compact.

### Corrigé

- Pastilles « Ma lecture » : style outline et alignement sur PC réduit.

## [1.2.2] - 2026-06-21

### Modifié

- Filtres bibliothèque : grille 4 colonnes identique sur PC (fenêtre réduite et plein écran).
- Mobile / tablette Tauri : barre recherche seule ; tri et filtres dans le tiroir.
- Détection tactile via la plateforme (`isMobileRuntime`), plus via la largeur viewport.
- Compteur de pagination sous la barre de recherche sur PC.
- Démographie : pastilles sur plusieurs lignes (plus de défilement horizontal).

### Corrigé

- Pastilles « Ma lecture » : style outline et alignement (plus d'étirement vertical sur PC réduit).

## [1.2.1] - 2026-06-21

### Ajouté

- Modale d'aide contextuelle sur le formulaire série (hors-série, éditions, achat / Mihon).
- Pagination bibliothèque adaptative selon la taille d'écran (24 / 25 / 30 séries).

### Modifié

- Filtres bibliothèque desktop : grille labellisée (Compte, Favoris, Statut, etc.).
- Modale série : couverture responsive tablette / mobile ; bouton aide dans l'en-tête.
- Pastilles Mihon : nom seul quand le label « Mihon » est déjà affiché.
- Modale tome : suppression via la ligne tome ; bouton « Dupliquer en Collector » compact.

## [1.2.0] - 2026-06-21

### Modifié

- Fiche détail : synopsis sous l'image (desktop, tablette, mobile), métadonnées labellisées (Éditeur, Parution, Possédés).
- Contraste visuel labels / valeurs sur la fiche série et le synopsis.
- Modale tome : vignettes réduites sur mobile et tablette ; collector uniquement via « Dupliquer en Collector » dans la modale.
- Userscript Nautiljon 1.15.1 : export JSON tablette (GM_download), styles alignés mobile.

### Ajouté

- Suppression d'un tome depuis la modale d'édition (justification + restauration journal).
- Segments stats `buildWorkStatsSegments` pour l'affichage structuré des compteurs.

## [1.1.54] - 2026-06-21

### Modifié

- Fiche détail tablette (641–1023 px) : synopsis sous la grille couverture + infos, couverture sans étirement.

## [1.1.53] - 2026-06-21

### Corrigé

- Progression « Ma lecture » : seuls les tomes possédés (achat physique ou Mihon) comptent dans le total et le statut Terminée.
- Fiche détail : bouton « Marquer lu » réservé aux tomes possédés.

### Ajouté

- Utilitaire `volumeOwnership` pour le filtrage des tomes suivis en lecture.

## [1.1.52] - 2026-06-21

### Corrigé

- Bibliothèque : saisie recherche réactive (brouillon local + filtre différé 300 ms) — plus de lag à chaque touche sur mobile.

### Modifié

- Android : bouton Quitter ferme l'Activity proprement (`destroy`) au lieu de `exit(0)`.
- Mises à jour : vérif au retour au premier plan et toutes les heures ; version ignorée mémorisée en localStorage.

### Ajouté

- Hook `useDebouncedSearchCommit` pour la recherche bibliothèque.

## [1.1.51] - 2026-06-21

### Modifié

- Navigation : actions en style ghost (icônes 18 px, sans cadre), barre grise sous les onglets supprimée.
- Fiche détail : boutons d'en-tête et section tomes alignés sur le même style discret.
- Filtres mobile (bibliothèque et journal) : défilement de la page bloqué tant que le tiroir est ouvert.

### Ajouté

- Composant CSS partagé `ghost-action-btn` et hook `useAppMainScrollLock`.

## [1.1.50] - 2026-06-18

### Corrigé

- Import direct Nautiljon : vérification doublon avant création (plus de série ajoutée puis modale « déjà existante »).
- Double traitement du même envoi HTTP (événement + file pending) supprimé.
- Modale fusion masquée si la fiche est déjà identique à l'import.

## [1.1.49] - 2026-06-18

### Ajouté

- Import Nautiljon : fusion proposée si la série existe déjà en bibliothèque.
- Modale d'aperçu avant / après (métadonnées et tomes) avant mise à jour.
- Import direct : ouverture de la modale de fusion au lieu d'échouer silencieusement.

### Modifié

- Import JSON et envoi + contrôle app : plus de blocage sur doublon de titre.

## [1.1.48] - 2026-06-18

### Ajouté

- Userscript Nautiljon v1.15.0 : toggle « Partagé » global et par tome, cartes tomes sur mobile.
- Import JSON : champ `sharedPurchase` par tome dans le payload Tampermonkey.

### Modifié

- Tableau de bord : clic carte propriétaire → bibliothèque (présent + Mihon exclu).
- Filtre Mihon « sans Mihon » cumulable avec un filtre propriétaire actif.
- Pastilles propriétaires du userscript alignées sur l'app (cadre coloré / actif blanc).

## [1.1.47] - 2026-06-18

### Ajouté

- Co-achat partagé par tome : toggle « Partagé » (coût divisé vs chacun paie le prix plein).
- Migrations SQL `20260618150000_volume_owner_copy_count.sql` et `20260618160000_volume_shared_purchase.sql`.
- Filtres bibliothèque : niveau 2 propriétaire (nom rouge) et Mihon exclu (nom barré).

### Modifié

- Finances : logique simplifiée sans sélecteur d'exemplaires (second exemplaire = autre édition).
- Pastilles colorées unifiées dans toute l'app (inactif cadre, actif fond + blanc).
- Aide bibliothèque : couleur Mihon corrigée (cyan), libellés filtres clarifiés.
- Statut VF : ordre Terminée puis Abandonnée, aligné sur « Ma lecture ».

## [1.1.46] - 2026-06-18

### Modifié

- Modale série : section « Suivi et édition » en deux blocs (tomes / chapitres) avec toggles.
- Éditeur VF et format dédiés au suivi chapitres (`publisher_vf_chapter`, `chapter_price_format`).
- Barre achat/Mihon déplacée dans la zone scrollable de la liste tomes.
- Scrollbars modale et liste tomes alignées sur le thème app (`app-scroll-themed`).

### Ajouté

- Migration SQL `20260618140000_work_chapter_publisher_format.sql`.
- Import Tampermonkey : champs `chapterPublisherVf` et `chapterPriceFormat` en mode hybride.

## [1.1.45] - 2026-06-18

### Ajouté

- Suivi hybride tomes + chapitres sur une seule fiche (compteurs VF/VO séparés).
- Migration SQL : `chapters_vf_count`, `has_volume_tracking`, `has_chapter_tracking`.
- Barre « Ma lecture » hybride : badge commun, compteurs et actions par bloc.
- Modale série : cases tomes / chapitres activables indépendamment.
- Userscript : payload hybride unique quand tomes et chapitres sont cochés.

### Modifié

- Chapitres considérés numériques / Mihon uniquement (sans coût d'achat par chapitre).
- Import JSON et services bibliothèque adaptés au profil hybride.

### Supprimé

- Série jumelle chapitres (`chapterSisterWork`) remplacée par le suivi hybride.

## [1.1.38] - 2026-06-17

### Corrigé

- Bibliothèque mobile : compteur de résultats visible sous la barre de recherche.
- Retour bibliothèque : restauration de la page et du scroll après ouverture d'une fiche.

## [1.1.37] - 2026-06-17

### Modifié

- Bibliothèque mobile : seule la barre de recherche reste visible par défaut.
- Bibliothèque mobile : tri, propriétaire, favoris et filtres avancés dans le tiroir repliable.

## [1.1.36] - 2026-06-17

### Modifié

- Bibliothèque mobile : Ma lecture et Statut dans la barre réduite (toujours visible).
- Bibliothèque mobile : tiroir repliable limité à démographie et genres.

## [1.1.35] - 2026-06-17

### Corrigé

- Bibliothèque mobile : filtres Propriétaire et Favoris empilés verticalement (comme desktop).
- Bibliothèque mobile : Ma lecture et Statut empilés dans le tiroir de filtres.

## [1.1.34] - 2026-06-17

### Ajouté

- Tomes Simple et Collector : unicité par édition, duplication depuis fiche détail, modale et formulaire série.
- Favoris fiche détail : bouton « Favoris ★ » dans le header (compte lié uniquement).
- Bibliothèque mobile : filtres favoris toujours visibles (tous les comptes).
- Userscript Nautiljon v1.14.8 : layout mobile empilé, panneau réductible, Mihon + achat cumulables, conflits par édition.
- Migration : unicité `(work_id, volume_number, edition_type)`.

### Corrigé

- Favoris : seul le propriétaire lié au compte peut basculer son favori (UI + service).
- Suppression série : justification minimum 4 caractères (au lieu de 10).

### Modifié

- Pagination bibliothèque : contrôles `<< < Page X/Y >> >`.
- Ligne tome formulaire : édition et actions sur la 2e ligne.
- Filtres bibliothèque mobile : favoris à côté des propriétaires.

## [1.1.33] - 2026-06-16

### Ajouté

- Bibliothèque : favoris par propriétaire (étoile, filtre, barre fiche détail).
- Journal : liaison propriétaire ↔ compte Supabase (section repliée).
- Journal : lignes compactes, auteurs avec pastilles, filtre auteur Nautiljon.
- Cache local IndexedDB + affichage immédiat (bibliothèque, tableau de bord).
- Overlay de chargement centré sur toutes les pages.
- Pagination bibliothèque (25 séries) avec restauration page et scroll.
- Migrations : `has_purchase` (Mihon + achat physique), favoris, retrait `purchase_date`.

### Corrigé

- Filtres propriétaire bibliothèque (requêtes PostgREST par lots).
- Valeur catalogue : tomes sans propriétaire exclus ; règles Mihon / co-achat alignées.
- Mihon + achat physique sur un même tome (coût non Mihon).
- Filtre auteur journal : masque Nautiljon sauf si sélectionné.

### Modifié

- Filtres bibliothèque version réduite (breakpoint 1024 px).
- Tableau de bord : snapshot financier unique, retrait graphique récap achats.
- Userscript Nautiljon v1.14.7 (retrait date d'achat).
- Cache images Android (blob URL mémoire).

## [1.1.32] - 2026-06-16

### Modifié

- Bump de version : synchronisation de tous les fichiers de configuration après release v1.1.31.

## [1.1.31] - 2026-06-16

### Ajouté

- Userscript Nautiljon v1.13.0 : interface mobile refaite (bottom sheet, touch targets ≥ 44 px, CSS responsive).
- Userscript : boutons « Envoi + contrôle app » et « Envoi direct » masqués sur Firefox Android (nécessitent le serveur local 127.0.0.1 indisponible sur mobile).
- Userscript : bouton « Télécharger JSON » sur mobile — copie presse-papiers + téléchargement de fichier simultanés.
- Import JSON dans l'app : bouton « Fichier .json » désormais disponible en vue mobile compacte pour charger un fichier téléchargé depuis le script.

## [1.1.30] - 2026-06-15

### Corrigé

- Mobile : chargement des propriétaires de tomes par lots Supabase pour éviter les erreurs 400 Bad Request (URL PostgREST trop longue) — bibliothèque et récap financier.

### Ajouté

- Userscript Nautiljon v1.12.1 : refactor (META_KEYS, traitement par lots), date d'achat par tome, correction métadonnées éditeur/compteurs selon l'édition sélectionnée.
- Formulaire œuvre : section dédiée Tomes/Chapitres VF ; titre de modale contextuel.
- Import Nautiljon : champ `purchaseDate` dans le payload.

### Modifié

- Formulaire œuvre : informations communes séparées des métadonnées tome/chapitre.

## [1.1.29] - 2026-06-15

### Modifié

- Vue liste mobile : couverture masquée pour libérer de l'espace.
- Vue liste mobile : mise en page 2 lignes — titre + prix entre parenthèses et badge propriétaire sur la ligne 1, dates et boutons d'action sur la ligne 2.

## [1.1.28] - 2026-06-11

### Ajouté

- Progression de lecture privée : tomes lus, chapitres (séries sans grille), série abandonnée.
- Migrations Supabase : `user_volume_reads`, `user_work_chapter_progress`, `user_work_reading_state`.
- Fiche détail : barre « Ma lecture », toggle abandonnée, vue grille/liste des tomes, édition rapide par tome.
- Bibliothèque : filtre « Ma lecture » (À lire, En cours, Terminée, Abandonnée), persistance des filtres en session.
- Bouton script Tampermonkey dans la barre de navigation globale (desktop et mobile).

### Modifié

- Navigation principale en barre d’onglets (indicateur sous l’onglet actif).
- Filtres bibliothèque : styles distincts propriétaires / Ma lecture / Statut VF ; compteur déplacé avant la recherche.
- Tableau de bord : retrait des derniers ajouts ; sous-titre du récap d’achat sous le titre.
- Cartes tomes fiche détail : mode liste compact, teinte abandonnée sur les tomes non lus.

## [1.1.27] - 2026-06-11

### Ajouté

- Graphique dépenses : filtre par année, tooltip au survol, modale détail au clic.
- Saisie de dates flexible (`4-6-26`) avec bouton calendrier natif.
- Import Nautiljon direct (sans modale de contrôle) — desktop et userscript v1.8.4.
- Zone globale d'appartenance (Achat / Mihon — tous les tomes) dans la section Tomes.
- Édition rapide d'un tome depuis la fiche détail (icône crayon + modale dédiée).
- Pastilles propriétaire contour (`Alex` / `Mihon : Alex`) via `OwnerOwnershipPill`.
- Journal d'activité : action « Modification de tome ».

### Modifié

- Appartenance tome : plus de propagation automatique depuis le tome 1.
- Userscript v1.8.4 : panneau déplaçable, fiche série éditable, envoi direct ou contrôle app.
- Filtres bibliothèque et légende pastilles alignés sur le style contour discret.
- Formulaire tome : hauteur uniforme des champs (input, select, date).

## [1.1.26] - 2026-06-11

### Ajouté

- Numéros de tome décimaux (ex. 1.5 entre le tome 1 et 2) — app, planning et userscript v1.7.1.
- Migration Supabase `volume_number` en `NUMERIC(6, 2)`.

### Modifié

- Formulaire tome : saisie du N° avec pas de 0.1.
- Parsing Nautiljon : URLs `volume-vol.+1.5` et libellés « Vol. 1.5 ».

## [1.1.25] - 2026-06-11

### Ajouté

- Champ prix (€) par tome dans le formulaire œuvre et affichage sur la fiche détail.
- Userscript v1.7.0 : tableau tomes (date VF, prix modifiable), présélection des VF parus uniquement.

### Modifié

- Pastilles appartenance compactes (« Achat : … » / « Mihon : … ») sans doublon de nom.
- Top 3 tableau de bord : libellé unique « Valeur série (Mihon déduit) ».
- Import Nautiljon : correction appartenance (achat co-propriété et Mihon) côté app et script.
- Userscript : date de parution VF (plus la VO) sur les fiches tome.

## [1.1.24] - 2026-06-11

### Ajouté

- Suivi par chapitres pour les webtoons (`tracking_unit` : volume ou chapitre).
- Migration Supabase `works.tracking_unit`.
- Import appartenance depuis Nautiljon : achat (Céline, Sébastien, Alexandre, co-propriété) et Mihon.
- Userscript v1.6.4 : overlay chapitres/tomes VF, appartenance, file d’imports multiples desktop.
- Import JSON mobile : `ownerNames` et `mihonOwnerName`.
- Badge appartenance sur fiche détail (tomes sous titre, chapitres en section dédiée).
- Ligne unique « Série numérique » pour les chapitres (plus de grille 1…200).

### Modifié

- Formulaire œuvre et statistiques adaptés au mode chapitre.
- Serveur import desktop : file d’attente des payloads en attente.

## [1.1.23] - 2026-06-11

### Modifié

- Top 3 dépenses : classement sur dépenses réelles (Mihon exclu).
- Tableau de bord en page d'accueil par défaut (`#/` ; bibliothèque → `#/library`).
- Filtres bibliothèque mobile : bouton reset sur la ligne recherche.

## [1.1.22] - 2026-06-13

### Ajouté

- Tri bibliothèque par défaut enregistrable par compte (Supabase).
- Persistance position/taille fenêtre sur desktop.
- Filtre Mihon en trois états (afficher / masquer / tout).

### Modifié

- Filtres bibliothèque : barre desktop compacte, section repliable mobile.
- Journal : retrait du bouton « haut » mobile dans la barre de filtres.

## [1.1.21] - 2026-06-13

### Corrigé

- Cloche mobile : bottom sheet plus compacte, bouton fermer et tap sur le fond.

## [1.1.20] - 2026-06-13

### Modifié

- Sync planning Nautiljon réservée au desktop ; encart informatif sur mobile.
- Cloche mobile : panneau en plein écran (portal) pour éviter le débordement.

### Supprimé

- Code mort mobile (HTTP Rust, WebView de repli, fetch navigateur).

## [1.1.19] - 2026-06-13

### Corrigé

- Android : sync planning — HTTP avec UA réel puis repli WebView si 403 ; plus de sync auto au lancement mobile.

## [1.1.18] - 2026-06-13

### Corrigé

- Build Android CI : annotation de type explicite dans `nautiljon_fetch.rs`.

## [1.1.17] - 2026-06-13

### Corrigé

- Android : sync planning Nautiljon via HTTP Rust (le fetch JS échouait avec « Failed to fetch » / CORS).

## [1.1.16] - 2026-06-11

### Modifié

- Import Tampermonkey **v1.5.9** : toutes les éditions volumes (VF/VO/sans drapeau), VF présélectionnée si présente.

## [1.1.15] - 2026-06-11

### Ajouté

- Import Tampermonkey **v1.5.8** : prix catalogue par tome (fiche Nautiljon), pour fanbooks, spéciaux et collectors.

### Corrigé

- Android : la sync planning n'ouvre plus Nautiljon en plein écran (fetch JS au lieu de WebView Rust).

## [1.1.14] - 2026-06-11

### Corrigé

- Build Android : `skip_taskbar` réservé au desktop (API absente sur mobile).

## [1.1.13] - 2026-06-11

### Corrigé

- Build Android CI : WebView planning (`focused` retiré, callback `eval_with_callback` typé).

## [1.1.12] - 2026-06-11

### Ajouté

- Sync planning Nautiljon via **WebView** dans l'app (auto 24 h + bouton cloche).
- Import Tampermonkey **v1.5.7** : sélection tome par tome, conflits Simple/Collector/Spécial, fetch parallèle + rattrapage 429, chrono et récap.
- Tomes **hors-série** (`volume_label`, numéro nullable) et champ libellé dans l'app.

### Modifié

- Cloche notifications planning : badge « Maj » et journal après migration RLS.

### Supprimé

- Workflow GitHub Actions `planning-sync` (Nautiljon bloque les IP datacenter).

### Notes release

- Migrations Supabase à appliquer : `20260613110000`, `20260613120000`, `20260613130000`.

## [1.1.11] - 2026-06-12

### Corrigé

- Zone safe area Android : suppression du double padding (bande noire inutile au-dessus de la barre système).

## [1.1.10] - 2026-06-12

### Ajouté

- Modale de confirmation avant **Déconnexion** et **Quitter** (mobile + desktop).

### Modifié

- Marge basse Android renforcée (`6rem` minimum + `scroll-padding` sur la zone de défilement).

## [1.1.9] - 2026-06-12

### Modifié

- Terminologie « Série(s) » complétée (messages d'erreur desktop + script Tampermonkey v1.4.2).

## [1.1.8] - 2026-06-12

### Ajouté

- Tri bibliothèque **A → Z** et **Z → A**.
- Bouton **Retour en haut** dans la barre de navigation mobile (toutes les pages).
- Tooltip au tap sur les pastilles propriétaire (Mihon / Achat).

### Modifié

- Marge basse mobile renforcée (barre système Android).
- « Œuvre(s) » → **« Série(s) »** dans l'interface.
- Bibliothèque mobile : boutons **Script** et **Ajouter** sur une ligne.
- Fiche détail : ordre **Retour | Nautiljon | Modifier | Supprimer** ; légende supprimée.
- Graphique récap achat mobile : labels mois sur deux lignes, colonnes plus espacées.

## [1.1.7] - 2026-06-12

### Ajouté

- Contrôle anti-doublon par titre de série (import JSON, création et modification).

### Modifié

- Fiche détail mobile : flèche retour seule, alignée avec les boutons d'action sur une ligne.
- Modale création : sections renommées (Import Json / Informations générales / Tomes).
- Import JSON mobile : bouton Coller retiré, Appliquer uniquement (collage manuel dans le champ).

## [1.1.6] - 2026-06-12

### Modifié

- Modale série (mobile) : sections Import JSON, Série et Tomes réorganisées ; en-tête tomes sticky + scroll interne.
- Import JSON mobile : Coller / Appliquer sans fichier `.json` ; collage manuel dans le champ supporté.
- Renommage « Œuvre » → « Série » dans la modale.
- Fiche détail mobile : barre d'actions sticky, bouton retour en haut ; suppression du bouton « Ajouter un tome » en bas.

## [1.1.5] - 2026-06-12

### Corrigé

- Navigation toujours visible au scroll sur Android (scroll interne, plus de `position: fixed` fragile).
- Ancre sticky invisible sous la nav sur toutes les pages ; filtres/recherche bibliothèque et journal alignés.

## [1.1.4] - 2026-06-12

### Modifié

- Barre de navigation **fixée en haut** sur toutes les pages (mobile et desktop).
- Hauteur du header mesurée dynamiquement (bannière MAJ, safe area).
- Tableau de bord : titre de page sticky sous la navigation.
- Filtres bibliothèque et journal recalés sous le header fixe.

## [1.1.3] - 2026-06-12

### Ajouté

- Bouton **Coller** dans l'import JSON (lecture presse-papiers).
- Script Tampermonkey v1.4.1 : export mobile copie uniquement le JSON (sans fichier).

### Modifié

- Installation du script sur mobile via URL GitHub (plus rapide que l'enregistrement local).
- Fiche détail mobile : barre d'actions en icônes seules (comme la navigation).
- Boutons « Ajouter un tome » harmonisés (haut et bas, alignés à droite).
- Carrousel derniers ajouts : couverture du tome (repli sur la série si absente).

### Notes release

- Mobile : Nautiljon → « Exporter JSON » → Mangathèque → « Coller ».
- Réinstaller le script via « Installer le script » pour la v1.4.1.

## [1.1.2] - 2026-06-12

### Ajouté

- Import JSON Nautiljon dans la modale « Ajouter une œuvre » (coller ou fichier `.json`).
- Script Tampermonkey v1.4.0 : export JSON sur mobile (Firefox), secours desktop.
- Bouton téléchargement du script visible aussi sur Android.

### Notes release

- Mobile : Nautiljon → « Exporter JSON » → Mangathèque → « Importer depuis JSON ».
- Re-télécharger le script depuis l'app pour obtenir la v1.4.0.

## [1.1.1] - 2026-06-12

### Ajouté

- Reset mot de passe (lien e-mail, page dédiée, cooldown anti-spam Supabase).
- Import Nautiljon global depuis toute page desktop (`DesktopImportBridge`).
- Filtre statut de lecture (En cours, En attente, Abandonnée, Terminée) dans la bibliothèque.
- Statut « En attente » (`on_hold`) et import depuis Nautiljon (script v1.3.0).
- Lien « Ouvrir sur Nautiljon » sur la fiche détail si URL source renseignée.
- Footer sticky « Ajouter un tome » (modale œuvre et fiche détail).
- Journal : filtres repliables sur mobile, auteur de restauration si différent du suppresseur.

### Modifié

- Propagation automatique des propriétaires du tome 1 vers les autres tomes (manuel + Mihon).
- Zone de test « Réinitialiser » visible uniquement en mode développement.
- Lightbox : bouton fermer décalé sous la barre de statut mobile.

### Corrigé

- Téléchargement du script Tampermonkey (permissions fs Tauri + script embarqué au build).
- Import Mihon ignoré sur la fiche détail (écouteur déplacé au layout global).

### Notes release

- Migrations Supabase : `20260612160000` (restaurateur journal), `20260612170000` (`on_hold`).
- Re-télécharger le script Tampermonkey depuis l'app (v1.3.0) pour le statut VF Nautiljon.

## [1.1.0] - 2026-06-12

### Ajouté

- Tableau de bord : récap d'achat mensuel, carrousel derniers ajouts, top dépenses.
- Bibliothèque : pagination (50 séries), filtres fixes, retour en haut, repli mobile.
- Journal : filtres (type, auteur, recherche), pagination, restauration suppressions, profils foyer.
- Fiche œuvre : statut de lecture, layout refondu, cartes financières série.
- Zone de test : réinitialisation totale des données (double confirmation).
- Migrations : `reading_status`, journal auteur/restauration, accents propriétaires, `profiles`.

### Modifié

- Libellés propriétaires harmonisés (Céline, Sébastien, Alex).
- Suppression page Personnalisation ; sync silencieuse sans scintillement.
- Bouton Quitter mobile corrigé.

### Notes release

- Appliquer les migrations Supabase `20260612120000` à `20260612150000` avant test multi-appareils.

## [1.0.3] - 2026-06-11

### Corrigé

- Sync Supabase Realtime : un seul canal partagé (`supabaseSyncHub`) pour éviter le crash après connexion.

## [1.0.2] - 2026-06-11

### Corrigé

- Ecran noir apres connexion (session + chemins assets Tauri `base: './'`).
- Warning CI `uploadUpdaterJson` remplace par `includeUpdaterJson`.

## [1.0.1] - 2026-06-11

### Corrigé

- Build CI/release : injection des variables Supabase (`VITE_SUPABASE_*`) pour desktop et Android.

## [1.0.0] - 2026-06-11

### Ajouté

- Application desktop Windows (installateur NSIS / MSI) et APK Android.
- Bibliothèque, tableau de bord, fiche œuvre, journal d'activité, personnalisation.
- Import Nautiljon via Tampermonkey (desktop).
- Auth Supabase, sync temps réel multi-appareils.
- Filtres bibliothèque, proxy images couvertures (desktop + mobile).
- Script local `npm run build:release` et workflow GitHub Release sur tag `v*`.
- Mises à jour automatiques desktop (Tauri updater + `latest.json`).

### Notes release

- Tag Git `v1.0.0` déclenche le workflow `.github/workflows/release.yml`.
- Secrets GitHub requis pour une release complète :
  - `TAURI_SIGNING_PRIVATE_KEY` et `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` (updater desktop)
  - `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (APK signé)
