import { Block } from '../../engine/page-schema';

export type BlockProps = { block: Block };

export const setting = <T>(block: Block, key: string, fallback: T): T =>
  (block.settings[key] as T | undefined) ?? fallback;
