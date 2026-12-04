# Caméléon : la fiche produit qui change de forme

Nuit de l’Info 2026 · Défi Decathlon Digital « Description Produit Caméléon (Smart description) ».

**En une phrase :** une seule fiche produit qui se reconstruit selon l’article (une paire de chaussettes ≠ un vélo gravel) et selon le visiteur (débutant, confirmé, expert, avec un objectif libre), sans jamais pouvoir masquer ce qui touche à la sécurité ou au prix.

---

## 1. Ce que vous allez voir (démo en 2 minutes)

1. **Accueil** : deux fiches, les chaussettes RS 100 et le vélo Van Rysel GRVL AF.
2. **Chaussettes → « Fiche express »** (15 s) : un ticket court. Pointure, nombre de paires (3 / 6 / 9), bouton d’achat visible sans défiler, CO₂ traduit en km de voiture, « Faire durer » (entretien + garantie).
3. **Vélo → « Fiche atelier »** (20 s) : un dossier complet. Relevés (poids, charge max 110 kg, garantie, livraison, stock), conseiller de taille, composants, « Avant de partir » avec son **tampon de sécurité**, « Pour aller plus loin » (accessoires), **Seconde vie** (réparable, garanti, revendable), avis.
4. **Sur le terrain** (20 s) : cliquez *Chemin boueux*. Les composants utiles sont surlignés en jaune et remontent en tête, le verdict s’affiche (tiré de la fiche), et la section *Entretien & atelier* remonte juste après : c’est une règle du moteur (`terrain-mud`). Cliquez *Bikepacking* : accessoires et limite de 110 kg remontent. Le terrain est dans l’URL (`?terrain=bikepacking`) : Précédent / Suivant rejouent les scénarios.
5. **Profil visiteur** (20 s) : passez de *Standard* à *Débutant* puis *Expert*. Le débutant voit 2 accessoires expliqués sans jargon et 3 composants, l’expert tout, en termes techniques, avec les tests labo. Sur les chaussettes, les accessoires n’apparaissent que pour *Confirmé* / *Expert*. Le niveau est dans l’URL (`?niveau=expert`).
6. **« Adapter la fiche »** (25 s) : tapez un objectif (« partir 3 jours avec des sacoches »). L’IA (Gemini) écrit une annotation, réordonne les sections et classe les avis : « Les plus utiles pour vous ». Le terrain choisi fait partie de la demande. Si l’IA ne répond pas, le plan local fait la même chose et le dit.
7. **Options de lecture** : *Lecture zen* (seulement l’essentiel), taille du texte A− / A+, *Écouter* (synthèse vocale).
8. **Studio** (20 s, bouton en haut à droite) : les règles, celles qui se sont déclenchées, ce qui a été refusé, le schéma JSON, les faits (dont `context.terrain`). Désactivez `accessories-dossier` : la section disparaît.

> Essayez dans le Studio de supprimer l’avertissement 110 kg ou la Seconde vie : le moteur refuse, et la trace l’affiche. Lors de nos essais, Gemini a lui-même tenté de masquer la Seconde vie : refusé.

---

## 2. L’idée : la page est une donnée

Les deux fiches ne sont pas deux maquettes codées à la main. Le même moteur les produit à partir du JSON Decathlon :

```
JSON produit Decathlon
   │  1. validé par un schéma Zod (valeurs par défaut sûres, erreurs lisibles)
   ▼
Profil calculé (« personnalité » du produit)
   │  prix, nombre de fonctionnalités, limite d’usage, notice, niveau de pratique,
   │  garantie → score de complexité 0 à 1 → « grab-and-go » ou « expedition »
   ▼
Règles JSON  (quand <condition> alors <opérations>)
   │  + écosystème (accessoires, terrains, seconde vie, avis de démo)
   │  + niveau du visiteur  + terrain choisi  + règle proposée par l’IA
   ▼
Schéma de page  { modèle, ton, blocs[] }
   ▼
Rendu générique (registre de 25 blocs)
```

- **Ajouter un produit** = déposer son JSON dans `src/testing/mocks/data/` et l’ajouter dans `src/testing/mocks/handlers/products.ts`. Aucun autre code : le moteur choisit seul sa forme.
- **Blocs protégés** : prix, bouton d’achat, avertissement de sécurité, Seconde vie. Aucune règle, aucune édition du Studio, aucune proposition de l’IA ne peut les retirer.
- **Sections** : un titre et son contenu bougent toujours ensemble. L’IA ne peut pas laisser un titre orphelin.
- **Robustesse** : un type de bloc inconnu ou un bloc qui plante ne casse jamais la page. Une règle invalide saisie dans le Studio reste un brouillon et la page garde les dernières règles valides. Les règles s’exécutent une fois chacune, par priorité, donc pas de boucle possible.

