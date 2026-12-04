import { useId, useState } from 'react';

import { cn } from '@/utils/cn';

import { SizeGuide, recommendSize } from '../lib/personality';

type SizeAdvisorProps = {
  guide: SizeGuide;
  value?: string;
  onChange: (size: string) => void;
  titled?: boolean;
};

const COPY = {
  height: {
    label: 'Votre taille',
    unit: 'cm',
    min: 145,
    max: 205,
    initial: 175,
    hint: 'Entre deux tailles\u00a0? Prenez la plus petite : plus confortable et maniable sur les chemins.',
  },
} as const;

export const SizeAdvisor = ({
  guide,
  value,
  onChange,
  titled = false,
}: SizeAdvisorProps) => {
  const id = useId();
  // Shoe sizes read as pointure ranges already: no slider needed.
  const copy = guide.kind === 'height' ? COPY.height : undefined;
  const [measure, setMeasure] = useState<number>(copy?.initial ?? 0);

  const sizes =
    guide.kind === 'plain' ? guide.sizes : guide.ranges.map((r) => r.size);
  const advice = recommendSize(guide, measure);

  const update = (n: number) => {
    setMeasure(n);
    const match = recommendSize(guide, n);
    if (match) onChange(match.size);
  };

  return (
    <fieldset className="space-y-3">
      <legend className={titled ? 'sr-only' : 'field-label mb-3'}>
        {guide.kind === 'shoe' ? 'Pointure' : 'Taille'}
      </legend>

      {copy && (
        <div className="grid gap-x-4 gap-y-2 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="space-y-2">
            <label
              htmlFor={id}
              className="flex items-baseline justify-between text-sm"
            >
              <span>{copy.label}</span>
              <output
                htmlFor={id}
                className="tabular font-display text-xl font-bold"
              >
                {measure}
                {copy.unit && <>&nbsp;{copy.unit}</>}
              </output>
            </label>
            <input
              id={id}
              type="range"
              min={copy.min}
              max={copy.max}
              value={measure}
              onChange={(e) => update(Number(e.target.value))}
              className="h-6 w-full cursor-pointer"
            />
          </div>
          <p
            className="flex items-baseline gap-2 rounded-md border border-primary/30 bg-accent px-3 py-2 text-accent-foreground"
            aria-live="polite"
          >
            <span className="field-label text-accent-foreground">Conseil</span>
            <span className="font-display text-2xl font-bold leading-none">
              {advice ? advice.size : '—'}
            </span>
          </p>
          <p className="text-sm text-muted-foreground sm:col-span-2">
            {advice
              ? copy.hint
              : 'Pas de taille idéale dans cette gamme : demandez conseil en magasin.'}
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => (
          <button
            key={size}
            type="button"
            aria-pressed={value === size}
            onClick={() => onChange(size)}
            className={cn(
              'h-11 min-w-14 rounded-md border px-3 font-display text-base font-bold transition-[background-color,border-color,color] duration-150',
              value === size
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-input bg-card hover:border-foreground/50',
              advice?.size === size &&
                value !== size &&
                'border-2 border-dashed border-primary',
            )}
          >
            {size}
            {advice?.size === size && (
              <span className="sr-only"> (conseillée)</span>
            )}
          </button>
        ))}
      </div>
    </fieldset>
  );
};
