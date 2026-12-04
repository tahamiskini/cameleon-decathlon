// Subset of the Decathlon product payload (see src/testing/mocks/data/*.json).
// Only the fields the app reads are typed; the raw JSON carries many more.

export type Color = {
  colorId: string;
  colorLabel: string;
  colorHexa: string;
};

export type Sku = {
  skuId: string;
  size: string;
  sizeValueLabel: string;
  price: number;
  currency: string;
  itemQuantity?: number;
  availability: boolean;
  availableInStores?: string[];
  weight?: { unitText: string; value: number };
};

export type Model = {
  modelId: string;
  webLabel: string;
  colors: Color[];
  composition?: string;
  medias: {
    images: {
      product: { url: string }[];
    };
  };
  skus: Sku[];
  // Relative to https://www.decathlon.fr/
  url?: string;
  sparePartsUrl?: string;
  leadTimes?: { channels: string[]; values: { id: string }[] }[];
};

export type Product = {
  supermodelId: string;
  webLabel: string;
  brandLabel: string;
  natureLabel: string;
  catchline: string;
  designedFor: string;
  guarantee?: string;
  notice?: string;
  usageRestriction?: string;
  storageAdv?: string;
  maintenanceAdv?: string;
  labTests?: string;
  climateImpactKgCO2e?: { total: string };
  careSymbols: { careSymbolId: string; careSymbolLabel: string }[];
  functionalities: { functionalityTitle: string; functionalityValue: string }[];
  productBenefits: {
    productBenefitId: string;
    productBenefitLabel: string;
    productBenefitValue: string;
  }[];
  reviews: { notation: number; count: number };
  sports: { sportId: number; sportLabel: string }[];
  structurationValues: {
    structurationTypeLabel: string;
    structurationValueLabel: string;
  }[];
  models: Model[];
};

export type ProductSummary = {
  id: string;
  label: string;
  brand: string;
  image?: string;
  price: number;
};

export type BaseEntity = {
  id: string;
  createdAt: number;
};