---

## 3. Comment nous répondons aux niveaux du défi

| Niveau · attente du défi | Fonctionnalité Caméléon | Où le voir |
|---|---|---|
| **1 · La fiche s’adapte au produit** | Le moteur de personnalité classe chaque JSON et choisit un modèle : *Fiche express* (chaussettes) ou *Fiche atelier* (vélo). Mêmes règles pour les deux produits. | Accueil → chaque fiche ; Studio → `base-everyday` / `base-expedition` |
| **1 · Mise en avant de l’essentiel selon le produit** | Express : lots, pointure, achat sans défiler. Atelier : relevés, taille, composants, sécurité. | En-tête de chaque fiche |
| **2 · Créativité UX** | Conseiller de taille, sélecteur de lots, CO₂ en km de voiture, tampon de sécurité, **« Sur le terrain »** (verdict + surlignage + réorganisation), avis « Les plus utiles pour vous ». | Sections *Sur le terrain*, *Ma taille*, *Avis* |
| **2 · Écosystème produit** | **« Pour aller plus loin »** : accessoires numérotés, avec leur origine (« Fiche Decathlon » pour les pédales automatiques que la fiche recommande, « Suggestion » sinon). **Seconde vie** : pièces détachées (lien réel decathlon.fr), garantie (cadre à vie), revente (Decathlon Occasion, étiqueté « Service Decathlon »), réservation atelier. Chaussettes : « Faire durer ». | Sections *Pour aller plus loin*, *Seconde vie* |
| **2 · Adaptation au visiteur** | Niveau débutant / confirmé / expert dans l’URL : ton, nombre de composants, accessoires (2 mots simples pour un débutant, tous pour un expert), tests labo. | Bande *Profil visiteur* |
| **3 · Accessibilité** (bonus) | Clavier complet, lien d’évitement, focus visibles, HTML sémantique (`fieldset`/`legend`, `dl`, listes ordonnées), sélecteurs `aria-pressed`, `aria-live` sur les verdicts, contrastes AA, mouvement réduit respecté. | Partout |
| **3 · Modes adaptatifs** (bonus) | *Lecture zen*, taille du texte, lecture audio. Le zen garde les blocs essentiels et protégés. | En-tête de la fiche |
| **4 · IA contextuelle** (bonus) | Gemini renvoie un **plan JSON** contraint par schéma : ton, annotation, sections à masquer ou réordonner, specs, **ordre des avis** (`reviewOrder`). Il reçoit le niveau, l’objectif et le **terrain**. Le plan est validé (Zod) puis appliqué comme une règle, protections comprises. | « Adapter la fiche » ; Studio → `ai-personalize` |
| **4 · Robustesse** (bonus) | Plan local de secours, mêmes champs (avis classés par niveau, terrain, mots de l’objectif), étiqueté « plan local ». | Sans clé ou quota atteint |

---|---|
| **1. Interface à géométrie variable** | Le moteur de personnalité classe chaque produit et applique un modèle : *Fiche express* (chaussettes : lots, pointure, résistance) ou *Fiche atelier* (vélo : géométrie et taille, composants, disponibilité, atelier). |
| **2. Créativité UX & écosystème** | Conseiller de taille (taille en cm → taille de cadre, pointure → taille de chaussette), sélecteur de lots, CO₂ ramené en km de voiture, réservation d’atelier, conseils d’entretien et de stockage, garantie « cadre à vie », tampon de sécurité. |
| **3. Accessibilité** (bonus) | Navigation clavier complète, lien d’évitement, anneaux de focus visibles, HTML sémantique (titres hiérarchisés, `fieldset`/`legend`, `dl`), contrastes WCAG AA, annonces `aria-live`, mouvement réduit respecté. Modes adaptatifs : *Lecture zen*, taille du texte, lecture audio. |
| **4. IA contextuelle** (bonus) | L’IA ne discute pas : elle **réécrit la page**. Gemini renvoie un plan JSON contraint par schéma (ton, annotation, sections à mettre en avant ou masquer, mode d’affichage des specs). Le plan est validé (Zod) puis appliqué comme une règle comme les autres, protections comprises. |

---

## 4. Données de démonstration

La fiche Decathlon ne contient **aucun texte d’avis**, seulement la note moyenne et le nombre d’avis (4,8/5 · 6 927 pour les chaussettes, 4,5/5 · 137 pour le vélo). Ces chiffres réels sont affichés tels quels.

