import { z } from 'astro:content';

// Story 5.3: Quiz 题库 schema
// 7 topic_tag 与 article schema 对齐
const QUIZ_TOPIC_TAGS = ['觅食', '婚飞', '种内冲突', '育幼', '信息素', '巢内分工', '其他'] as const;

export const quizQuestionSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(5),
  correct_index: z.number().int().min(0),
  explanation: z.string().min(1),
  topic_tag: z.enum(QUIZ_TOPIC_TAGS as unknown as [string, ...string[]]),
  difficulty: z.number().int().min(1).max(3),
  related_to: z.object({
    species_slug: z.string().optional(),
    article_slug: z.string().optional(),
  }).optional(),
}).refine((q) => q.correct_index < q.options.length, {
  message: 'correct_index 超出 options 长度范围',
  path: ['correct_index'],
});

export const quizQuestionsSchema = z.array(quizQuestionSchema).min(1);

export type QuizQuestion = ReturnType<typeof quizQuestionSchema.parse>;
