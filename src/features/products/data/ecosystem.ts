import * as z from 'zod';

// What the product lives with: accessories, terrains, second life, demo
// reviews. Keyed by product id and validated like the product JSON.
//
// Provenance is part of the data: `source: 'fiche'` means the fact comes from
// the Decathlon JSON; anything else is labelled on screen ("Suggestion",
// "Service Decathlon", "Avis de démonstration").

export const ECO_LEVELS = ['débutant', 'confirmé', 'expert'] as const;
export type EcoLevel = (typeof ECO_LEVELS)[number];

export const ACCESSORY_ICONS = [
  'pedal',
  'bottle',
  'bag',
  'wrench',
  'ball',
  'grip',
  'shoe',
] as const;

const text = z.string().trim().min(1);

export const accessorySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: text,
  reason: text,
  // Same idea, without jargon, for a beginner.
  plain: text,
  icon: z.enum(ACCESSORY_ICONS),
  levels: z.array(z.enum(ECO_LEVELS)).min(1),
  source: z.enum(['fiche', 'suggestion']),
});

export const terrainSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  label: text,
  // Matched (case and accent insensitive) against component titles and
  // benefit labels to highlight what matters on this terrain.
  keywords: z.array(text).min(1),
  // One line, built only from facts in the product JSON.
  verdict: text,
});

export const reviewSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  author: text,
  level: z.enum(ECO_LEVELS),
  use: text,
  rating: z.number().int().min(1).max(5),
  text: text.max(280),
  // Terrain id the review talks about, if any.
  terrain: z.string().optional(),
});

export const ecosystemSchema = z.object({
  accessories: z.array(accessorySchema).default([]),
  terrains: z.array(terrainSchema).default([]),
  secondLife: z
    .object({
      variant: z.enum(['full', 'compact']),
      // Decathlon's buy-back / resale service: real, but not in the JSON.
      resale: z.object({ service: text, text }).optional(),
    })
    .optional(),
  // Synthetic: the JSON only has the average and the count.
  demoReviews: z.array(reviewSchema).max(12).default([]),
});

export type Accessory = z.infer<typeof accessorySchema>;
export type Terrain = z.infer<typeof terrainSchema>;
export type DemoReview = z.infer<typeof reviewSchema>;
export type Ecosystem = z.infer<typeof ecosystemSchema>;

