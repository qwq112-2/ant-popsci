import { z } from 'astro/zod';

// Story 7.1: 入侵种清单单一数据源 schema (FR38)
// 双向校验在 web/scripts/check-invasive-cross-ref.ts (跨 collection 不能在 schema 内做)

export const invasiveSpeciesEntrySchema = z.object({
  latin_name: z.string().min(1),
  chinese_name: z.string().min(1),
  legal_basis: z.string().min(1),
  source_url: z.string().url(),
  added_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD'),
  last_reviewed_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD'),
});

export const invasiveSpeciesListSchema = z.array(invasiveSpeciesEntrySchema).min(1);

export type InvasiveSpeciesEntry = ReturnType<typeof invasiveSpeciesEntrySchema.parse>;
