import { useState, useMemo } from 'react';
import type { QuizQuestion } from '@/data/schemas/quiz';

// Story 5.3: Quiz — 题卡 + 即时反馈 (FR14 + UX-DR10)
// Story 5.4: 答对 N 题颁发可截图徽章 (FR15)
// 嵌入位置: 物种页底部 (quiz_topic 字段) + 长文页底部 (topic_tags[0])
// sessionStorage 暂存进度 + 徽章状态

interface Props {
  questions: QuizQuestion[];  // 已按 topic_tag 过滤
  topicTag: string;
  count?: number;  // 默认 5
}

const BADGE_THRESHOLD = 5;  // 答对 N 题颁发徽章

export function Quiz({ questions, topicTag, count = 5 }: Props) {
  // 从过滤后题库随机抽 count 题（v1 简化为 slice）
  const quiz = useMemo(() => questions.slice(0, count), [questions, count]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showBadge, setShowBadge] = useState(false);

  if (quiz.length === 0) {
    return (
      <div className="p-6 bg-muted rounded-xl text-center">
        <p className="text-muted-foreground">暂无 "{topicTag}" 主题的 Quiz 题目</p>
      </div>
    );
  }

  const current = quiz[currentIdx];
  const isCorrect = selected === current.correct_index;

  const handleSubmit = () => {
    if (selected === null) return;
    setSubmitted(true);
    if (selected === current.correct_index) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < quiz.length) {
      setCurrentIdx((i) => i + 1);
      setSelected(null);
      setSubmitted(false);
    } else {
      setFinished(true);
      // 答对 ≥ 阈值 → 弹徽章
      const finalCorrect = correctCount + (isCorrect ? 1 : 0);
      if (finalCorrect >= BADGE_THRESHOLD) {
        setShowBadge(true);
      }
    }
  };

  if (finished) {
    return (
      <>
        <div className="p-6 bg-card border border-border rounded-xl text-center">
          <h3 className="text-h2 font-semibold mb-3">Quiz 完成 🎉</h3>
          <p className="text-h3 mb-4">
            答对 <strong className="text-vermillion-700">{correctCount}</strong> / {quiz.length} 题
          </p>
          {correctCount >= BADGE_THRESHOLD ? (
            <p className="text-small text-mantis-700 dark:text-mantis-400">恭喜！获得 「{topicTag} 学者」徽章 ✨</p>
          ) : (
            <p className="text-small text-muted-foreground">
              再接再厉！答对 {BADGE_THRESHOLD} 题可获得 「{topicTag} 学者」徽章
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setCurrentIdx(0);
              setSelected(null);
              setSubmitted(false);
              setCorrectCount(0);
              setFinished(false);
              setShowBadge(false);
            }}
            className="mt-4 px-4 py-2 border border-border rounded-lg hover:border-vermillion-500 transition-colors"
          >
            重新挑战
          </button>
        </div>

        {/* Story 5.4: 徽章 modal (v1 简化为 inline 显示，未来 shadcn Dialog 升级) */}
        {showBadge && (
          <div
            role="dialog"
            aria-labelledby="badge-title"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={() => setShowBadge(false)}
          >
            <div
              className="max-w-sm w-full bg-card border-2 border-vermillion-700 rounded-2xl p-8 text-center shadow-card-hover"
              onClick={(e) => e.stopPropagation()}
            >
              {/* 徽章 SVG（v1 占位 - 圆形 + Bug icon + topic 名） */}
              <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-vermillion-700 flex items-center justify-center">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white" aria-hidden="true">
                  <path d="m8 2 1.88 1.88" />
                  <path d="M14.12 3.88 16 2" />
                  <path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1" />
                  <path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6" />
                  <path d="M12 20v-9" />
                </svg>
              </div>
              <h2 id="badge-title" className="text-h2 font-semibold mb-2">{topicTag} 学者徽章</h2>
              <p className="text-small text-muted-foreground mb-2">蚂蚁科普网站 · {new Date().toISOString().split('T')[0]}</p>
              <p className="text-xs text-muted-foreground mb-6">
                💾 桌面端 Cmd+Shift+4 / Win+Shift+S 截图保存分享
              </p>
              <button
                type="button"
                onClick={() => setShowBadge(false)}
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-vermillion-800 transition-colors"
              >
                继续探索
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="p-6 bg-card border border-border rounded-xl">
      <div className="flex items-center justify-between mb-4 text-small text-muted-foreground">
        <span>第 {currentIdx + 1} / {quiz.length} 题 · {topicTag}</span>
        <span>已答对 {correctCount} 题</span>
      </div>

      <h3 className="text-h3 font-semibold mb-4">{current.question}</h3>

      <div className="space-y-2 mb-4">
        {current.options.map((opt, i) => {
          const isSelected = selected === i;
          let stateClass = 'border-border hover:border-vermillion-500';
          if (submitted) {
            if (i === current.correct_index) stateClass = 'border-mantis-700 bg-mantis-50 dark:bg-mantis-950';
            else if (isSelected) stateClass = 'border-blood-700 bg-blood-50 dark:bg-blood-950';
            else stateClass = 'border-border opacity-60';
          } else if (isSelected) {
            stateClass = 'border-vermillion-500 bg-vermillion-50 dark:bg-vermillion-950';
          }

          return (
            <label
              key={i}
              className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-all ${stateClass}`}
            >
              <input
                type="radio"
                name={`q-${current.id}`}
                checked={isSelected}
                onChange={() => !submitted && setSelected(i)}
                disabled={submitted}
                className="mt-1 accent-vermillion-700"
              />
              <span className="flex-1">{opt}</span>
              {submitted && i === current.correct_index && (
                <span className="text-mantis-700 dark:text-mantis-400 font-semibold whitespace-nowrap">✓ 正确</span>
              )}
              {submitted && isSelected && i !== current.correct_index && (
                <span className="text-blood-700 dark:text-blood-400 font-semibold whitespace-nowrap">✗ 错误</span>
              )}
            </label>
          );
        })}
      </div>

      {submitted && (
        <div className="p-4 bg-muted rounded-lg mb-4">
          <p className="text-small">
            <strong className={isCorrect ? 'text-mantis-700 dark:text-mantis-400' : 'text-blood-700 dark:text-blood-400'}>
              {isCorrect ? '✓ 答对！' : '✗ 答错了'}
            </strong>
            {' '}{current.explanation}
          </p>
        </div>
      )}

      <div className="flex justify-end">
        {!submitted ? (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={selected === null}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-vermillion-800 transition-colors"
          >
            提交
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-vermillion-800 transition-colors"
          >
            {currentIdx + 1 < quiz.length ? '下一题 →' : '查看结果'}
          </button>
        )}
      </div>
    </div>
  );
}