const BIKE: z.input<typeof ecosystemSchema> = {
  accessories: [
    {
      id: 'clipless-pedals',
      name: 'Pédales automatiques',
      reason:
        'La fiche les conseille pour exploiter pleinement le vélo : il est livré avec des pédales plates.',
      plain:
        'Des pédales où la chaussure s’accroche : plus d’efficacité, à apprivoiser à l’arrêt d’abord.',
      icon: 'pedal',
      levels: ['confirmé', 'expert'],
      source: 'fiche',
    },
    {
      id: 'bottle-cage',
      name: 'Porte-bidon',
      reason:
        'La fourche a trois inserts latéraux pour fixer des porte-bidons additionnels.',
      plain: 'Pour boire sans s’arrêter : il se visse sur le vélo.',
      icon: 'bottle',
      levels: ['débutant', 'confirmé', 'expert'],
      source: 'suggestion',
    },
    {
      id: 'saddle-bag',
      name: 'Sacoche de selle',
      reason:
        'Garde chambre à air et outils sous la selle, sans gêner les sacoches de bikepacking.',
      plain: 'Une petite poche sous la selle pour ranger le nécessaire.',
      icon: 'bag',
      levels: ['confirmé', 'expert'],
      source: 'suggestion',
    },
    {
      id: 'repair-kit',
      name: 'Kit de réparation',
      reason:
        'Pneus 45 mm en chambre à air : chambre de rechange, démonte-pneus et mini-pompe.',
      plain:
        'De quoi réparer une crevaison sur le chemin et rentrer sans appeler à l’aide.',
      icon: 'wrench',
      levels: ['débutant', 'confirmé', 'expert'],
      source: 'suggestion',
    },
  ],
  terrains: [
    {
      id: 'route',
      label: 'Route',
      keywords: ['transmission', 'vitesses', 'pneus', 'rendement'],
      verdict:
        'Pneus 45 mm gonflés de 2,5 à 3,5 bar : du confort plutôt que de la vitesse pure, avec 12 vitesses en 11/44.',
    },
    {
      id: 'gravel-sec',
      label: 'Gravel sec',
      keywords: ['cintre', 'roues', 'pneus', 'position', 'légèreté'],
      verdict:
        'Son terrain : géométrie gravel, cintre évasé de 16° et pneus Hutchinson Touareg de 45 mm.',
    },
    {
      id: 'chemin-boueux',
      label: 'Chemin boueux',
      keywords: ['freinage', 'roues', 'entretien'],
      verdict:
        'Pneus jusqu’à 50 mm et freins à disque hydrauliques ; nettoyez après chaque sortie boueuse, sans jet haute pression.',
    },
    {
      id: 'bikepacking',
      label: 'Bikepacking',
      keywords: ['fourche', 'protection du cadre', 'chargement'],
      verdict:
        'Fourche à inserts pour sacoches, porte-bagage compatible ; 110 kg maximum, cycliste et chargement compris.',
    },
  ],
  secondLife: {
    variant: 'full',
    resale: {
      service: 'Decathlon Occasion',
      text: 'Revendez-le en magasin quand vous changez de vélo : il repart pour un autre cycliste.',
    },
  },
  demoReviews: [
    {
      id: 'b1',
      author: 'Camille R.',
      level: 'débutant',
      use: 'Trajets domicile-travail',
      rating: 5,
      text: 'Premier vélo gravel. La taille conseillée était la bonne, la position est confortable et les freins rassurent dans les descentes.',
      terrain: 'route',
    },
    {
      id: 'b2',
      author: 'Julien M.',
      level: 'expert',
      use: 'Sorties gravel de 80 km',
      rating: 4,
      text: 'Transmission Apex 1x12 précise, la cassette 11/44 passe partout. J’ai monté des pédales automatiques dès le premier jour.',
      terrain: 'gravel-sec',
    },
    {
      id: 'b3',
      author: 'Sofia L.',
      level: 'confirmé',
      use: 'Bikepacking le week-end',
      rating: 5,
      text: 'Les inserts de fourche sont bien pratiques pour les sacoches. Chargé, il reste stable sur les chemins.',
      terrain: 'bikepacking',
    },
    {
      id: 'b4',
      author: 'Marc D.',
      level: 'confirmé',
      use: 'Chemins forestiers',
      rating: 4,
      text: 'Dans la boue, les pneus de 45 accrochent bien et il reste de la place. Je le nettoie après chaque sortie.',
      terrain: 'chemin-boueux',
    },
    {
      id: 'b5',
      author: 'Inès B.',
      level: 'débutant',
      use: 'Balades en famille',
      rating: 5,
      text: 'Facile à prendre en main, l’éclairage et la sonnette sont fournis. Il a fallu un peu de temps pour régler la selle.',
      terrain: 'route',
    },
    {
      id: 'b6',
      author: 'Thomas G.',
      level: 'expert',
      use: 'Entraînement et longues distances',
      rating: 4,
      text: 'Bon rapport poids/prix à 10,9 kg en M. Les roues alu sont tubeless ready, je suis passé en tubeless rapidement.',
      terrain: 'gravel-sec',
    },
    {
      id: 'b7',
      author: 'Léa P.',
      level: 'confirmé',
      use: 'Vélotaf toute l’année',
      rating: 5,
      text: 'Compatible garde-boue et porte-bagage : parfait pour aller au travail sous la pluie.',
      terrain: 'route',
    },
    {
      id: 'b8',
      author: 'Yanis K.',
      level: 'débutant',
      use: 'Premières sorties sur chemins',
      rating: 4,
      text: 'Rassurant sur les chemins de terre. Le kit de réparation est indispensable, pensez-y avant de partir.',
      terrain: 'chemin-boueux',
    },
    {
      id: 'b9',
      author: 'Nadia F.',
      level: 'expert',
      use: 'Bikepacking itinérant',
      rating: 5,
      text: 'Trois jours de bikepacking avec 15 kg de sacoches, sans souci. La géométrie reste confortable après 6 heures.',
      terrain: 'bikepacking',
    },
  ],
};

