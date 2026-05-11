import { useState, useEffect, useMemo } from 'react';
import type { MatingFlightEntry } from '@/data/schemas/mating-flight';

// Story 4.2: MatingFlightCalendar — 省份 × 月份筛选 + SpeciesCard 网格
// FR8 + FR9 + UX-DR8

interface SpeciesMeta {
  id: string;
  zh_name: string;
  latin_name: string;
  difficulty: number | undefined;
}

interface Props {
  data: MatingFlightEntry[];
  speciesMeta: SpeciesMeta[];
  initialProvince?: string;
  highlightSpecies?: string;  // Story 4.5: 物种页跳来时高亮该物种
}

const PROVINCE_OPTIONS = [
  '广东', '广西', '福建', '海南', '云南',  // 华南（fixture 数据集中）
  '浙江', '江苏', '江西', '安徽', '上海', '台湾',
  '湖南', '湖北', '河南',
  '北京', '天津', '河北', '山西', '内蒙古',
  '辽宁', '吉林', '黑龙江',
  '重庆', '四川', '贵州', '西藏',
  '陕西', '甘肃', '青海', '宁夏', '新疆',
  '山东', '香港', '澳门',
];

const MONTH_NAMES = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

const COOKIE_NAME = 'mf_province';
const COOKIE_MAX_AGE = 30 * 24 * 60 * 60; // 30 天

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(^|;\\s*)${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : null;
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax`;
}

export function MatingFlightCalendar({ data, speciesMeta, initialProvince, highlightSpecies }: Props) {
  const currentMonth = new Date().getMonth() + 1;

  const [province, setProvince] = useState<string>(initialProvince || '');
  const [month, setMonth] = useState<number>(currentMonth);
  const [hydrated, setHydrated] = useState(false);

  // mount 后读 URL + cookie 恢复 state（v1 简化 — 仅初始化，不持续 sync URL）
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const urlProvince = params.get('province');
    const urlMonth = params.get('month');

    if (urlProvince) {
      setProvince(urlProvince);
    } else if (!initialProvince) {
      const cookieProvince = readCookie(COOKIE_NAME);
      if (cookieProvince) setProvince(cookieProvince);
    }

    if (urlMonth) {
      const m = parseInt(urlMonth, 10);
      if (m >= 1 && m <= 12) setMonth(m);
    }
    setHydrated(true);
  }, [initialProvince]);

  // 省份变化时写 cookie + 同步 URL
  useEffect(() => {
    if (!hydrated || !province) return;
    writeCookie(COOKIE_NAME, province);
    const params = new URLSearchParams(window.location.search);
    params.set('province', province);
    params.set('month', String(month));
    window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
  }, [province, month, hydrated]);

  // 计算结果
  const results = useMemo(() => {
    if (!province) return [];
    const matches = data.filter((e) => e.province === province && e.months.includes(month));
    return matches.map((e) => {
      const species = speciesMeta.find((s) => s.id === e.species_slug);
      return { entry: e, species };
    }).filter((r) => r.species !== undefined);
  }, [data, speciesMeta, province, month]);

  // Story 4.5: 高亮物种排在第一位
  const sortedResults = useMemo(() => {
    if (!highlightSpecies) return results;
    return [...results].sort((a, b) => {
      if (a.species?.id === highlightSpecies) return -1;
      if (b.species?.id === highlightSpecies) return 1;
      return 0;
    });
  }, [results, highlightSpecies]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
      {/* 左侧筛选 */}
      <aside className="lg:sticky lg:top-20 lg:self-start space-y-6">
        <div>
          <label className="block text-small font-medium mb-2" htmlFor="mf-province">
            省份
          </label>
          <select
            id="mf-province"
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            className="w-full px-3 py-2 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-vermillion-500"
          >
            <option value="">请选择省份</option>
            {PROVINCE_OPTIONS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-small font-medium">月份</span>
            <button
              type="button"
              onClick={() => setMonth(currentMonth)}
              className="text-xs text-vermillion-700 hover:text-vermillion-900 transition-colors"
            >
              本月（{currentMonth} 月）
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {MONTH_NAMES.map((name, i) => {
              const m = i + 1;
              const isActive = month === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonth(m)}
                  aria-pressed={isActive}
                  className={[
                    'px-2 py-2 text-small rounded-md border transition-all',
                    isActive
                      ? 'bg-vermillion-700 text-white border-vermillion-700'
                      : 'bg-card border-border hover:border-vermillion-500',
                  ].join(' ')}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* 右侧结果 */}
      <main>
        {!province ? (
          <p className="text-muted-foreground text-body py-12 text-center">请选择省份查看可抓种</p>
        ) : (
          <>
            {highlightSpecies && results.some((r) => r.species?.id === highlightSpecies) && (
              <div className="mb-6 p-4 bg-vermillion-50 dark:bg-vermillion-950 border border-vermillion-200 dark:border-vermillion-800 rounded-lg">
                <p className="text-small">
                  您来自 <strong>{speciesMeta.find(s => s.id === highlightSpecies)?.zh_name}</strong> 物种页
                  <a href={`/species/${highlightSpecies}`} className="ml-2 text-vermillion-700 underline">← 返回物种页</a>
                </p>
              </div>
            )}
            <h2 className="text-h2 font-semibold mb-6">
              {province} · {month} 月可抓种
              <span className="text-small text-muted-foreground font-normal ml-2">({results.length} 种)</span>
            </h2>
            {results.length === 0 ? (
              <p className="text-muted-foreground py-8">{province} {month} 月暂无可抓种数据，可尝试相邻月份。</p>
            ) : (
              <div className="space-y-4">
                {sortedResults.map(({ entry, species }) => (
                  <a
                    key={`${entry.species_slug}-${entry.province}`}
                    href={`/species/${species!.id}`}
                    className={[
                      'block p-4 bg-card border rounded-xl hover:shadow-card-hover transition-all',
                      species!.id === highlightSpecies
                        ? 'border-vermillion-500 ring-2 ring-vermillion-200 dark:ring-vermillion-900'
                        : 'border-border hover:border-vermillion-500',
                    ].join(' ')}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-h3 font-semibold mb-1">{species!.zh_name}</h3>
                        <p className="text-small font-latin italic text-muted-foreground mb-2">{species!.latin_name}</p>
                        <p className="text-xs text-muted-foreground">数据来源：{entry.source}</p>
                        {entry.notes && <p className="text-xs text-muted-foreground mt-1">{entry.notes}</p>}
                      </div>
                      {species!.difficulty !== undefined && (
                        <span className="text-xs px-2 py-1 bg-muted rounded-md whitespace-nowrap">
                          难度 {species!.difficulty}/5
                        </span>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
