import { describe, expect, it } from 'vitest';
import { invasiveSpeciesEntrySchema } from './invasive-species';

describe('invasiveSpeciesEntrySchema', () => {
  const valid = {
    latin_name: 'Solenopsis invicta',
    chinese_name: '红火蚁',
    legal_basis: '《国家重点管理外来入侵物种名录（2023）》第一类',
    source_url: 'https://example.com/source',
    added_date: '2026-04-15',
    last_reviewed_date: '2026-05-11',
  };

  it('parses a valid entry', () => {
    expect(() => invasiveSpeciesEntrySchema.parse(valid)).not.toThrow();
  });

  it('rejects bad date format', () => {
    expect(() =>
      invasiveSpeciesEntrySchema.parse({ ...valid, added_date: '2026/04/15' }),
    ).toThrow();
    expect(() =>
      invasiveSpeciesEntrySchema.parse({ ...valid, added_date: 'today' }),
    ).toThrow();
  });

  it('rejects non-URL source_url', () => {
    expect(() =>
      invasiveSpeciesEntrySchema.parse({ ...valid, source_url: 'not-a-url' }),
    ).toThrow();
  });

  it('rejects empty required fields', () => {
    for (const field of ['latin_name', 'chinese_name', 'legal_basis'] as const) {
      expect(() =>
        invasiveSpeciesEntrySchema.parse({ ...valid, [field]: '' }),
      ).toThrow();
    }
  });
});
