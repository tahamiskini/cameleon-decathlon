import velo from '@/testing/mocks/data/velo.json';
import { Product } from '@/types/api';

import { getProfile } from '../../lib/personality';
import {
  AiPlan,
  aiPlanSchema,
  offlinePlan,
  personalizeRequestSchema,
  planToRule,
  toPersonalizeRequest,
} from '../ai-plan';
import { DEFAULT_RULES } from '../default-rules';
import { blocksIn } from '../page-schema';
import { ruleSchema, rulesSchema, runRules } from '../rules';

const bike = velo as unknown as Product;
const profile = getProfile(bike);
const facts = { product: bike, profile, context: { level: 'auto' as const } };
const rules = rulesSchema.parse(DEFAULT_RULES);
const base = runRules(rules, facts).page;

const plan: AiPlan = {
  rationale: 'Débutant qui veut aller au travail.',
  tone: 'friendly',
  pitch: {
    title: 'Pour vos trajets',
    text: 'Confortable.',
    bullets: ['12 vitesses'],
  },
  // "warning" is protected, "nope" does not exist.
  hide: ['lab-tests', 'warning', 'nope'],
  sectionOrder: ['workshop', 'size'],
  benefitsVariant: 'chips',
  componentsLimit: 3,
  reviewOrder: [],
};

test('the request sent to the AI is compact and valid', () => {
  const req = toPersonalizeRequest(bike, profile, base, 'débutant', 'travail');

  expect(personalizeRequestSchema.safeParse(req).success).toBe(true);
  expect(JSON.stringify(req).length).toBeLessThan(15_000);
  expect(req.blocks.find((b) => b.key === 'warning')?.protected).toBe(true);
});

test('an AI plan becomes a rule the engine applies safely', () => {
  const aiRule = ruleSchema.parse(planToRule(plan, base));
  const { page, trace } = runRules([...rules, aiRule], facts);
  const ai = trace.find((t) => t.ruleId === 'ai-personalize');

  expect(page.blocks.find((b) => b.key === 'ai-pitch')?.region).toBe('main');
  expect(page.blocks.find((b) => b.key === 'lab-tests')).toBeUndefined();
  expect(page.blocks.find((b) => b.key === 'warning')).toBeDefined();
  expect(ai?.skipped).toEqual([
    'remove warning: "warning" is protected',
    'remove nope: no block "nope"',
  ]);
});

test('sections move whole, after the pinned summary', () => {
  const aiRule = ruleSchema.parse(planToRule(plan, base));
  const main = blocksIn(runRules([...rules, aiRule], facts).page, 'main').map(
    (b) => b.key,
  );

  expect(main.slice(0, 3)).toEqual(['ai-pitch', 'benefits', 'nav']);
  // workshop, then size, then the untouched sections in their old order.
  expect(main.slice(3)).toEqual([
    'workshop-heading',
    'maintenance',
    'size-heading',
    'size',
    'components-heading',
    'components',
    'safety-heading',
    'warning',
    'manual',
  ]);
});

test('hiding a heading hides its section, but never a protected one', () => {
  const hiding = { ...plan, hide: ['components-heading', 'safety-heading'] };
  const aiRule = ruleSchema.parse(planToRule(hiding, base));
  const keys = runRules([...rules, aiRule], facts).page.blocks.map(
    (b) => b.key,
  );

  expect(keys).not.toContain('components-heading');
  expect(keys).not.toContain('components');
  // The safety heading is protected and keeps its warning company.
  expect(keys).toEqual(expect.arrayContaining(['safety-heading', 'warning']));
  expect(keys).not.toContain('manual');
});

test('rejects plans that break the limits', () => {
  expect(
    aiPlanSchema.safeParse({ ...plan, hide: Array(20).fill('x') }).success,
  ).toBe(false);
  expect(
    aiPlanSchema.safeParse({
      ...plan,
      pitch: { ...plan.pitch, text: 'x'.repeat(5000) },
    }).success,
  ).toBe(false);
});

test('the offline plan is valid for every level', () => {
  for (const level of ['débutant', 'confirmé', 'expert'] as const) {
    const req = toPersonalizeRequest(bike, profile, base, level, '');
    expect(aiPlanSchema.safeParse(offlinePlan(req)).success).toBe(true);
  }
});
