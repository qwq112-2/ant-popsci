import { useState, useEffect, useMemo } from 'react';

// Story 3.6: SpeciesGalleryFilters — 物种图鉴主页 4 维度筛选 React island
// 配合 SSR 输出的 [data-species-id/subfamily/difficulty/invasive/months] 卡片做 visibility filter

interface SpeciesEntry {
  id: string;
  zh_name: string;
  subfamily: string | undefined;
  difficulty: number | undefined;
  is_invasive: boolean;
  mating_flight_months: number[];
}

interface Props {
  species: SpeciesEntry[];
}

type InvasiveFilter = 'all' | 'non' | 'invasive';

export function SpeciesGalleryFilters({ species }: Props) {
  const [subfamilies, setSubfamilies] = useState<Set<string>>(new Set());
  const [difficulties, setDifficulties] = useState<Set<number>>(new Set());
  const [invasive, setInvasive] = useState<InvasiveFilter>('all');
  const [months, setMonths] = useState<Set<number>>(new Set());
  const [matchCount, setMatchCount] = useState(species.length);

  // 提取所有唯一 subfamily（按数量排序）
  const subfamilyOptions = useMemo(() => {
    const counts: Record<string, number> = {};
    species.forEach((s) => {
      if (s.subfamily) counts[s.subfamily] = (counts[s.subfamily] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [species]);

  const reset = () => {
    setSubfamilies(new Set());
    setDifficulties(new Set());
    setInvasive('all');
    setMonths(new Set());
  };

  const toggleSet = <T,>(set: Set<T>, value: T): Set<T> => {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    return next;
  };

  // 应用筛选 + DOM visibility
  useEffect(() => {
    let visible = 0;
    species.forEach((s) => {
      const el = document.querySelector<HTMLElement>(`[data-species-id="${s.id}"]`);
      if (!el) return;

      let pass = true;
      if (subfamilies.size > 0 && (!s.subfamily || !subfamilies.has(s.subfamily))) pass = false;
      if (difficulties.size > 0 && (s.difficulty === undefined || !difficulties.has(s.difficulty))) pass = false;
      if (invasive === 'non' && s.is_invasive) pass = false;
      if (invasive === 'invasive' && !s.is_invasive) pass = false;
      if (months.size > 0) {
        const matchMonth = s.mating_flight_months.some((m) => months.has(m));
        if (!matchMonth) pass = false;
      }

      if (pass) {
        el.classList.remove('hidden');
        visible++;
      } else {
        el.classList.add('hidden');
      }
    });
    setMatchCount(visible);
  }, [subfamilies, difficulties, invasive, months, species]);

  const hasActiveFilters = subfamilies.size > 0 || difficulties.size > 0 || invasive !== 'all' || months.size > 0;

  return (
    <aside className="lg:sticky lg:top-20 lg:self-start space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-h3 font-semibold">筛选</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={reset}
            className="text-small text-vermillion-700 hover:text-vermillion-900 transition-colors"
          >
            重置
          </button>
        )}
      </div>

      <p className="text-small text-muted-foreground">
        显示 <strong className="text-foreground">{matchCount}</strong> / {species.length} 个物种
      </p>

      {/* 亚科 */}
      {subfamilyOptions.length > 0 && (
        <fieldset>
          <legend className="text-small font-medium mb-2">亚科</legend>
          <div className="space-y-1.5">
            {subfamilyOptions.map(([sf, count]) => (
              <label key={sf} className="flex items-center gap-2 text-small cursor-pointer">
                <input
                  type="checkbox"
                  checked={subfamilies.has(sf)}
                  onChange={() => setSubfamilies((s) => toggleSet(s, sf))}
                  className="accent-vermillion-700"
                />
                <span>{sf}</span>
                <span className="text-xs text-muted-foreground ml-auto">{count}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {/* 难度 1-5 */}
      <fieldset>
        <legend className="text-small font-medium mb-2">难度</legend>
        <div className="space-y-1.5">
          {[1, 2, 3, 4, 5].map((d) => (
            <label key={d} className="flex items-center gap-2 text-small cursor-pointer">
              <input
                type="checkbox"
                checked={difficulties.has(d)}
                onChange={() => setDifficulties((s) => toggleSet(s, d))}
                className="accent-vermillion-700"
              />
              <span>{d} 星 ({d <= 2 ? '入门' : d === 3 ? '进阶' : '高难'})</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* 是否入侵种 */}
      <fieldset>
        <legend className="text-small font-medium mb-2">是否入侵种</legend>
        <div className="space-y-1.5">
          {(['all', 'non', 'invasive'] as InvasiveFilter[]).map((v) => (
            <label key={v} className="flex items-center gap-2 text-small cursor-pointer">
              <input
                type="radio"
                name="invasive"
                checked={invasive === v}
                onChange={() => setInvasive(v)}
                className="accent-vermillion-700"
              />
              <span>{v === 'all' ? '全部' : v === 'non' ? '仅可饲养' : '仅入侵种'}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* 婚飞月份 */}
      <fieldset>
        <legend className="text-small font-medium mb-2">婚飞月份</legend>
        <div className="grid grid-cols-6 gap-1.5">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMonths((s) => toggleSet(s, m))}
              aria-pressed={months.has(m)}
              className={[
                'px-2 py-1 text-xs rounded border transition-all',
                months.has(m)
                  ? 'bg-vermillion-700 text-white border-vermillion-700'
                  : 'bg-card border-border hover:border-vermillion-500',
              ].join(' ')}
            >
              {m}
            </button>
          ))}
        </div>
      </fieldset>
    </aside>
  );
}
