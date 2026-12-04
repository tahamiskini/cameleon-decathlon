import * as z from 'zod';

import { Product } from '@/types/api';

// Product meta schema: describes the product payload as data. Every field gets
// a Zod validator (with safe defaults, so a partial JSON still renders) and a
// "role" that explains to rule authors what it means for the page.

const str = z.string().trim();
const optionalText = str
  .optional()
  .transform((s) => (s === '' ? undefined : s));

const sku = z
  .object({
    skuId: str,
    size: str.default(''),
    sizeValueLabel: str.default(''),
    price: z.coerce.number().nonnegative(),
    currency: str.default('EUR'),
    itemQuantity: z.coerce.number().int().positive().optional(),
    availability: z.boolean().default(false),
    availableInStores: z.array(str).optional(),
    weight: z.object({ unitText: str, value: z.number() }).optional(),
  })
  .passthrough();

const model = z
  .object({
    modelId: str,
    webLabel: str,
    colors: z
      .array(z.object({ colorId: str, colorLabel: str, colorHexa: str }))
      .min(1),
    composition: optionalText,
    medias: z
      .object({
        images: z.object({
          product: z.array(z.object({ url: str.url() }).passthrough()),
        }),
      })
      .passthrough(),
    skus: z.array(sku).min(1),
    url: optionalText,
    sparePartsUrl: optionalText,
    leadTimes: z
      .array(
        z.object({
          channels: z.array(str),
          values: z.array(z.object({ id: str })),
        }),
      )
      .optional(),
  })
  .passthrough();

export const productSchema = z
  .object({
    supermodelId: str,
    webLabel: str,
    brandLabel: str.default('DECATHLON'),
    natureLabel: str.default(''),
    catchline: str.default(''),
    designedFor: str.default(''),
    guarantee: optionalText,
    notice: optionalText,
    usageRestriction: optionalText,
    storageAdv: optionalText,
    maintenanceAdv: optionalText,
    labTests: optionalText,
    climateImpactKgCO2e: z.object({ total: str }).passthrough().optional(),
    careSymbols: z
      .array(
        z.object({ careSymbolId: str, careSymbolLabel: str }).passthrough(),
      )
      .default([]),
    functionalities: z
      .array(z.object({ functionalityTitle: str, functionalityValue: str }))
      .default([]),
    productBenefits: z
      .array(
        z
          .object({
            productBenefitId: str,
            productBenefitLabel: str,
            productBenefitValue: str,
          })
          .passthrough(),
      )
      .default([]),
    reviews: z
      .object({ notation: z.number().min(0).max(5), count: z.number() })
      .default({ notation: 0, count: 0 }),
    sports: z
      .array(z.object({ sportId: z.number(), sportLabel: str }))
      .default([]),
    structurationValues: z
      .array(
        z
          .object({
            structurationTypeLabel: str,
            structurationValueLabel: str,
          })
          .passthrough(),
      )
      .default([]),
    models: z.array(model).min(1),
  })
  .passthrough();

export type ParsedProduct =
  { ok: true; product: Product } | { ok: false; issues: string[] };

export const parseProduct = (raw: unknown): ParsedProduct => {
  const result = productSchema.safeParse(raw);
  if (result.success) {
    return { ok: true, product: result.data as unknown as Product };
  }
  return {
    ok: false,
    issues: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
  };
};

// What each field means for the page: shown in the Studio so rule authors
// know which facts they can use.
export const FIELD_ROLES: Record<string, string> = {
  'product.usageRestriction': 'Limite de sécurité → avertissement protégé.',
  'product.notice': 'Notice PDF → produit technique.',
  'product.labTests': 'Tests labo et terrain → rassure les experts.',
  'product.climateImpactKgCO2e.total': 'CO₂ sur le cycle de vie → bloc éco.',
  'product.maintenanceAdv': 'Conseils d’entretien → bloc entretien.',
  'product.storageAdv': 'Conseils de stockage.',
  'product.guarantee': 'Garantie (1re ligne = années).',
  'profile.archetype': 'grab-and-go | expedition (calculé)',
  'profile.complexity': '0 → 1 (calculé)',
  'profile.co2Kg': 'kg CO₂e (calculé)',
  'profile.packSize': 'Articles par lot (calculé)',
  'profile.sizeGuide.kind': 'height | shoe | plain (calculé)',
  'context.level': 'Niveau du visiteur : auto | débutant | confirmé | expert',
  'context.terrain':
    'Terrain choisi dans « Sur le terrain » (?terrain=), ex. chemin-boueux',
  'ecosystem.accessories': 'Accessoires conseillés (fiche ou suggestion)',
  'ecosystem.terrains': 'Scénarios de terrain du produit',
  'ecosystem.secondLife.variant': 'full | compact : section Seconde vie',
  'ecosystem.demoReviews': 'Avis de démonstration (synthétiques, étiquetés)',
};
