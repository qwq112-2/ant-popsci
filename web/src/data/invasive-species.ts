// Story 7.1: 入侵种清单加载入口（构建期 Zod 校验）
import rawData from './invasive-species.json';
import { invasiveSpeciesListSchema, type InvasiveSpeciesEntry } from './schemas/invasive-species';

export const invasiveSpecies: InvasiveSpeciesEntry[] = invasiveSpeciesListSchema.parse(rawData);

export const invasiveLatinNames = new Set(invasiveSpecies.map((s) => s.latin_name));
