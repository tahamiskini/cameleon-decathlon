import {
  Backpack,
  Bike,
  CircleDot,
  ExternalLink,
  Footprints,
  Hand,
  type LucideIcon,
  Milk,
  Recycle,
  RefreshCw,
  ShieldCheck,
  Star,
  Wrench,
} from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { useNotifications } from '@/components/ui/notifications';
import { cn } from '@/utils/cn';

import { Accessory, accessoriesFor } from '../../data/ecosystem';
import { rankReviews } from '../../engine/ai-plan';
import { Rating, SourceTag } from '../product-bits';

import { BlockProps, setting } from './block-props';
import { usePageRuntime } from './page-runtime';

// Blocks fed by the product's ecosystem (src/features/products/data):
// accessories, second life, terrain scenarios, demo reviews.

const DECATHLON = 'https://www.decathlon.fr/';

export const bookWorkshop = () =>
  useNotifications.getState().addNotification({
    type: 'info',
    title: 'Atelier',
    message: 'Prise de rendez-vous atelier : à brancher sur une vraie API.',
  });

// Title for blocks that stand alone (express card); on the dossier a
// section heading block names them instead.
const BlockTitle = ({ block, id }: BlockProps & { id: string }) => {
  const title = setting<string | undefined>(block, 'title', undefined);
  return title ? (
    <h2
      id={id}
      className="mb-3 font-display text-2xl font-bold uppercase leading-tight"
    >
      {title}
    </h2>
  ) : null;
};

const ACCESSORY_ICONS: Record<Accessory['icon'], LucideIcon> = {
  pedal: Bike,
  bottle: Milk,
  bag: Backpack,
  wrench: Wrench,
  ball: CircleDot,
  grip: Hand,
  shoe: Footprints,
};

// "Pour aller plus loin": numbered rows on ruled lines.
export const Accessories = ({ block }: BlockProps) => {
  const { ecosystem, level } = usePageRuntime();
  const id = React.useId();
  const limit = setting(block, 'limit', 0);
  const plain = setting(block, 'plain', false);
  const all = accessoriesFor(ecosystem?.accessories ?? [], level);
  const items = limit > 0 ? all.slice(0, limit) : all;
  if (items.length === 0) return null;

  return (
    <section aria-labelledby={setting(block, 'title', '') ? id : undefined}>
      <BlockTitle block={block} id={id} />
      <ol className="border-t">
        {items.map((a, i) => {
          const Icon = ACCESSORY_ICONS[a.icon];
          return (
            <li
              key={a.id}
              className="grid grid-cols-[2rem_2.25rem_minmax(0,1fr)] items-start gap-x-3 border-b py-3 sm:grid-cols-[2.5rem_2.25rem_minmax(0,1fr)_auto]"
            >
              <span className="tabular pt-1.5 font-display text-xl font-bold leading-none text-muted-foreground">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="grid size-9 place-items-center rounded-md bg-accent text-primary">
                <Icon className="size-5" aria-hidden strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <p className="font-display text-lg font-bold uppercase leading-tight">
                  {a.name}
                </p>
                <p className="mt-0.5 max-w-prose text-sm leading-relaxed text-foreground/85">
                  {plain ? a.plain : a.reason}
                </p>
                <SourceTag source={a.source} className="mt-2 sm:hidden" />
              </div>
              <SourceTag
                source={a.source}
                className="mt-1 hidden justify-self-end sm:inline-block"
              />
            </li>
          );
        })}
      </ol>
    </section>
  );
};

// "2\nGarantie à vie pour le cadre, 5 ans pour la fourche carbone, 2 ans…"
const guaranteeLines = (guarantee?: string) =>
  (guarantee ?? '')
    .split('\n')
    .slice(1)
    .join(' ')
    .split(/,\s*/)
    .map((s) => s.trim().replace(/\.$/, ''))
    .filter(Boolean)
    .map((s) => s[0].toUpperCase() + s.slice(1));

const LifeColumn = ({
  icon: Icon,
  label,
  source,
  children,
}: {
  icon: LucideIcon;
  label: string;
  source: React.ComponentProps<typeof SourceTag>['source'];
  children: React.ReactNode;
}) => (
  <div className="flex flex-col gap-2 py-4 md:px-5 md:first:pl-0 md:last:pr-0">
    <p className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 font-display text-xl font-bold uppercase">
        <Icon className="size-5 text-primary" aria-hidden strokeWidth={1.75} />
        {label}
      </span>
      <SourceTag source={source} />
    </p>
    {children}
  </div>
);

