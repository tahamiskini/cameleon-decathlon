import { createContext, useContext } from 'react';

import { Product } from '@/types/api';

import { Ecosystem, Terrain } from '../../data/ecosystem';
import { PageSchema } from '../../engine/page-schema';
import { VisitorLevel } from '../../engine/rules';
import { ProductProfile } from '../../lib/personality';

// Everything a block may need at render time. Blocks read it from context so
// the schema only carries layout and settings, never data.
export type PageRuntime = {
  product: Product;
  profile: ProductProfile;
  page: PageSchema;
  level: VisitorLevel;
  ecosystem?: Ecosystem;
  // Scenario picked in "Sur le terrain" (?terrain=), undefined = none.
  terrain?: Terrain;
  setTerrain: (id?: string) => void;
  color: string;
  setColor: (hex: string) => void;
  size?: string;
  setSize: (size: string) => void;
  lots: number;
  setLots: (lots: number) => void;
  addToCart: () => void;
  zen: boolean;
  // Studio open: show block outlines and unknown-block placeholders.
  inspect: boolean;
};

const PageRuntimeContext = createContext<PageRuntime | null>(null);

export const PageRuntimeProvider = PageRuntimeContext.Provider;

export const usePageRuntime = () => {
  const runtime = useContext(PageRuntimeContext);
  if (!runtime) throw new Error('Blocks must render inside a product page');
  return runtime;
};

export const currentModel = (product: Product, color: string) =>
  product.models.find((m) => m.colors[0]?.colorHexa === color) ??
  product.models[0];

const COPY = {
  playful: { buy: 'Je les prends', chooseSize: 'Choisissez une taille' },
  friendly: { buy: 'Ajouter au panier', chooseSize: 'Trouver ma taille' },
  expert: { buy: 'Ajouter au panier', chooseSize: 'Trouver ma taille' },
} as const;

export const useCopy = () => COPY[usePageRuntime().page.tone];
