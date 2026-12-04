import { RuleInput } from './rules';

// The default rule set. One set for every product: the facts decide what each
// page gets. Editable live in the Studio.
export const DEFAULT_RULES: RuleInput[] = [
  {
    id: 'base-everyday',
    description: 'Produit du quotidien : un écran, on choisit et on y va.',
    priority: 10,
    when: { fact: 'profile.archetype', op: 'eq', value: 'grab-and-go' },
    then: [
      { op: 'template', value: 'split' },
      { op: 'tone', value: 'playful' },
      {
        op: 'add',
        block: {
          key: 'gallery',
          type: 'gallery',
          region: 'media',
          order: 0,
          settings: { count: 1 },
        },
      },
      {
        op: 'add',
        block: {
          key: 'title',
          type: 'title',
          region: 'aside',
          order: 10,
          essential: true,
        },
      },
      {
        op: 'add',
        block: {
          key: 'catchline',
          type: 'catchline',
          region: 'aside',
          order: 20,
        },
      },
      {
        op: 'add',
        block: {
          key: 'benefits',
          type: 'benefits',
          region: 'media',
          order: 20,
          essential: true,
          settings: { variant: 'chips' },
        },
      },
      {
        op: 'add',
        block: {
          key: 'color',
          type: 'color-picker',
          region: 'media',
          order: 30,
        },
      },
      {
        op: 'add',
        block: {
          key: 'size',
          type: 'size-advisor',
          region: 'aside',
          order: 50,
          essential: true,
        },
      },
      {
        op: 'add',
        block: {
          key: 'buy',
          type: 'buy-button',
          region: 'signoff',
          order: 90,
          protected: true,
        },
      },
      {
        op: 'add',
        block: {
          key: 'readouts',
          type: 'readouts',
          region: 'main',
          order: 10,
        },
      },
      {
        op: 'add',
        block: { key: 'care', type: 'care', region: 'main', order: 30 },
      },
    ],
  },
  {
    id: 'base-expedition',
    description:
      'Produit technique : un dossier guidé, on explore avant de décider.',
    priority: 10,
    when: { fact: 'profile.archetype', op: 'eq', value: 'expedition' },
    then: [
      { op: 'template', value: 'dossier' },
      { op: 'tone', value: 'expert' },
      {
        op: 'add',
        block: {
          key: 'gallery',
          type: 'gallery',
          region: 'media',
          order: 0,
          settings: { count: 4 },
        },
      },
      {
        op: 'add',
        block: {
          key: 'title',
          type: 'title',
          region: 'aside',
          order: 10,
          essential: true,
          settings: { showLevel: true },
        },
      },
      {
        op: 'add',
        block: {
          key: 'catchline',
          type: 'catchline',
          region: 'aside',
          order: 20,
        },
      },
      {
        op: 'add',
        block: {
          key: 'price',
          type: 'price',
          region: 'signoff',
          order: 30,
          essential: true,
          protected: true,
        },
      },
      {
        op: 'add',
        block: {
          key: 'readouts',
          type: 'readouts',
          region: 'aside',
          order: 40,
          essential: true,
        },
      },
      {
        op: 'add',
        block: {
          key: 'color',
          type: 'color-picker',
          region: 'aside',
          order: 50,
        },
      },
      {
        op: 'add',
        block: {
          key: 'buy',
          type: 'buy-button',
          region: 'signoff',
          order: 60,
          protected: true,
          settings: { needsSizeTarget: 'size-heading' },
        },
      },
      {
        op: 'add',
        block: {
          key: 'benefits',
          type: 'benefits',
          region: 'main',
          order: 10,
          essential: true,
          settings: { variant: 'grid' },
        },
      },
      {
        op: 'add',
        block: { key: 'nav', type: 'sections-nav', region: 'main', order: 20 },
      },
      {
        op: 'add',
        block: {
          key: 'components-heading',
          section: 'components',
          type: 'heading',
          region: 'main',
          order: 30,
          navLabel: 'Composants',
          settings: { text: 'Composants' },
        },
      },
      {
        op: 'add',
        block: {
          key: 'components',
          section: 'components',
          type: 'components',
          region: 'main',
          order: 31,
        },
      },
      {
        op: 'add',
        block: {
          key: 'size-heading',
          section: 'size',
          type: 'heading',
          region: 'main',
          order: 40,
          essential: true,
          navLabel: 'Ma taille',
          settings: { text: 'Ma taille' },
        },
      },
      {
        op: 'add',
        block: {
          key: 'size',
          section: 'size',
          type: 'size-advisor',
          region: 'main',
          order: 41,
          essential: true,
        },
      },
      {
        op: 'add',
        block: {
          key: 'workshop-heading',
          section: 'workshop',
          type: 'heading',
          region: 'main',
          order: 70,
          navLabel: 'Entretien & atelier',
          settings: { text: 'Entretien & atelier' },
        },
      },
      {
        op: 'add',
        block: {
          key: 'maintenance',
          section: 'workshop',
          type: 'maintenance',
          region: 'main',
          order: 71,
        },
      },
    ],
  },
  {
    id: 'pack-picker',
    description: 'Vendu par lot : on choisit le nombre de lots.',
    priority: 20,
    when: { fact: 'profile.packSize', op: 'gt', value: 1 },
    then: [
      {
        op: 'add',
        block: {
          key: 'pack',
          type: 'pack-picker',
          region: 'signoff',
          order: 60,
          essential: true,
          settings: { options: [1, 2, 3] },
        },
      },
    ],
  },
  {
    id: 'eco-impact',
    description: 'Impact CO₂ connu : on le traduit en km de voiture.',
    priority: 20,
    when: { fact: 'profile.co2Kg', op: 'exists' },
    then: [
      {
        op: 'add',
        block: { key: 'eco', type: 'eco', region: 'main', order: 20 },
      },
    ],
  },
  {
    id: 'safety-section',
    description: 'Limite d’usage ou notice : section « Avant de partir ».',
    priority: 30,
    when: {
      any: [
        { fact: 'product.usageRestriction', op: 'exists' },
        { fact: 'product.notice', op: 'exists' },
      ],
    },
    then: [
      {
        op: 'add',
        block: {
          key: 'safety-heading',
          section: 'safety',
          protected: true,
          type: 'heading',
          region: 'main',
          order: 60,
          navLabel: 'Avant de partir',
          settings: { text: 'Avant de partir' },
        },
      },
    ],
  },
  {
    id: 'safety-warning',
    description: 'Limite d’usage : avertissement protégé, toujours visible.',
    priority: 31,
    when: { fact: 'product.usageRestriction', op: 'exists' },
    then: [
      {
        op: 'add',
        block: {
          key: 'warning',
          section: 'safety',
          type: 'warning',
          region: 'main',
          order: 61,
          essential: true,
          protected: true,
        },
      },
    ],
  },
  {
    id: 'lab-tests',
    description: 'Produit technique testé : on montre les tests.',
    priority: 32,
    when: {
      all: [
        { fact: 'product.labTests', op: 'exists' },
        { fact: 'profile.archetype', op: 'eq', value: 'expedition' },
      ],
    },
    then: [
      {
        op: 'add',
        block: {
          key: 'lab-tests',
          section: 'safety',
          type: 'lab-tests',
          region: 'main',
          order: 62,
        },
      },
    ],
  },
  {
    id: 'manual',
    description: 'Notice disponible : lien vers le PDF.',
    priority: 33,
    when: { fact: 'product.notice', op: 'exists' },
    then: [
      {
        op: 'add',
        block: {
          key: 'manual',
          section: 'safety',
          type: 'manual',
          region: 'main',
          order: 63,
        },
      },
    ],
  },
  {
    id: 'terrain-dossier',
    description:
      'Scénarios de terrain : section « Sur le terrain », qui surligne les composants utiles.',
    priority: 35,
    when: {
      all: [
        { fact: 'ecosystem.terrains', op: 'exists' },
        { fact: 'profile.archetype', op: 'eq', value: 'expedition' },
      ],
    },
    then: [
      {
        op: 'add',
        block: {
          key: 'terrain-heading',
          section: 'terrain',
          type: 'heading',
          region: 'main',
          order: 25,
          navLabel: 'Sur le terrain',
          settings: { text: 'Sur le terrain' },
        },
      },
      {
        op: 'add',
        block: {
          key: 'terrain',
          section: 'terrain',
          type: 'terrain',
          region: 'main',
          order: 26,
        },
      },
    ],
  },
  {
    id: 'terrain-express',
    description:
      'Scénarios de terrain sur la fiche express : un sélecteur compact.',
    priority: 35,
    when: {
      all: [
        { fact: 'ecosystem.terrains', op: 'exists' },
        { fact: 'profile.archetype', op: 'eq', value: 'grab-and-go' },
      ],
    },
    then: [
      {
        op: 'add',
        block: {
          key: 'terrain',
          type: 'terrain',
          region: 'main',
          order: 5,
          settings: { wide: true, title: 'Sur le terrain' },
        },
      },
    ],
  },
  {
    id: 'accessories-dossier',
    description:
      'Produit technique : « Pour aller plus loin », accessoires conseillés.',
    priority: 36,
    when: {
      all: [
        { fact: 'ecosystem.accessories', op: 'exists' },
        { fact: 'profile.archetype', op: 'eq', value: 'expedition' },
      ],
    },
    then: [
      {
        op: 'add',
        block: {
          key: 'accessories-heading',
          section: 'accessories',
          type: 'heading',
          region: 'main',
          order: 50,
          navLabel: 'Pour aller plus loin',
          settings: { text: 'Pour aller plus loin' },
        },
      },
      {
        op: 'add',
        block: {
          key: 'accessories',
          section: 'accessories',
          type: 'accessories',
          region: 'main',
          order: 51,
        },
      },
    ],
  },
  {
    id: 'accessories-express',
    description:
      'Produit du quotidien : accessoires seulement pour un visiteur confirmé ou expert.',
    priority: 36,
    when: {
      all: [
        { fact: 'ecosystem.accessories', op: 'exists' },
        { fact: 'profile.archetype', op: 'eq', value: 'grab-and-go' },
        { fact: 'context.level', op: 'in', value: ['confirmé', 'expert'] },
      ],
    },
    then: [
      {
        op: 'add',
        block: {
          key: 'accessories',
          type: 'accessories',
          region: 'main',
          order: 64,
          settings: { wide: true, title: 'Pour aller plus loin' },
        },
      },
    ],
  },
  {
    id: 'second-life',
    description:
      'Seconde vie : réparable, garanti, revendable. Protégée, l’IA ne peut pas la retirer.',
    priority: 37,
    when: { fact: 'ecosystem.secondLife.variant', op: 'eq', value: 'full' },
    then: [
      {
        op: 'add',
        block: {
          key: 'second-life-heading',
          section: 'second-life',
          type: 'heading',
          region: 'main',
          order: 80,
          protected: true,
          navLabel: 'Seconde vie',
          settings: { text: 'Seconde vie' },
        },
      },
      {
        op: 'add',
        block: {
          key: 'second-life',
          section: 'second-life',
          type: 'second-life',
          region: 'main',
          order: 81,
          protected: true,
        },
      },
    ],
  },
  {
    id: 'second-life-compact',
    description:
      'Produit du quotidien : « Faire durer » (entretien, garantie) remplace l’entretien.',
    priority: 37,
    when: { fact: 'ecosystem.secondLife.variant', op: 'eq', value: 'compact' },
    then: [
      { op: 'remove', key: 'care' },
      {
        op: 'add',
        block: {
          key: 'second-life',
          type: 'second-life',
          region: 'main',
          order: 30,
          protected: true,
        },
      },
    ],
  },
  {
    id: 'reviews-dossier',
    description:
      'Avis : note réelle Decathlon + avis de démonstration classés pour le visiteur.',
    priority: 38,
    when: {
      all: [
        { fact: 'ecosystem.demoReviews', op: 'exists' },
        { fact: 'profile.archetype', op: 'eq', value: 'expedition' },
      ],
    },
    then: [
      {
        op: 'add',
        block: {
          key: 'reviews-heading',
          section: 'reviews',
          type: 'heading',
          region: 'main',
          order: 90,
          navLabel: 'Avis',
          settings: { text: 'Avis' },
        },
      },
      {
        op: 'add',
        block: {
          key: 'reviews',
          section: 'reviews',
          type: 'reviews',
          region: 'main',
          order: 91,
        },
      },
    ],
  },
  {
    id: 'reviews-express',
    description:
      'Avis sur la fiche express : les 3 plus utiles pour le visiteur.',
    priority: 38,
    when: {
      all: [
        { fact: 'ecosystem.demoReviews', op: 'exists' },
        { fact: 'profile.archetype', op: 'eq', value: 'grab-and-go' },
      ],
    },
    then: [
      {
        op: 'add',
        block: {
          key: 'reviews',
          type: 'reviews',
          region: 'main',
          order: 70,
          settings: { wide: true, title: 'Avis' },
        },
      },
    ],
  },
  {
    id: 'visitor-beginner',
    description: 'Visiteur débutant : ton simple, moins de technique.',
    priority: 50,
    when: { fact: 'context.level', op: 'eq', value: 'débutant' },
    then: [
      { op: 'tone', value: 'friendly' },
      {
        op: 'update',
        key: 'benefits',
        patch: { settings: { variant: 'chips' } },
      },
      { op: 'update', key: 'components', patch: { settings: { limit: 3 } } },
      { op: 'remove', key: 'lab-tests' },
      // Protected: the engine refuses, the warning stays.
      { op: 'remove', key: 'warning' },
    ],
  },
  {
    id: 'visitor-expert',
    description:
      'Visiteur expert : fiche technique et tests, même pour un basique.',
    priority: 50,
    when: { fact: 'context.level', op: 'eq', value: 'expert' },
    then: [
      { op: 'tone', value: 'expert' },
      {
        op: 'update',
        key: 'benefits',
        patch: { settings: { variant: 'grid' } },
      },
      {
        op: 'add',
        block: {
          key: 'lab-tests',
          section: 'safety',
          type: 'lab-tests',
          region: 'main',
          order: 62,
        },
      },
      // Every accessory, in technical words.
      {
        op: 'update',
        key: 'accessories',
        patch: { settings: { limit: 0, plain: false } },
      },
    ],
  },
  {
    id: 'accessories-beginner',
    description: 'Visiteur débutant : 2 accessoires, expliqués sans jargon.',
    priority: 51,
    when: {
      all: [
        { fact: 'context.level', op: 'eq', value: 'débutant' },
        { fact: 'profile.archetype', op: 'eq', value: 'expedition' },
      ],
    },
    then: [
      {
        op: 'update',
        key: 'accessories',
        patch: { settings: { limit: 2, plain: true } },
      },
    ],
  },
  {
    id: 'terrain-mud',
    description:
      'Terrain « chemin boueux » : l’entretien remonte juste après le terrain.',
    priority: 60,
    when: { fact: 'context.terrain', op: 'eq', value: 'chemin-boueux' },
    then: [
      { op: 'update', key: 'workshop-heading', patch: { order: 27 } },
      { op: 'update', key: 'maintenance', patch: { order: 28 } },
    ],
  },
  {
    id: 'terrain-bikepacking',
    description:
      'Terrain « bikepacking » : les accessoires et la limite de charge remontent.',
    priority: 60,
    when: { fact: 'context.terrain', op: 'eq', value: 'bikepacking' },
    then: [
      { op: 'update', key: 'accessories-heading', patch: { order: 27 } },
      { op: 'update', key: 'accessories', patch: { order: 28 } },
      { op: 'update', key: 'safety-heading', patch: { order: 28.1 } },
      { op: 'update', key: 'warning', patch: { order: 28.2 } },
      { op: 'update', key: 'lab-tests', patch: { order: 28.3 } },
      { op: 'update', key: 'manual', patch: { order: 28.4 } },
    ],
  },
];