const SOCKS: z.input<typeof ecosystemSchema> = {
  accessories: [
    {
      id: 'tennis-balls',
      name: 'Balles de tennis',
      reason:
        'Un tube neuf pour les entraînements, à renouveler quand elles perdent leur rebond.',
      plain: 'Des balles neuves rebondissent mieux.',
      icon: 'ball',
      levels: ['confirmé', 'expert'],
      source: 'suggestion',
    },
    {
      id: 'overgrip',
      name: 'Surgrip',
      reason:
        'Une bande fine sur le manche : meilleure tenue de raquette quand les mains transpirent.',
      plain: 'Une bande sur le manche pour que la raquette ne glisse pas.',
      icon: 'grip',
      levels: ['confirmé', 'expert'],
      source: 'suggestion',
    },
    {
      id: 'tennis-shoes',
      name: 'Chaussures de tennis',
      reason:
        'Adaptées à votre surface : semelle chevrons pour la terre battue, polyvalente pour le dur.',
      plain: 'Des chaussures faites pour le court.',
      icon: 'shoe',
      levels: ['confirmé', 'expert'],
      source: 'suggestion',
    },
  ],
  terrains: [
    {
      id: 'court-dur',
      label: 'Court dur',
      keywords: ['frottement'],
      verdict: 'Talon et pointe renforcés : là où le court dur use le plus.',
    },
    {
      id: 'terre-battue',
      label: 'Terre battue',
      keywords: ['maintien'],
      verdict:
        'Chaussette formée pour épouser le pied ; lavage jusqu’à 40 °C, sèche-linge possible à basse température.',
    },
    {
      id: 'entrainement-long',
      label: 'Entraînement long',
      keywords: ['bouclette', 'irritations'],
      verdict:
        'Bouclette sous le talon, les orteils et la plante : plus d’épaisseur et de confort sur la durée.',
    },
  ],
  secondLife: { variant: 'compact' },
  demoReviews: [
    {
      id: 's1',
      author: 'Hugo T.',
      level: 'confirmé',
      use: 'Tennis 3 fois par semaine',
      rating: 5,
      text: 'Le talon renforcé tient longtemps sur le dur. Je prends toujours le lot de 9.',
      terrain: 'court-dur',
    },
    {
      id: 's2',
      author: 'Emma V.',
      level: 'débutant',
      use: 'Padel entre amis',
      rating: 5,
      text: 'Confortables et pas chères, elles ne glissent pas dans la chaussure.',
    },
    {
      id: 's3',
      author: 'Lucas N.',
      level: 'expert',
      use: 'Compétition sur terre battue',
      rating: 4,
      text: 'Bon maintien, mais la terre battue les colore vite. Elles passent à 40 °C sans perdre leur forme.',
      terrain: 'terre-battue',
    },
    {
      id: 's4',
      author: 'Chloé A.',
      level: 'confirmé',
      use: 'Entraînements de 2 heures',
      rating: 5,
      text: 'La bouclette sous la plante évite les ampoules, même sur les longues séances.',
      terrain: 'entrainement-long',
    },
    {
      id: 's5',
      author: 'Karim S.',
      level: 'débutant',
      use: 'Badminton le dimanche',
      rating: 4,
      text: 'Simples et efficaces, le lot de 3 suffit pour la semaine.',
    },
    {
      id: 's6',
      author: 'Manon E.',
      level: 'expert',
      use: 'Squash en club',
      rating: 5,
      text: 'Pas d’irritation après une heure de jeu intense, et elles restent en place.',
      terrain: 'entrainement-long',
    },
    {
      id: 's7',
      author: 'Paul R.',
      level: 'confirmé',
      use: 'Tennis en salle',
      rating: 4,
      text: 'Résistantes au frottement, toujours en bon état après plusieurs mois.',
      terrain: 'court-dur',
    },
    {
      id: 's8',
      author: 'Zoé H.',
      level: 'débutant',
      use: 'Cours de tennis',
      rating: 5,
      text: 'Mon fils les use moins vite que les précédentes. Lavage facile.',
    },
  ],
};

export const ECOSYSTEMS: Record<string, Ecosystem> = {
  '342976': ecosystemSchema.parse(BIKE),
  '300219': ecosystemSchema.parse(SOCKS),
};

export const getEcosystem = (productId: string): Ecosystem | undefined =>
  ECOSYSTEMS[productId];

// Case and accent insensitive, for keyword matches in French copy.
export const fold = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[-’']/g, ' ').toLowerCase();

export const matchesTerrain = (textValue: string, terrain?: Terrain) =>
  !!terrain && terrain.keywords.some((k) => fold(textValue).includes(fold(k)));

// Bike accessory for a beginner: 2 items, plain words. Expert: everything.
export const accessoriesFor = (
  accessories: Accessory[],
  level: EcoLevel | 'auto',
) =>
  level === 'expert'
    ? accessories
    : accessories.filter((a) =>
        a.levels.includes(level === 'auto' ? 'confirmé' : level),
      );
