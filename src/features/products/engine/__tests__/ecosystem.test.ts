import chaussettes from '@/testing/mocks/data/chaussettes.json';
import velo from '@/testing/mocks/data/velo.json';
import { Product } from '@/types/api';

import {
  ECOSYSTEMS,
  accessoriesFor,
  ecosystemSchema,
  getEcosystem,
  matchesTerrain,
} from '../../data/ecosystem';
import { getProfile } from '../../lib/personality';
import {
  AiPlan,
  aiPlanSchema,
  buildUserPrompt,
  offlinePlan,
  personalizeRequestSchema,
  planToRule,
  rankReviews,
  toPersonalizeRequest,
} from '../ai-plan';
import { DEFAULT_RULES } from '../default-rules';
import { blocksIn } from '../page-schema';
import { VisitorLevel, ruleSchema, rulesSchema, runRules } from '../rules';

const socks = chaussettes as unknown as Product;
const bike = velo as unknown as Product;
const rules = rulesSchema.parse(DEFAULT_RULES);

const factsFor = (
  product: Product,
  level: VisitorLevel = 'auto',
  terrain?: string,
) => ({
  product,
  profile: getProfile(product),
  ecosystem: getEcosystem(product.supermodelId),
  context: { level, terrain },
});

const build = (product: Product, level?: VisitorLevel, terrain?: string) =>
  runRules(rules, factsFor(product, level, terrain));

const mainKeys = (product: Product, level?: VisitorLevel, terrain?: string) =>
  blocksIn(build(product, level, terrain).page, 'main').map((b) => b.key);

describe('ecosystem data', () => {
  test('validates and covers both products', () => {
    for (const eco of Object.values(ECOSYSTEMS)) {
      expect(ecosystemSchema.safeParse(eco).success).toBe(true);
      expect(eco.demoReviews.length).toBeGreaterThanOrEqual(8);
      expect(eco.demoReviews.length).toBeLessThanOrEqual(10);
    }
    expect(getEcosystem('nope')).toBeUndefined();
  });

  test('every terrain highlights something real in its product', () => {
    for (const product of [bike, socks]) {
      const labels = [
        ...product.functionalities.map((f) => f.functionalityTitle),
        ...product.productBenefits.map((b) => b.productBenefitLabel),
      ];
      for (const terrain of getEcosystem(product.supermodelId)!.terrains) {
        expect(labels.some((l) => matchesTerrain(l, terrain))).toBe(true);
      }
    }
  });

  test('the clipless pedals come from the product sheet', () => {
    const pedals = getEcosystem('342976')!.accessories[0];
    expect(pedals.source).toBe('fiche');
    expect(
      bike.functionalities.some((f) =>
        f.functionalityValue.includes('pédales automatiques'),
      ),
    ).toBe(true);
  });

  test('a beginner gets the accessories suited to beginners only', () => {
    const all = getEcosystem('342976')!.accessories;
    expect(accessoriesFor(all, 'débutant').map((a) => a.id)).toEqual([
      'bottle-cage',
      'repair-kit',
    ]);
    expect(accessoriesFor(all, 'expert')).toHaveLength(all.length);
  });
});

describe('ecosystem rules', () => {
  test('the bike always gets accessories, second life, terrain, reviews', () => {
    for (const level of ['auto', 'débutant', 'expert'] as const) {
      expect(mainKeys(bike, level)).toEqual(
        expect.arrayContaining([
          'terrain-heading',
          'terrain',
          'accessories-heading',
          'accessories',
          'second-life-heading',
          'second-life',
          'reviews-heading',
          'reviews',
        ]),
      );
    }
  });

  test('socks get accessories only for confirmed and expert visitors', () => {
    expect(mainKeys(socks, 'auto')).not.toContain('accessories');
    expect(mainKeys(socks, 'débutant')).not.toContain('accessories');
    expect(mainKeys(socks, 'confirmé')).toContain('accessories');
    expect(mainKeys(socks, 'expert')).toContain('accessories');
  });

  test('beginner sees 2 accessories in plain words, expert all of them', () => {
    const settings = (level: VisitorLevel) =>
      build(bike, level).page.blocks.find((b) => b.key === 'accessories')
        ?.settings;
    expect(settings('débutant')).toMatchObject({ limit: 2, plain: true });
    expect(settings('expert')).toMatchObject({ limit: 0, plain: false });
  });

  test('second life is protected; on socks it replaces the care block', () => {
    const life = build(bike).page.blocks.filter(
      (b) => b.section === 'second-life',
    );
    expect(life.map((b) => b.protected)).toEqual([true, true]);
    expect(mainKeys(socks)).toContain('second-life');
    expect(mainKeys(socks)).not.toContain('care');
  });

  test('the workshop button moved out of the maintenance block', () => {
    const maintenance = build(bike).page.blocks.find(
      (b) => b.key === 'maintenance',
    );
    expect(maintenance?.settings.workshop).toBeUndefined();
  });

  test('zen keeps second life (protected) but drops the extras', () => {
    const zen = blocksIn(build(bike).page, 'main', true).map((b) => b.key);
    expect(zen).toEqual(
      expect.arrayContaining(['second-life-heading', 'second-life']),
    );
    expect(zen).not.toContain('accessories');
    expect(zen).not.toContain('reviews');
    expect(zen).not.toContain('terrain');
  });

  test('terrain is a fact: a muddy track brings the workshop up', () => {
    const keys = mainKeys(bike, 'auto', 'chemin-boueux');
    expect(keys.indexOf('maintenance')).toBeLessThan(
      keys.indexOf('components-heading'),
    );
    expect(keys.indexOf('workshop-heading')).toBe(keys.indexOf('terrain') + 1);
  });

  test('bikepacking brings accessories and the whole safety section up', () => {
    const keys = mainKeys(bike, 'expert', 'bikepacking');
    const at = (k: string) => keys.indexOf(k);
    expect(at('accessories-heading')).toBeLessThan(at('components-heading'));
    // The section moves whole: heading, warning, tests, manual in a row.
    expect(keys.slice(at('safety-heading'), at('safety-heading') + 4)).toEqual([
      'safety-heading',
      'warning',
      'lab-tests',
      'manual',
    ]);
    expect(at('safety-heading')).toBeLessThan(at('components-heading'));
  });

  test('an unknown terrain changes nothing', () => {
    expect(mainKeys(bike, 'auto', 'lune')).toEqual(mainKeys(bike));
  });
});

