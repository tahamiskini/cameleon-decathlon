import * as z from 'zod';

import { Product } from '@/types/api';

import { Ecosystem } from '../data/ecosystem';
import { ProductProfile } from '../lib/personality';

import {
  Block,
  BlockInput,
  PageSchema,
  blockSchema,
  pageSchema,
} from './page-schema';

// Rules are workflows over the page: when a condition on the facts holds,
// run operations on the page schema. Rules are plain JSON so they can be
// edited live in the Studio or proposed by an LLM.

export type Facts = {
  product: Product;
  profile: ProductProfile;
  // Accessories, terrains, second life, demo reviews (when known).
  ecosystem?: Ecosystem;
  // terrain: scenario id picked in "Sur le terrain" (?terrain=).
  context: { level: VisitorLevel; terrain?: string };
};

export const VISITOR_LEVELS = [
  'auto',
  'débutant',
  'confirmé',
  'expert',
] as const;
export type VisitorLevel = (typeof VISITOR_LEVELS)[number];

const comparison = z.object({
  fact: z.string(),
  op: z.enum([
    'exists',
    'missing',
    'eq',
    'neq',
    'gt',
    'gte',
    'lt',
    'lte',
    'in',
  ]),
  value: z.unknown().optional(),
});

export type Condition =
  | z.infer<typeof comparison>
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition };

const conditionSchema: z.ZodType<Condition> = z.lazy(() =>
  z.union([
    comparison,
    z.object({ all: z.array(conditionSchema) }),
    z.object({ any: z.array(conditionSchema) }),
    z.object({ not: conditionSchema }),
  ]),
);

const operationSchema = z.discriminatedUnion('op', [
  z.object({ op: z.literal('add'), block: blockSchema }),
  z.object({ op: z.literal('remove'), key: z.string() }),
  z.object({
    op: z.literal('update'),
    key: z.string(),
    patch: blockSchema
      .omit({ key: true, type: true, protected: true })
      .partial(),
  }),
  z.object({
    op: z.literal('template'),
    value: pageSchema.innerType().shape.template,
  }),
  z.object({ op: z.literal('tone'), value: pageSchema.innerType().shape.tone }),
]);

export const ruleSchema = z.object({
  id: z.string().min(1),
  description: z.string().default(''),
  // Lower runs first. Later rules see (and can override) earlier results.
  priority: z.number().default(100),
  enabled: z.boolean().default(true),
  when: conditionSchema.optional(),
  then: z.array(operationSchema).min(1),
});

export const rulesSchema = z.array(ruleSchema).superRefine((rules, ctx) => {
  const ids = new Set<string>();
  rules.forEach((r, i) => {
    if (ids.has(r.id)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [i, 'id'],
        message: `Duplicate rule id "${r.id}"`,
      });
    }
    ids.add(r.id);
  });
});

export type Rule = z.infer<typeof ruleSchema>;
export type RuleInput = z.input<typeof ruleSchema>;
export type Operation = z.infer<typeof operationSchema>;

export type TraceEntry = {
  ruleId: string;
  matched: boolean;
  applied: string[];
  skipped: string[];
};

const readFact = (facts: Facts, path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>(
      (obj, k) =>
        obj && typeof obj === 'object'
          ? (obj as Record<string, unknown>)[k]
          : undefined,
      facts,
    );

const isPresent = (v: unknown) =>
  v !== undefined &&
  v !== null &&
  v !== '' &&
  !(Array.isArray(v) && v.length === 0) &&
  !(typeof v === 'number' && Number.isNaN(v));

const toNumber = (v: unknown) => (typeof v === 'string' ? parseFloat(v) : v);

export const evaluate = (
  cond: Condition | undefined,
  facts: Facts,
): boolean => {
  if (!cond) return true;
  if ('all' in cond) return cond.all.every((c) => evaluate(c, facts));
  if ('any' in cond) return cond.any.some((c) => evaluate(c, facts));
  if ('not' in cond) return !evaluate(cond.not, facts);

  const actual = readFact(facts, cond.fact);
  const n = toNumber(actual);
  const v = toNumber(cond.value);
  switch (cond.op) {
    case 'exists':
      return isPresent(actual);
    case 'missing':
      return !isPresent(actual);
    case 'eq':
      return actual === cond.value;
    case 'neq':
      return actual !== cond.value;
    case 'in':
      return Array.isArray(cond.value) && cond.value.includes(actual);
    default: {
      // Numeric comparisons on a non-number never match (no NaN surprises).
      if (typeof n !== 'number' || typeof v !== 'number' || Number.isNaN(n)) {
        return false;
      }
      if (cond.op === 'gt') return n > v;
      if (cond.op === 'gte') return n >= v;
      if (cond.op === 'lt') return n < v;
      return n <= v;
    }
  }
};

const apply = (
  page: PageSchema,
  op: Operation,
): { page: PageSchema; error?: string } => {
  const existing = page.blocks.find((b) => 'key' in op && b.key === op.key);
  switch (op.op) {
    case 'add': {
      const current = page.blocks.find((b) => b.key === op.block.key);
      if (current?.protected) {
        return { page, error: `"${op.block.key}" is protected` };
      }
      // Adding an existing key replaces it: rules stay idempotent.
      return {
        page: {
          ...page,
          blocks: [
            ...page.blocks.filter((b) => b.key !== op.block.key),
            op.block,
          ],
        },
      };
    }
    case 'remove':
      if (!existing) return { page, error: `no block "${op.key}"` };
      if (existing.protected)
        return { page, error: `"${op.key}" is protected` };
      return {
        page: { ...page, blocks: page.blocks.filter((b) => b !== existing) },
      };
    case 'update': {
      if (!existing) return { page, error: `no block "${op.key}"` };
      const { settings, ...rest } = op.patch;
      const next: Block = {
        ...existing,
        ...rest,
        settings: { ...existing.settings, ...settings },
      };
      return {
        page: {
          ...page,
          blocks: page.blocks.map((b) => (b === existing ? next : b)),
        },
      };
    }
    case 'template':
      return { page: { ...page, template: op.value } };
    case 'tone':
      return { page: { ...page, tone: op.value } };
  }
};

const describe = (op: Operation) =>
  op.op === 'add'
    ? `add ${op.block.key}`
    : op.op === 'remove' || op.op === 'update'
      ? `${op.op} ${op.key}`
      : `${op.op} = ${op.value}`;

// Runs every enabled rule once, by priority. Rules never re-trigger each
// other, so there are no loops whatever the Studio or the AI writes.
export const runRules = (rules: Rule[], facts: Facts) => {
  let page: PageSchema = { template: 'split', tone: 'friendly', blocks: [] };
  const trace: TraceEntry[] = [];

  const ordered = [...rules]
    .filter((r) => r.enabled)
    .sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));

  for (const rule of ordered) {
    const matched = evaluate(rule.when, facts);
    const entry: TraceEntry = {
      ruleId: rule.id,
      matched,
      applied: [],
      skipped: [],
    };
    if (matched) {
      for (const op of rule.then) {
        const result = apply(page, op);
        page = result.page;
        if (result.error)
          entry.skipped.push(`${describe(op)}: ${result.error}`);
        else entry.applied.push(describe(op));
      }
    }
    trace.push(entry);
  }

  return { page: pageSchema.parse(page), trace };
};

export const block = (input: BlockInput): Block => blockSchema.parse(input);
