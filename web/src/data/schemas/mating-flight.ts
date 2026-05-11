import { z } from 'astro:content';

// Story 4.1: 婚飞日历数据 schema (FR37 + NFR Content Quality "婚飞数据须标注 source")
// 入侵种 species_slug 禁止写入此 JSON (FR7 一致性)

// 34 省级行政区白名单（与 Story 3.4 ProvinceMap 一致）
const PROVINCE_WHITELIST = [
  '北京', '天津', '河北', '山西', '内蒙古',
  '辽宁', '吉林', '黑龙江',
  '上海', '江苏', '浙江', '安徽', '福建', '江西', '山东', '台湾',
  '河南', '湖北', '湖南',
  '广东', '广西', '海南', '香港', '澳门',
  '重庆', '四川', '贵州', '云南', '西藏',
  '陕西', '甘肃', '青海', '宁夏', '新疆',
] as const;

// 入侵种黑名单（与 Story 2.1 fixture is_invasive=true 物种一致）
const INVASIVE_SPECIES_BLACKLIST = ['solenopsis-invicta'] as const;

export const matingFlightEntrySchema = z
  .object({
    species_slug: z.string().min(1),
    province: z.enum(PROVINCE_WHITELIST as unknown as [string, ...string[]]),
    months: z.array(z.number().int().min(1).max(12)).min(1),
    source: z.string().min(1),
    source_url: z.string().url().optional(),
    notes: z.string().optional(),
  })
  .refine((data) => !INVASIVE_SPECIES_BLACKLIST.includes(data.species_slug as typeof INVASIVE_SPECIES_BLACKLIST[number]), {
    message: '入侵种 species_slug 禁止写入婚飞日历（FR7 一致性 — 入侵种不可饲养，无婚飞数据展示需求）',
    path: ['species_slug'],
  });

export const matingFlightSchema = z.array(matingFlightEntrySchema);

// 用 ReturnType<typeof schema.parse> 推导（避开 Astro astro:content 暴露的 z 命名空间限制）
export type MatingFlightEntry = ReturnType<typeof matingFlightEntrySchema.parse>;
