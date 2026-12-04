import { Leaf, Star } from 'lucide-react';

import { Color, Product } from '@/types/api';
import { cn } from '@/utils/cn';

// Small building blocks shared by the card's blocks.

export const formatPrice = (price: number, currency: string) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(price);

export const formatNumber = (n: number, digits = 1) =>
  n.toLocaleString('fr-FR', { maximumFractionDigits: digits });

export const Rating = ({ reviews }: { reviews: Product['reviews'] }) => {
  const filled = Math.round(reviews.notation);
  return (
    <p className="flex items-center gap-2 text-sm">
      <span className="flex" aria-hidden>
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={cn(
              'size-4',
              i < filled
                ? 'fill-stamp text-stamp'
                : 'fill-transparent text-border',
            )}
            strokeWidth={1.5}
          />
        ))}
      </span>
      <span className="tabular">
        <span className="font-bold">
          {formatNumber(reviews.notation)}&nbsp;/&nbsp;5
        </span>{' '}
        <span className="text-muted-foreground">
          · {reviews.count.toLocaleString('fr-FR')}&nbsp;avis
        </span>
      </span>
    </p>
  );
};

type ColorPickerProps = {
  colors: Color[];
  value: string;
  onChange: (hex: string) => void;
};

export const ColorPicker = ({ colors, value, onChange }: ColorPickerProps) => {
  const current = colors.find((c) => c.colorHexa === value) ?? colors[0];
  return (
    <fieldset className="space-y-2">
      <legend className="field-label">
        Coloris{' '}
        <span className="ml-1 font-sans text-sm normal-case tracking-normal text-foreground">
          {current?.colorLabel}
        </span>
      </legend>
      {colors.length > 1 && (
        <div className="flex gap-2">
          {colors.map((c) => (
            <button
              key={c.colorId}
              type="button"
              aria-label={c.colorLabel}
              aria-pressed={c.colorHexa === value}
              onClick={() => onChange(c.colorHexa)}
              className={cn(
                'grid size-10 place-items-center rounded-full border border-input transition-[box-shadow] duration-150 hover:border-foreground/40',
                c.colorHexa === value &&
                  'shadow-[0_0_0_2px_white,0_0_0_4px_hsl(var(--primary))]',
              )}
            >
              <span
                className="size-7 rounded-full shadow-[inset_0_0_0_1px_rgb(16_24_40/0.12)]"
                style={{ backgroundColor: c.colorHexa }}
              />
            </button>
          ))}
        </div>
      )}
    </fieldset>
  );
};

// Average petrol car ≈ 0.2 kg CO2e per km: an order of magnitude, not a
// precise figure.
const CAR_KG_PER_KM = 0.2;

export const EcoImpact = ({ co2Kg }: { co2Kg: number }) => (
  <div className="flex items-start gap-3 rounded-md border border-[hsl(150_35%_80%)] bg-[hsl(150_45%_96%)] p-3 text-[hsl(150_45%_20%)]">
    <Leaf className="mt-0.5 size-5 shrink-0" aria-hidden strokeWidth={1.75} />
    <p className="text-sm">
      <span className="tabular font-bold">
        {formatNumber(co2Kg)}&nbsp;kg CO₂e
      </span>{' '}
      sur toute sa vie, soit environ{' '}
      <span className="tabular">
        {Math.round(co2Kg / CAR_KG_PER_KM)}&nbsp;km
      </span>{' '}
      en voiture.
    </p>
  </div>
);

const SOURCES = {
  fiche: {
    label: 'Fiche Decathlon',
    className: 'border-primary/40 text-primary',
  },
  suggestion: {
    label: 'Suggestion',
    className: 'border-dashed border-input text-muted-foreground',
  },
  service: {
    label: 'Service Decathlon',
    className: 'border-input text-foreground/80',
  },
  demo: {
    label: 'Avis de démonstration',
    className:
      'border-[hsl(38_80%_45%)] bg-[hsl(46_100%_95%)] text-[hsl(30_60%_22%)]',
  },
} as const;

// Provenance on screen: what comes from the Decathlon JSON vs what we add.
export const SourceTag = ({
  source,
  className,
}: {
  source: keyof typeof SOURCES;
  className?: string;
}) => (
  <span
    className={cn(
      'inline-block whitespace-nowrap rounded-sm border px-1.5 py-0.5 font-display text-[0.6875rem] font-bold uppercase leading-none tracking-[0.08em]',
      SOURCES[source].className,
      className,
    )}
  >
    {SOURCES[source].label}
  </span>
);
