import * as React from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { cn } from '@/utils/cn';

import { Block, Region, blocksIn } from '../../engine/page-schema';
import { formatPrice } from '../product-bits';

import { useCopy, usePageRuntime } from './page-runtime';
import { BLOCKS } from './registry';

const BlockSlot = ({
  block,
  className,
}: {
  block: Block;
  className?: string;
}) => {
  const { inspect } = usePageRuntime();
  const Component = BLOCKS[block.type];

  if (!Component) {
    // Unknown type (typo in the Studio, AI hallucination): never crash the
    // page, only show it while inspecting.
    return inspect ? (
      <p className="rounded-md border-2 border-dashed border-destructive p-2 font-mono text-xs text-destructive">
        Bloc inconnu « {block.type} » ({block.key})
      </p>
    ) : null;
  }

  return (
    <div
      data-block={block.key}
      className={cn(
        // Full row in the express card's grid.
        block.settings.wide === true && 'md:col-span-full',
        className,
        inspect &&
          'relative rounded-sm outline-dashed outline-1 outline-offset-4 outline-primary/40',
      )}
    >
      {inspect && (
        <span className="absolute -top-3 right-0 z-10 rounded-sm bg-primary px-1.5 font-mono text-[10px] leading-4 text-primary-foreground">
          {block.key}
          {block.protected && ' · protégé'}
        </span>
      )}
      {/* One broken block must not take the whole product page down. */}
      <ErrorBoundary fallback={null}>
        <Component block={block} />
      </ErrorBoundary>
    </div>
  );
};

const RegionSlots = ({
  region,
  className,
  slotClassName,
}: {
  region: Region;
  className?: string;
  slotClassName?: (block: Block, index: number) => string | false;
}) => {
  const { page, zen } = usePageRuntime();
  const blocks = blocksIn(page, region, zen);
  if (blocks.length === 0) return null;
  return (
    <div className={className}>
      {blocks.map((b, i) => (
        <BlockSlot
          key={b.key}
          block={b}
          className={slotClassName?.(b, i) || undefined}
        />
      ))}
    </div>
  );
};

// Phones: whenever the sign-off is off screen, a bar keeps the price and the
// way to it in reach. It points at the real sign-off, never duplicates it.
// Express card on phones: the regions dissolve into one column that reads
// photo, name and pitch, benefits and colour, then size and the sign-off.
const PHONE_HEAD = new Set(['title', 'catchline']);
const phoneMedia = (_: Block, i: number) => i === 0 && 'max-md:-order-2';
const phoneAside = (b: Block) =>
  PHONE_HEAD.has(b.type) ? 'max-md:-order-1' : 'max-md:order-1';

const MobileSignoffBar = ({
  target,
}: {
  target: React.RefObject<HTMLDivElement>;
}) => {
  const { profile, lots, size } = usePageRuntime();
  const copy = useCopy();
  const [hidden, setHidden] = React.useState(true);

  React.useEffect(() => {
    const el = target.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) =>
      setHidden(entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div
      aria-hidden={hidden}
      className={cn(
        'fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t bg-card/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-sm transition-[transform,opacity] duration-200 md:hidden',
        hidden ? 'pointer-events-none translate-y-full opacity-0' : '',
      )}
    >
      <span className="tabular font-display text-2xl font-bold">
        {formatPrice(lots * profile.price, profile.currency)}
      </span>
      <button
        type="button"
        tabIndex={hidden ? -1 : 0}
        onClick={() =>
          target.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          })
        }
        className="h-11 rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground"
      >
        {size ? copy.buy : copy.chooseSize}
      </button>
    </div>
  );
};

// The job card. Templates only arrange regions; blocks decide the content.
// `profile` is the visitor strip under the header, outside the schema.
export const SchemaRenderer = ({
  profile,
  tools,
}: {
  profile?: React.ReactNode;
  tools?: React.ReactNode;
}) => {
  const { page, zen, product } = usePageRuntime();
  // Zen keeps the column's essential blocks (benefits) and drops the rest.
  const hasMedia = blocksIn(page, 'media', zen).length > 0;
  const dossier = page.template === 'dossier';
  const signoffRef = React.useRef<HTMLDivElement>(null);
  const hasSignoff = blocksIn(page, 'signoff', zen).length > 0;

  return (
    <article
      aria-labelledby="fiche-titre"
      className={cn(
        'mx-auto overflow-hidden rounded-lg border bg-card shadow-[0_1px_2px_rgb(16_24_40/0.05),0_12px_32px_-12px_rgb(30_40_110/0.18)]',
        dossier ? 'max-w-6xl' : 'max-w-5xl',
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-primary px-5 py-1.5 text-primary-foreground sm:px-8">
        <p
          id="fiche-titre"
          className="font-display text-sm font-bold uppercase tracking-widest"
        >
          {dossier ? 'Fiche atelier' : 'Fiche express'}
          <span className="tabular ml-3 font-normal opacity-80">
            N°&nbsp;{product.supermodelId}
          </span>
        </p>
        {tools}
      </header>

      {profile}

      <div
        className={cn(
          'grid gap-8 p-5 sm:px-8 sm:py-6',
          !dossier && 'max-md:gap-5',
          hasMedia &&
            (dossier
              ? 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10'
              : 'md:grid-cols-2 md:gap-10'),
        )}
      >
        {hasMedia && (
          <RegionSlots
            region="media"
            className={cn(
              'space-y-5',
              dossier
                ? 'lg:sticky lg:top-6 lg:self-start'
                : 'max-md:contents max-md:space-y-0',
            )}
            slotClassName={dossier ? undefined : phoneMedia}
          />
        )}
        <div className={cn('min-w-0', !dossier && 'max-md:contents')}>
          <RegionSlots
            region="aside"
            className={cn(
              'space-y-5',
              !dossier && 'max-md:contents max-md:space-y-0',
            )}
            slotClassName={dossier ? undefined : phoneAside}
          />
          {hasSignoff && (
            <div
              className={cn('mt-5', !dossier && 'max-md:order-2 max-md:mt-0')}
              ref={signoffRef}
            >
              <div className="perforation -mx-1" aria-hidden />
              <RegionSlots
                region="signoff"
                className="space-y-4 rounded-b-md bg-secondary/60 px-4 pb-4 pt-5"
              />
            </div>
          )}
        </div>
      </div>

      <RegionSlots
        region="main"
        className={cn(
          'border-t px-5 sm:px-8',
          dossier
            ? 'space-y-5 pb-10 pt-2'
            : 'grid gap-4 py-6 md:grid-cols-3 md:items-start',
        )}
      />
      {hasSignoff && <MobileSignoffBar target={signoffRef} />}
    </article>
  );
};