describe('AI plan: terrain and reviews', () => {
  const base = build(bike, 'auto', 'bikepacking').page;
  const eco = getEcosystem('342976')!;
  const terrain = eco.terrains.find((t) => t.id === 'bikepacking');
  const request = (level: 'débutant' | 'confirmé' | 'expert', goal = '') =>
    toPersonalizeRequest(bike, getProfile(bike), base, level, goal, {
      terrain,
      reviews: eco.demoReviews,
    });

  test('the request carries the terrain and the reviews, and stays valid', () => {
    const req = request('expert', 'partir trois jours');
    expect(personalizeRequestSchema.safeParse(req).success).toBe(true);
    expect(req.terrain?.id).toBe('bikepacking');
    expect(req.reviews).toHaveLength(eco.demoReviews.length);
    expect(JSON.stringify(req).length).toBeLessThan(20_000);
    const prompt = JSON.parse(buildUserPrompt(req));
    expect(prompt.visiteur.terrain.nom).toBe('Bikepacking');
    expect(prompt.avis).toHaveLength(eco.demoReviews.length);
  });

  test('reviews rank by level, terrain and goal', () => {
    const order = rankReviews(eco.demoReviews, {
      level: 'expert',
      terrain,
    });
    // Expert + bikepacking first, then same terrain, then same level.
    expect(order.slice(0, 2)).toEqual(['b9', 'b3']);
    expect(order).toHaveLength(eco.demoReviews.length);

    const byGoal = rankReviews(eco.demoReviews, {
      level: 'débutant',
      goal: 'aller au travail sous la pluie',
    });
    expect(byGoal[0]).toBe('b7');
  });

  test('the offline plan ranks the reviews', () => {
    const plan = offlinePlan(request('expert'));
    expect(aiPlanSchema.safeParse(plan).success).toBe(true);
    expect(plan.reviewOrder[0]).toBe('b9');
    expect(plan.pitch.text).toContain('Bikepacking');
  });

  test('plans: reviewOrder defaults to [] and is capped', () => {
    const plan = offlinePlan(request('confirmé'));
    const older: Partial<AiPlan> = { ...plan };
    delete older.reviewOrder;
    expect(aiPlanSchema.parse(older).reviewOrder).toEqual([]);
    expect(
      aiPlanSchema.safeParse({ ...plan, reviewOrder: Array(13).fill('b1') })
        .success,
    ).toBe(false);
  });

  test('the review order reaches the reviews block; second life survives', () => {
    const plan: AiPlan = {
      ...offlinePlan(request('débutant')),
      reviewOrder: ['b5', 'b1'],
      hide: ['second-life', 'reviews-heading'],
    };
    const aiRule = ruleSchema.parse(planToRule(plan, base, 'ai'));
    const { page, trace } = runRules(
      [...rules, aiRule],
      factsFor(bike, 'débutant', 'bikepacking'),
    );
    const keys = page.blocks.map((b) => b.key);
    expect(keys).toEqual(
      expect.arrayContaining(['second-life-heading', 'second-life']),
    );
    // The reviews section was hidden whole: no order update needed then.
    expect(keys).not.toContain('reviews');
    expect(trace.find((t) => t.ruleId === 'ai-personalize')?.skipped).toEqual(
      expect.arrayContaining([
        'remove second-life-heading: "second-life-heading" is protected',
        'remove second-life: "second-life" is protected',
      ]),
    );
  });

  test('without a hide, the reviews block gets the AI order', () => {
    const plan: AiPlan = {
      ...offlinePlan(request('débutant')),
      reviewOrder: ['b5', 'b1'],
    };
    const aiRule = ruleSchema.parse(planToRule(plan, base, 'ai'));
    const { page } = runRules([...rules, aiRule], factsFor(bike, 'débutant'));
    expect(page.blocks.find((b) => b.key === 'reviews')?.settings).toEqual({
      order: ['b5', 'b1'],
      rankedBy: 'ai',
    });
  });

  test('no reviews block, no review operation in the rule', () => {
    const page = runRules(rules, {
      ...factsFor(bike),
      ecosystem: undefined,
    }).page;
    const plan = offlinePlan(request('expert'));
    const ops = planToRule(plan, page).then;
    expect(ops.some((op) => 'key' in op && op.key === 'reviews')).toBe(false);
  });
});
