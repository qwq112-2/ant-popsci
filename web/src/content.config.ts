import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Story 5.1: 长文 articles collection schema
// topic_tag 白名单（与未来 Story 5.3 Quiz 题库 topic_tag 联动）
const ARTICLE_TOPIC_TAGS = [
  '觅食',
  '婚飞',
  '种内冲突',
  '育幼',
  '信息素',
  '巢内分工',
  '其他',
] as const;

const articleSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1).max(200),
  cover: z.object({
    src: z.string().min(1),
    alt: z.string().min(1),
    source: z.enum(['original', 'licensed', 'cc', 'pd']),
    credit: z.string().min(1),
  }),
  publish_date: z.coerce.date(),
  topic_tags: z.array(z.enum(ARTICLE_TOPIC_TAGS as unknown as [string, ...string[]])).min(1),
  reading_time_min: z.number().int().min(1),
  related_species: z.array(z.string().min(1)).optional(),
  related_articles: z.array(z.string().min(1)).optional(),
  quiz_topic: z.enum(ARTICLE_TOPIC_TAGS as unknown as [string, ...string[]]).optional(),
  featured: z.boolean().optional(),
  citations: z.array(
    z.object({
      text: z.string().min(1),
      url: z.string().url().optional(),
    })
  ),
});

// ─────────────────────────────────────────────────────────────
// Astro v6 Content Layer API（v6 强制，不兼容旧 type: 'content'）
// 文件位置：src/content.config.ts（v5- 是 src/content/config.ts，v6 改了路径）
// ─────────────────────────────────────────────────────────────

const taxonomySchema = z.object({
  kingdom: z.string().min(1),     // 界，如 "动物界 Animalia"
  phylum: z.string().min(1),      // 门，如 "节肢动物门 Arthropoda"
  class: z.string().min(1),       // 纲，如 "昆虫纲 Insecta"
  order: z.string().min(1),       // 目，如 "膜翅目 Hymenoptera"
  family: z.string().min(1),      // 科，如 "蚁科 Formicidae"
  subfamily: z.string().min(1).optional(),  // 亚科（Story 3.6 多维筛选预留）
  genus: z.string().min(1),       // 属，如 "弓背蚁属 Camponotus"
  species: z.string().min(1),     // 种小名，如 "nicobarensis"
});

const imageSchema = z.object({
  src: z.string().min(1),         // 路径如 "/images/species/{slug}/dorsal.jpg"
  alt: z.string().min(1),         // 必填，FR34 a11y
  source: z.enum(['original', 'licensed', 'cc', 'pd']),  // FR28 内容追溯
  credit: z.string().min(1),      // 如 "宁子昂 / 2025-06 福建漳州"
  view: z.enum(['dorsal', 'lateral', 'head']).optional(),  // Story 2.3: SpeciesHero 三视图标记
  scale_mm: z.number().int().min(1).optional(),            // Story 2.3: 图中代表多少 mm（比例尺）
});

const keepingParamsSchema = z.object({
  mating_flight_months: z.array(z.number().int().min(1).max(12)).min(1),
  temperature: z.string().min(1),  // 如 "24-28°C"
  humidity: z.string().min(1),     // 如 "60-70%"
  diet: z.string().min(1),         // 如 "蜜露 + 面包虫 + 杂食"
  nest_type: z.string().min(1),    // 如 "石膏巢 / 亚克力巢 / 试管"
  difficulty: z.number().int().min(1).max(5),
  traps: z.array(z.string()),      // 新手陷阱（数组可空）
});

const dualLayerSchema = z.object({
  child: z.string().min(1),        // 儿童版正文（FR2）
  pro: z.string().min(1),          // 专业版正文
});

const externalResourceSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
  source_type: z.enum(['paper', 'blog', 'video', 'guide']),
  summary: z.string().min(1),
});

const citationSchema = z.object({
  text: z.string().min(1),
  url: z.string().url().optional(),
});

// ─────────────────────────────────────────────────────────────
// species 主 schema（含 8 必填 + 1 条件必填 + 反向守护 refine）
// ─────────────────────────────────────────────────────────────

const speciesSchema = z
  .object({
    zh_name: z.string().min(1),
    latin_name: z.string().min(1),
    taxonomy: taxonomySchema,
    morphology: z.array(z.string().min(1)).min(1),
    images: z.array(imageSchema).min(1),
    is_invasive: z.boolean(),
    keeping_params: keepingParamsSchema.optional(),  // 由 refine 守护条件必填
    size_comparison: z.object({                       // Story 2.3: 蚁后 vs 工蚁体型对比（mm）
      queen_mm: z.number().min(0.1),
      worker_mm: z.number().min(0.1),
    }).optional(),
    distribution: z.object({                          // Story 3.4: 中国省级分布
      provinces: z.array(z.string().min(1)).min(1),  // 至少 1 个省份
    }).optional(),
    quiz_topic: z.string().min(1).optional(),         // Story 5.3: 物种页底部 Quiz 触发的 topic_tag
    dual_layer: dualLayerSchema,
    external_resources: z.array(externalResourceSchema),  // 可空数组
    citations: z.array(citationSchema),                    // 可空数组（v1 不强制 ≥ 1）
  })
  .refine((data) => !(data.is_invasive && data.keeping_params), {
    message: '入侵种禁止填写 keeping_params（FR7 反向守护：入侵种不可饲养）',
    path: ['keeping_params'],
  })
  .refine((data) => data.is_invasive || data.keeping_params !== undefined, {
    message: '非入侵种必须填写 keeping_params（FR3 饲养参数表）',
    path: ['keeping_params'],
  })
  .refine((data) => !(data.is_invasive && data.size_comparison), {
    message: '入侵种禁止填写 size_comparison（FR7 反向守护：入侵种不展示体型对比）',
    path: ['size_comparison'],
  });

// ─────────────────────────────────────────────────────────────
// export collections（Astro v6 Content Layer：用 glob loader）
// ─────────────────────────────────────────────────────────────

// Story 2.1: species 主 schema 引用 quiz_topic（5.3 实施时加可选字段）
// 注意 species schema 也加 quiz_topic? 字段，让 5.3 物种页 Quiz 触发
const speciesSchemaWithQuizTopic = speciesSchema; // v1 简化：quiz_topic 用 article 端 related_species 反查，不强制 species 加字段

export const collections = {
  species: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/species' }),
    schema: speciesSchemaWithQuizTopic,
  }),
  articles: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
    schema: articleSchema,
  }),
};
