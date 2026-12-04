import {
  Anchor,
  Check,
  ChevronDown,
  Cog,
  Disc3,
  Feather,
  FileText,
  FlaskConical,
  Gauge,
  type LucideIcon,
  Package,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

import { matchesTerrain } from '../../data/ecosystem';
import {
  ColorPicker,
  EcoImpact,
  Rating,
  formatNumber,
  formatPrice,
} from '../product-bits';
import { SizeAdvisor } from '../size-advisor';

import { BlockProps, setting } from './block-props';
import {
  Accessories,
  Reviews,
  SecondLife,
  TerrainPicker,
  bookWorkshop,
} from './ecosystem-blocks';
import { currentModel, useCopy, usePageRuntime } from './page-runtime';

// Block registry: block type → component. A schema can only place blocks
// that exist here; anything else is skipped by the renderer.

const Gallery = ({ block }: BlockProps) => {
  const { product, color, zen } = usePageRuntime();
  const model = currentModel(product, color);
  const count = zen ? 1 : setting(block, 'count', 1);
  const [main, ...rest] = model.medias.images.product.slice(0, count);
  if (!main) return null;
  return (
    <figure className="space-y-2">
      <div className="overflow-hidden rounded-md bg-[var(--mat)] transition-[background-color] duration-500">
        <img
          src={main.url}
          alt={model.webLabel}
          width={800}
          height={800}
          // React 18 only knows the lowercase attribute.
          {...{ fetchpriority: 'high' }}
          style={{ viewTransitionName: 'product-image' }}
          // Multiply: the photo's pale studio background takes the mat's tint.
          className="aspect-[4/3] w-full object-cover mix-blend-multiply sm:aspect-square"
        />
      </div>
      {rest.length > 0 && (
        <div className="hidden grid-cols-3 gap-2 sm:grid">
          {rest.map((img) => (
            <div
              key={img.url}
              className="overflow-hidden rounded-md bg-[var(--mat)]"
            >
              <img
                src={img.url}
                alt=""
                width={240}
                height={240}
                loading="lazy"
                className="aspect-square w-full object-cover mix-blend-multiply"
              />
            </div>
          ))}
        </div>
      )}
    </figure>
  );
};

const Title = ({ block }: BlockProps) => {
  const { product, profile } = usePageRuntime();
  const showLevel = setting(block, 'showLevel', false) && profile.level;
  return (
    <header className="space-y-3">
      <h1
        className="font-display text-4xl font-bold uppercase leading-[0.95] tracking-[-0.01em] sm:text-5xl"
        style={{ viewTransitionName: 'product-title' }}
      >
        {product.webLabel}
      </h1>
      <dl className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <div className="flex items-baseline gap-2">
          <dt className="field-label">Marque</dt>
          <dd translate="no" className="font-bold">
            {product.brandLabel}
          </dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="field-label">{showLevel ? 'Niveau' : 'Usage'}</dt>
          <dd className="font-bold first-letter:uppercase">
            {showLevel ? profile.level : product.natureLabel}
          </dd>
        </div>
        <div>
          <dt className="sr-only">Avis</dt>
          <dd>
            <Rating reviews={product.reviews} />
          </dd>
        </div>
      </dl>
    </header>
  );
};

const Catchline = () => (
  <p className="max-w-prose whitespace-pre-line text-base leading-relaxed text-foreground/85">
    {usePageRuntime().product.catchline}
  </p>
);

const Price = () => {
  const { profile } = usePageRuntime();
  return (
    <p className="flex items-baseline justify-between gap-3">
      <span className="field-label">Prix</span>
      <span className="tabular font-display text-4xl font-bold leading-none">
        {formatPrice(profile.price, profile.currency)}
      </span>
    </p>
  );
};

// Fixed-position readouts: each fact keeps its cell whatever else changes.
const Readouts = () => {
  const { profile } = usePageRuntime();
  const weight =
    profile.weightKg === undefined
      ? undefined
      : profile.weightKg < 1
        ? `${Math.round(profile.weightKg * 1000)}\u00a0g`
        : `${formatNumber(profile.weightKg)}\u00a0kg`;
  const cells = [
    weight && { label: 'Poids', value: weight },
    profile.maxLoadKg && {
      label: 'Charge max',
      value: `${profile.maxLoadKg}\u00a0kg`,
    },
    profile.guaranteeYears > 0 && {
      label: 'Garantie',
      value: `${profile.guaranteeYears}\u00a0an${profile.guaranteeYears > 1 ? 's' : ''}`,
      note: profile.lifetimeFrame ? 'cadre à vie' : undefined,
    },
    profile.deliveryLabel && { label: 'Livraison', value: '48\u00a0h' },
    profile.storesWithStock > 0 && {
      label: 'En magasin',
      value: String(profile.storesWithStock),
      note: 'magasins',
    },
  ].filter(Boolean) as { label: string; value: string; note?: string }[];

  if (cells.length === 0) return null;
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-md border sm:grid-cols-3">
      {cells.map((c, i) => (
        <div
          key={c.label}
          className={cn(
            '-mb-px -mr-px border-b border-r px-3 py-2.5',
            // The last cell fills its row: no empty box in the grid.
            i === cells.length - 1 && lastCellSpan(cells.length),
          )}
        >
          <dt className="field-label">{c.label}</dt>
          <dd className="mt-1.5 flex items-baseline gap-1.5">
            <span className="tabular font-display text-2xl font-bold leading-none">
              {c.value}
            </span>
            {c.note && (
              <span className="text-xs text-muted-foreground">{c.note}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
};

const Availability = Readouts;

// 2 columns on phones, 3 from sm.
const lastCellSpan = (n: number) =>
  cn(
    n % 2 === 1 && 'col-span-2',
    n % 3 === 0 && 'sm:col-span-1',
    n % 3 === 1 && 'sm:col-span-3',
    n % 3 === 2 && 'sm:col-span-2',
  );

const BENEFIT_ICONS: [RegExp, LucideIcon][] = [
  [/frottement|résistance|renfor/i, ShieldCheck],
  [/irritation|confort/i, Feather],
  [/maintien/i, Anchor],
  [/vitesse|transmission/i, Cog],
  [/frein/i, Disc3],
  [/rendement/i, Gauge],
  [/légèreté|poids/i, Feather],
  [/charg/i, Package],
];

const benefitIcon = (label: string) =>
  BENEFIT_ICONS.find(([re]) => re.test(label))?.[1] ?? Check;

// Picked terrain: matching rows get the stamp-yellow highlighter.
const TERRAIN_MARK = 'border-stamp bg-[hsl(46_100%_92%)]';

const Benefits = ({ block }: BlockProps) => {
  const { product, terrain } = usePageRuntime();
  const grid = setting<string>(block, 'variant', 'chips') === 'grid';
  if (!grid) {
    return (
      <ul className="flex flex-wrap gap-2">
        {product.productBenefits.map((b) => {
          const Icon = benefitIcon(b.productBenefitLabel);
          return (
            <li
              key={b.productBenefitId}
              title={b.productBenefitValue}
              className={cn(
                'inline-flex items-center gap-2 rounded-md border bg-card py-1.5 pl-1.5 pr-3 transition-[background-color,border-color] duration-200',
                matchesTerrain(b.productBenefitLabel, terrain) && TERRAIN_MARK,
              )}
            >
              <span className="grid size-7 place-items-center rounded bg-accent text-primary">
                <Icon className="size-4" aria-hidden strokeWidth={1.75} />
              </span>
              <span className="font-display text-sm font-bold uppercase tracking-[0.03em]">
                {b.productBenefitLabel}
              </span>
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <ol className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-x-6">
      {product.productBenefits.map((b, i) => {
        const Icon = benefitIcon(b.productBenefitLabel);
        return (
          <li
            key={b.productBenefitId}
            className={cn(
              'flex gap-3 border-t px-1 py-3 transition-[background-color] duration-200',
              matchesTerrain(b.productBenefitLabel, terrain) &&
                'bg-[hsl(46_100%_92%)] shadow-[inset_0_2px_0_hsl(var(--stamp))]',
            )}
          >
            <span className="tabular w-6 shrink-0 font-display text-lg font-bold leading-tight text-muted-foreground">
              {String(i + 1).padStart(2, '0')}
            </span>
            <Icon
              className="mt-0.5 size-5 shrink-0 text-primary"
              aria-hidden
              strokeWidth={1.75}
            />
            <span className="min-w-0">
              <span className="block font-display text-base font-bold uppercase leading-tight tracking-[0.02em]">
                {b.productBenefitLabel}
              </span>
              <span className="mt-1 block text-sm text-muted-foreground">
                {b.productBenefitValue}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
};

const ColorBlock = () => {
  const { product, color, setColor } = usePageRuntime();
  return (
    <ColorPicker
      colors={product.models.flatMap((m) => m.colors)}
      value={color}
      onChange={setColor}
    />
  );
};

const SizeBlock = ({ block }: BlockProps) => {
  const { profile, size, setSize } = usePageRuntime();
  return (
    <SizeAdvisor
      guide={profile.sizeGuide}
      value={size}
      onChange={setSize}
      // Under a "Ma taille" heading, a second visible label is noise.
      titled={!!block.section}
    />
  );
};

const PackPicker = ({ block }: BlockProps) => {
  const { profile, lots, setLots } = usePageRuntime();
  const options = setting<number[]>(block, 'options', [1, 2, 3]);
  return (
    <fieldset>
      <legend className="field-label mb-2">Combien de paires ?</legend>
      <div className="grid grid-cols-3 gap-2">
        {options.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={lots === n}
            onClick={() => setLots(n)}
            className={cn(
              'rounded-md border px-2 py-2.5 text-center transition-[background-color,border-color,color] duration-150',
              lots === n
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-input bg-card hover:border-foreground/50',
            )}
          >
            <span className="tabular block font-display text-2xl font-bold leading-none">
              {n * profile.packSize}
            </span>
            <span className="tabular mt-1 block text-xs">
              {formatPrice(n * profile.price, profile.currency)}
            </span>
          </button>
        ))}
      </div>
    </fieldset>
  );
};

const goToSize = (target?: string) => {
  const el =
    (target && document.getElementById(target)) ||
    document.querySelector<HTMLElement>('[data-block="size"]');
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el?.parentElement
    ?.querySelector<HTMLButtonElement>('[data-block="size"] button')
    ?.focus({ preventScroll: true });
};

// Never pre-disabled: without a size it leads the visitor to the picker.
const BuyButton = ({ block }: BlockProps) => {
  const { profile, size, lots, addToCart } = usePageRuntime();
  const copy = useCopy();
  const target = setting<string | undefined>(
    block,
    'needsSizeTarget',
    undefined,
  );

  return (
    <Button
      size="lg"
      className="h-12 w-full text-base"
      onClick={size ? addToCart : () => goToSize(target)}
    >
      {size ? (
        <>
          {copy.buy} ·{' '}
          <span className="tabular">
            {formatPrice(lots * profile.price, profile.currency)}
          </span>
        </>
      ) : (
        copy.chooseSize
      )}
    </Button>
  );
};

const Eco = () => {
  const { profile } = usePageRuntime();
  return profile.co2Kg === undefined ? null : (
    <EcoImpact co2Kg={profile.co2Kg} />
  );
};

const Care = () => (
  <details className="group rounded-md border bg-card">
    <summary className="flex cursor-pointer list-none items-center justify-between p-3 font-display text-base font-bold uppercase tracking-[0.02em] [&::-webkit-details-marker]:hidden">
      Entretien
      <ChevronDown
        className="size-4 transition-transform duration-200 group-open:rotate-180"
        aria-hidden
      />
    </summary>
    <ul className="space-y-1 border-t p-3 text-sm">
      {usePageRuntime().product.careSymbols.map((c) => (
        <li key={c.careSymbolId} className="flex gap-2">
          <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          {c.careSymbolLabel}
        </li>
      ))}
    </ul>
  </details>
);

// Running head: names the section in view, like a lexicon's guide words.
const SectionsNav = () => {
  const { page } = usePageRuntime();
  const items = page.blocks
    .filter((b) => b.navLabel)
    .sort((a, b) => a.order - b.order);
  const keys = items.map((b) => b.key).join();
  const [active, setActive] = React.useState<string>();

  React.useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const targets = keys
      .split(',')
      .map((key) => document.getElementById(key))
      .filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-40px 0px -60% 0px' },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [keys]);

  if (items.length < 2) return null;
  return (
    <nav
      aria-label="Sections de la fiche"
      className="sticky top-0 z-10 -mx-5 border-y bg-card/95 px-5 backdrop-blur-sm sm:-mx-8 sm:px-8"
    >
      <ul className="flex gap-6 overflow-x-auto">
        {items.map((b) => (
          <li key={b.key}>
            <a
              href={`#${b.key}`}
              aria-current={active === b.key ? 'location' : undefined}
              className={cn(
                'block whitespace-nowrap border-b-2 py-3 font-display text-sm font-bold uppercase tracking-[0.06em] transition-[color,border-color] duration-150',
                active === b.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {b.navLabel}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

const Heading = ({ block }: BlockProps) => (
  <h2
    id={block.key}
    className="mt-6 scroll-mt-16 border-t-2 border-foreground pt-4 font-display text-3xl font-bold uppercase tracking-[-0.005em]"
  >
    {setting(block, 'text', '')}
  </h2>
);

const Components = ({ block }: BlockProps) => {
  const { product, terrain } = usePageRuntime();
  const useful = (f: (typeof product.functionalities)[number]) =>
    matchesTerrain(f.functionalityTitle, terrain);
  // With a terrain, what matters there comes first (and survives the limit).
  const items = product.functionalities
    .filter((f) => !/taille|poids/i.test(f.functionalityTitle))
    .map((f, i) => ({ f, i }))
    .sort((a, b) => Number(useful(b.f)) - Number(useful(a.f)) || a.i - b.i)
    .map(({ f }) => f)
    .slice(0, setting(block, 'limit', Infinity));
  return (
    <div className="divide-y border-y">
      {items.map((f) => (
        <details key={f.functionalityTitle} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-1 py-3.5 hover:bg-accent/50 [&::-webkit-details-marker]:hidden">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span
                className={cn(
                  'font-display text-lg font-bold uppercase tracking-[0.01em]',
                  useful(f) &&
                    'rounded-sm bg-[hsl(46_100%_88%)] px-1 shadow-[inset_0_-0.4em_0_hsl(var(--stamp))]',
                )}
              >
                {f.functionalityTitle.toLowerCase()}
              </span>
              {useful(f) && terrain && (
                <span className="field-label text-foreground">
                  Utile · {terrain.label}
                </span>
              )}
            </span>
            <ChevronDown
              className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <p className="max-w-prose whitespace-pre-line px-1 pb-4 text-sm leading-relaxed text-foreground/85">
            {f.functionalityValue}
          </p>
        </details>
      ))}
    </div>
  );
};

// The safety stamp: protected, so no rule, Studio edit or AI plan removes it.
const Warning = () => (
  <div
    role="note"
    className="relative flex items-start gap-4 rounded-md border-2 border-destructive/70 bg-[hsl(4_80%_97%)] p-4 sm:pr-32"
  >
    <ShieldAlert
      className="mt-0.5 size-6 shrink-0 text-destructive"
      aria-hidden
      strokeWidth={1.75}
    />
    <p className="font-bold">{usePageRuntime().product.usageRestriction}</p>
    <span
      aria-hidden
      style={{ '--stamp-rotate': '-6deg' } as React.CSSProperties}
      className="stamp-in absolute right-4 top-3 hidden rounded-sm border-2 border-destructive px-2 py-1 text-center font-display text-xs font-bold uppercase leading-tight tracking-widest text-destructive sm:block"
    >
      Contrôle
      <br />
      sécurité
    </span>
  </div>
);

const LabTests = () => (
  <div className="flex gap-4 border-y py-4">
    <FlaskConical
      className="mt-0.5 size-6 shrink-0 text-primary"
      aria-hidden
      strokeWidth={1.75}
    />
    <div>
      <p className="font-display text-lg font-bold uppercase">
        Tests labo et terrain
      </p>
      <p className="mt-1 max-w-prose whitespace-pre-line text-sm leading-relaxed text-foreground/85">
        {usePageRuntime().product.labTests}
      </p>
    </div>
  </div>
);

const Manual = () => (
  <a
    href={usePageRuntime().product.notice}
    target="_blank"
    rel="noreferrer"
    className="inline-flex items-center gap-2 rounded-md border bg-card px-4 py-3 font-bold text-primary underline-offset-4 hover:underline"
  >
    <FileText className="size-5" aria-hidden strokeWidth={1.75} />
    Notice d’utilisation
    <span className="text-xs font-normal text-muted-foreground">PDF</span>
  </a>
);

const Maintenance = ({ block }: BlockProps) => {
  const { product } = usePageRuntime();
  return (
    <div className="space-y-3">
      <div className="grid divide-y border-y md:grid-cols-2 md:divide-x md:divide-y-0">
        {[product.maintenanceAdv, product.storageAdv]
          .filter(Boolean)
          .map((text) => (
            <p
              key={text}
              className="whitespace-pre-line py-4 text-sm leading-relaxed md:px-5 md:first:pl-0 md:last:pr-0"
            >
              {text}
            </p>
          ))}
      </div>
      {setting(block, 'workshop', false) && (
        <Button
          variant="outline"
          onClick={bookWorkshop}
          icon={<Wrench className="size-4" aria-hidden />}
        >
          Réserver un créneau atelier
        </Button>
      )}
    </div>
  );
};

// The AI (or local) annotation slip, stamped onto the card.
const AiPitch = ({ block }: BlockProps) => {
  const title = setting(block, 'title', '');
  const text = setting(block, 'text', '');
  const bullets = setting<string[]>(block, 'bullets', []);
  const ai = setting(block, 'source', 'ai') === 'ai';
  return (
    <section
      aria-label="Résumé personnalisé"
      style={{ '--stamp-rotate': '0deg' } as React.CSSProperties}
      className="stamp-in rounded-md border border-stamp bg-[hsl(46_100%_95%)] p-4 text-[hsl(30_60%_14%)] shadow-[0_1px_2px_rgb(16_24_40/0.06),0_6px_16px_-6px_rgb(16_24_40/0.12)]"
    >
      <p className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.08em]">
        <Sparkles className="size-4" aria-hidden />
        {ai ? 'Annotation · générée par IA' : 'Annotation · résumé local'}
      </p>
      {title && (
        <h2 className="mt-2 font-display text-2xl font-bold uppercase leading-tight">
          {title}
        </h2>
      )}
      {text && (
        <p className="mt-2 max-w-prose whitespace-pre-line leading-relaxed">
          {text}
        </p>
      )}
      {bullets.length > 0 && (
        <ul className="mt-3 space-y-1.5 text-sm">
          {bullets.map((b) => (
            <li key={b} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
              {b}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export const BLOCKS: Record<string, React.ComponentType<BlockProps>> = {
  gallery: Gallery,
  title: Title,
  catchline: Catchline,
  price: Price,
  readouts: Readouts,
  availability: Availability,
  benefits: Benefits,
  'color-picker': ColorBlock,
  'size-advisor': SizeBlock,
  'pack-picker': PackPicker,
  'buy-button': BuyButton,
  eco: Eco,
  care: Care,
  'sections-nav': SectionsNav,
  heading: Heading,
  components: Components,
  warning: Warning,
  'lab-tests': LabTests,
  manual: Manual,
  maintenance: Maintenance,
  'ai-pitch': AiPitch,
  accessories: Accessories,
  'second-life': SecondLife,
  terrain: TerrainPicker,
  reviews: Reviews,
};