- **Avis** : les 9 avis du vélo et les 8 des chaussettes sont **synthétiques**, rédigés pour la démo à partir des faits de la fiche. Ils portent à l’écran l’étiquette **« Avis de démonstration »**, et l’IA a pour consigne de ne pas les citer comme des faits.
- **Accessoires** : seules les pédales automatiques viennent de la fiche (« nous conseillons l’usage de pédales automatiques »). Les autres sont étiquetés **« Suggestion »**.
- **Revente** : Decathlon Occasion est un service Decathlon réel mais absent du JSON, étiqueté **« Service Decathlon »**.
- **Verdicts de terrain** : une phrase par terrain, construite uniquement à partir de faits de la fiche (pneus 45 mm, passage jusqu’à 50 mm, inserts de fourche, 110 kg…).

Tout cela vit dans `src/features/products/data/ecosystem.ts`, validé par Zod comme le JSON produit.

---

## 5. L’IA en détail

- **Ce qui est envoyé** : seulement des données catalogue publiques (nom, accroche, bénéfices, composants, sports), le niveau, l’objectif saisi, le terrain choisi et les avis de démonstration à classer. Jamais le JSON brut.
- **Où est la clé** : uniquement côté serveur (fonction Vercel `api/personalize.ts`). Elle n’apparaît jamais dans le code du navigateur.
- **Modèles** : offre gratuite Gemini, essayés dans l’ordre `gemini-3.8-flash` puis `gemini-3.1-flash-lite`, 12 s maximum chacun, sans relance. Modifiable avec `GEMINI_MODEL`.
- **Si l’IA ne répond pas** (pas de clé, quota gratuit atteint, modèles surchargés, réponse invalide) : un plan local est appliqué à la place, étiqueté « résumé local (sans IA) ». La démo ne casse jamais.
- **Injection de consigne** : l’objectif du visiteur est traité comme une donnée. Et même une réponse détournée ne pourrait toucher qu’à cette fiche, dans les limites du schéma et des blocs protégés.
- Sur l’offre gratuite, Google peut utiliser les requêtes pour améliorer ses produits.

---

## 6. Direction visuelle : « Fiche atelier »

Chaque produit reçoit sa fiche d’atelier Decathlon, remplie pour cet article et ce visiteur : bandeau bleu Decathlon avec numéro de fiche, champs à étiquettes condensées, relevés chiffrés à position fixe, talon détachable (prix, quantité, achat) séparé par une perforation, tampons pour la sécurité et l’annotation. Typographies Barlow et Barlow Condensed, auto-hébergées. La couleur du produit teinte le fond de la photo ; les actions restent bleu Decathlon. Contexte produit : [`PRODUCT.md`](PRODUCT.md).

Thème national de la Nuit de l’Info 2026 : pas encore annoncé au moment de l’écriture. La fiche a été conçue pour l’accueillir sans refonte.

---

## 7. Lancer le projet

Prérequis : Node 20+ et Yarn 1.22.

```bash
cp .env.example .env
yarn install
yarn dev
```

Ouvrir http://localhost:3000.

**IA (facultatif)** : clé gratuite sur https://aistudio.google.com/apikey, à mettre dans `.env` (jamais préfixée `VITE_`) :

```
GEMINI_API_KEY=votre-clé
```

Sans clé, tout fonctionne avec le plan local.

**Déploiement Vercel** : importer le dépôt avec *Root Directory* = `chameleon`, puis ajouter `GEMINI_API_KEY` dans les variables d’environnement du projet. `vercel.json` gère le build, les routes et la fonction `api/`.

**Vérifications** : `yarn test` (53 tests), `yarn check-types`, `yarn lint`, `yarn test-e2e` (Playwright).

---

## 8. Où regarder dans le code

| Fichier | Rôle |
|---|---|
| `src/features/products/lib/personality.ts` | Profil du produit : complexité, guide des tailles, relevés |
| `src/features/products/engine/meta.ts` | Schéma Zod du JSON produit, rôle de chaque champ |
| `src/features/products/engine/page-schema.ts` | Schéma de page : blocs, régions, sections, `protected`, `essential` |
| `src/features/products/data/ecosystem.ts` | Accessoires, terrains, seconde vie, avis de démonstration (avec leur origine) |
| `src/features/products/engine/rules.ts` | Moteur de règles : conditions, opérations, trace |
| `src/features/products/engine/default-rules.ts` | Les règles par défaut (les deux fiches sont des jeux de règles) |
| `src/features/products/engine/ai-plan.ts` | Plan IA : schéma, prompt, conversion plan → règle, plan local |
| `server/personalize.ts` · `api/personalize.ts` | Appel Gemini côté serveur, fonction Vercel |
| `src/features/products/components/blocks/` | Registre des blocs et rendu de la fiche (`ecosystem-blocks.tsx` : accessoires, seconde vie, terrain, avis) |
| `src/features/products/components/studio-panel.tsx` | Le Studio |

Base technique : structure [bulletproof-react](https://github.com/alan2207/bulletproof-react/tree/master/apps/react-vite) (React 18, React Router 7, TanStack Query, Tailwind, Zod, MSW pour servir les données produit).
