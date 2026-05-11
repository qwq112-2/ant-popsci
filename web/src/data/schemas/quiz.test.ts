import { describe, expect, it } from 'vitest';
import { quizQuestionSchema } from './quiz';

describe('quizQuestionSchema', () => {
  const valid = {
    id: 'q-test-1',
    question: '测试题',
    options: ['A', 'B', 'C'],
    correct_index: 1,
    explanation: '答案是 B 因为...',
    topic_tag: '觅食',
    difficulty: 1,
  };

  it('parses a valid question', () => {
    const parsed = quizQuestionSchema.parse(valid);
    expect(parsed.id).toBe('q-test-1');
  });

  it('rejects correct_index out of options range', () => {
    expect(() =>
      quizQuestionSchema.parse({ ...valid, correct_index: 5 }),
    ).toThrow(/correct_index/);
  });

  it('rejects unknown topic_tag', () => {
    expect(() =>
      quizQuestionSchema.parse({ ...valid, topic_tag: '随便' }),
    ).toThrow();
  });

  it('rejects fewer than 2 options', () => {
    expect(() =>
      quizQuestionSchema.parse({ ...valid, options: ['only-one'] }),
    ).toThrow();
  });

  it('rejects difficulty outside 1-3', () => {
    expect(() =>
      quizQuestionSchema.parse({ ...valid, difficulty: 0 }),
    ).toThrow();
    expect(() =>
      quizQuestionSchema.parse({ ...valid, difficulty: 4 }),
    ).toThrow();
  });
});