// Second life: protected (no rule, Studio edit or AI plan can remove it).
export const SecondLife = () => {
  const { product, profile, ecosystem } = usePageRuntime();
  const life = ecosystem?.secondLife;
  if (!life) return null;
  const spareParts = product.models[0]?.sparePartsUrl;

  if (life.variant === 'compact') {
    const lines = [
      ...(product.maintenanceAdv ?? '').split('\n'),
      ...product.careSymbols.map((c) => c.careSymbolLabel),
    ].filter((l) => l.trim());
    return (
      <section aria-labelledby="faire-durer">
        <h2
          id="faire-durer"
          className="flex items-center justify-between gap-2 font-display text-lg font-bold uppercase"
        >
          <span className="flex items-center gap-2">
            <Recycle className="size-5 text-primary" aria-hidden />
            Faire durer
          </span>
          <SourceTag source="fiche" />
        </h2>
        <ul className="mt-2 divide-y border-y text-sm">
          {lines.map((l) => (
            <li key={l} className="py-1.5">
              {l}
            </li>
          ))}
          {profile.guaranteeYears > 0 && (
            <li className="py-1.5 font-bold">
              Garantie {profile.guaranteeYears}&nbsp;an
              {profile.guaranteeYears > 1 ? 's' : ''}
            </li>
          )}
        </ul>
      </section>
    );
  }

  const guarantees = guaranteeLines(product.guarantee);
  return (
    <div className="grid divide-y border-y md:grid-cols-3 md:divide-x md:divide-y-0">
      <LifeColumn icon={Wrench} label="Réparable" source="fiche">
        <p className="text-sm leading-relaxed text-foreground/85">
          Les pièces détachées sont vendues séparément, et l’atelier Decathlon
          entretient et répare votre vélo.
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          {spareParts && (
            <a
              href={`${DECATHLON}${spareParts}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-input bg-card px-3 text-sm font-bold text-primary underline-offset-4 hover:underline"
            >
              Pièces détachées
              <ExternalLink className="size-4" aria-hidden />
              <span className="sr-only">(decathlon.fr, nouvel onglet)</span>
            </a>
          )}
          <Button
            variant="outline"
            onClick={bookWorkshop}
            icon={<Wrench className="size-4" aria-hidden />}
          >
            Réserver un créneau atelier
          </Button>
        </div>
      </LifeColumn>
      <LifeColumn icon={ShieldCheck} label="Garanti" source="fiche">
        <p className="flex items-baseline gap-2">
          <span className="tabular font-display text-3xl font-bold leading-none">
            {profile.lifetimeFrame
              ? 'À vie'
              : `${profile.guaranteeYears}\u00a0an${profile.guaranteeYears > 1 ? 's' : ''}`}
          </span>
          {profile.lifetimeFrame && (
            <span className="text-sm text-muted-foreground">sur le cadre</span>
          )}
        </p>
        {guarantees.length > 0 && (
          <ul className="space-y-1 text-sm">
            {guarantees.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        )}
      </LifeColumn>
      {life.resale && (
        <LifeColumn icon={RefreshCw} label="Revendable" source="service">
          <p className="font-display text-lg font-bold uppercase leading-tight">
            {life.resale.service}
          </p>
          <p className="text-sm leading-relaxed text-foreground/85">
            {life.resale.text}
          </p>
        </LifeColumn>
      )}
    </div>
  );
};

// "Sur le terrain": the choice lives in the URL (?terrain=), feeds the rules
// (context.terrain) and the AI request, and highlights matching components.
export const TerrainPicker = ({ block }: BlockProps) => {
  const { ecosystem, terrain, setTerrain } = usePageRuntime();
  const id = React.useId();
  const terrains = ecosystem?.terrains ?? [];
  if (terrains.length === 0) return null;

  return (
    <section
      aria-labelledby={setting(block, 'title', '') ? id : undefined}
      className="space-y-3"
    >
      <BlockTitle block={block} id={id} />
      <div
        role="group"
        aria-label="Choisir un terrain"
        className={cn(
          'grid gap-0.5 rounded-md border border-input bg-card p-0.5 sm:flex',
          terrains.length === 3 ? 'grid-cols-3' : 'grid-cols-2',
        )}
      >
        {terrains.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={terrain?.id === t.id}
            onClick={() => setTerrain(terrain?.id === t.id ? undefined : t.id)}
            className={cn(
              'rounded-[calc(var(--radius)-2px)] px-2 py-2 text-center text-sm font-bold transition-[background-color,color] duration-150 sm:flex-1',
              terrain?.id === t.id
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-12 text-sm leading-relaxed">
        {terrain ? (
          <>
            <mark className="mr-2 rounded-sm bg-stamp px-1.5 py-0.5 font-display text-sm font-bold uppercase tracking-[0.04em] text-foreground">
              {terrain.label}
            </mark>
            {terrain.verdict}{' '}
            <span className="text-muted-foreground">
              Les points utiles sont surlignés en jaune.
            </span>
          </>
        ) : (
          <span className="text-muted-foreground">
            Choisissez un terrain : la fiche surligne ce qui compte et donne son
            verdict, tiré de la fiche produit.
          </span>
        )}
      </p>
    </section>
  );
};

const LEVEL_LABELS = {
  débutant: 'Débutant',
  confirmé: 'Confirmé',
  expert: 'Expert',
} as const;

const RANKED_BY: Record<string, string> = {
  ai: 'classés par l’IA',
  local: 'classés par le plan local',
};

const Stars = ({ rating }: { rating: number }) => (
  <span className="flex" role="img" aria-label={`${rating} sur 5`}>
    {Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={cn(
          'size-3.5',
          i < rating ? 'fill-stamp text-stamp' : 'fill-transparent text-border',
        )}
        strokeWidth={1.5}
        aria-hidden
      />
    ))}
  </span>
);

// Real average and count from the JSON; the texts are labelled demo data.
export const Reviews = ({ block }: BlockProps) => {
  const { product, ecosystem, level, terrain } = usePageRuntime();
  const id = React.useId();
  const reviews = ecosystem?.demoReviews ?? [];
  if (reviews.length === 0) return null;

  const planned = setting<string[]>(block, 'order', []);
  const rankedBy = setting<string | undefined>(block, 'rankedBy', undefined);
  const order =
    planned.length > 0
      ? planned
      : rankReviews(reviews, {
          level: level === 'auto' ? undefined : level,
          terrain,
        });
  const byId = new Map(reviews.map((r) => [r.id, r]));
  const ranked = [
    ...new Set([...order.filter((i) => byId.has(i)), ...byId.keys()]),
  ].map((i) => byId.get(i)!);
  const top = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  const item = (r: (typeof reviews)[number]) => (
    <li key={r.id} className="border-b py-3">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Stars rating={r.rating} />
        <span className="font-bold">{r.author}</span>
        <span className="field-label">
          {LEVEL_LABELS[r.level]} · {r.use}
        </span>
        {terrain && r.terrain === terrain.id && (
          <mark className="rounded-sm bg-stamp px-1.5 py-0.5 font-display text-xs font-bold uppercase tracking-[0.04em] text-foreground">
            {terrain.label}
          </mark>
        )}
      </p>
      <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-foreground/85">
        {r.text}
      </p>
    </li>
  );

  return (
    <section
      aria-labelledby={setting(block, 'title', '') ? id : undefined}
      className="space-y-4"
    >
      <BlockTitle block={block} id={id} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="field-label">Note réelle Decathlon</span>
        <Rating reviews={product.reviews} />
      </div>
      <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <SourceTag source="demo" />
        Textes rédigés pour la démo : la fiche ne contient que la note moyenne
        et le nombre d’avis.
      </p>
      <div>
        <h3 className="flex flex-wrap items-baseline gap-x-3 font-display text-xl font-bold uppercase">
          Les plus utiles pour vous
          <span className="font-sans text-sm font-normal normal-case text-muted-foreground">
            {(rankedBy && RANKED_BY[rankedBy]) ??
              'classés selon votre niveau et votre terrain'}
          </span>
        </h3>
        <ol className="mt-1 border-t">{top.map(item)}</ol>
      </div>
      {rest.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer text-sm font-bold text-primary underline-offset-4 hover:underline">
            Voir les {rest.length} autres avis de démonstration
          </summary>
          <ul className="mt-1 border-t">{rest.map(item)}</ul>
        </details>
      )}
    </section>
  );
};
