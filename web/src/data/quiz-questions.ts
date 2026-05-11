// Story 5.3: Quiz 题库加载入口（构建期 Zod 校验）
import rawData from './quiz-questions.json';
import { quizQuestionsSchema, type QuizQuestion } from './schemas/quiz';

export const quizQuestions: QuizQuestion[] = quizQuestionsSchema.parse(rawData);
