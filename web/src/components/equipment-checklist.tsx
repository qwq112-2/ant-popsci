import { useState, useEffect } from 'react';

// Story 4.3: EquipmentChecklist — 5 步表单 (FR10 + UX-DR9 part 1)
// 数据驱动: 简化版 v1 直接 hardcode questions + 组合规则（避免 equipment-templates.json 复杂度）
// FR12: URL ?species= 预选 → 跳 Step 1 + 入侵种拒绝
// FR11 截图友好前置: **无 sticky 元素**（步骤切换在主区内）

type SpeciesType = 'camponotus' | 'polyrhachis' | 'myrmicinae' | 'messor' | 'other';
type NestType = 'gypsum' | 'acrylic' | 'tube' | 'wood';
type ForageType = 'connected' | 'separated' | 'none';
type ClimateType = 'passive' | 'humidifier' | 'heater';
type ToolLevel = 'essential' | 'advanced';

interface State {
  species_type?: SpeciesType;
  nest?: NestType;
  forage?: ForageType;
  climate?: ClimateType;
  tools?: ToolLevel;
}

interface Props {
  initialSpeciesSlug?: string;  // ?species= URL query
  initialSpeciesName?: string;  // 物种 zh_name
  isInvasive?: boolean;          // 入侵种拒绝
}

// 物种 slug 推断 species_type（v1 简化映射）
function inferSpeciesType(slug?: string): SpeciesType | undefined {
  if (!slug) return undefined;
  if (slug.startsWith('camponotus-')) return 'camponotus';
  if (slug.startsWith('polyrhachis-')) return 'polyrhachis';
  return undefined;
}

const STEPS = [
  { key: 'species_type', label: '物种类型' },
  { key: 'nest', label: '巢箱类型' },
  { key: 'forage', label: '觅食区' },
  { key: 'climate', label: '温湿控' },
  { key: 'tools', label: '工具' },
] as const;

const STORAGE_KEY = 'equipment_state';

export function EquipmentChecklist({ initialSpeciesSlug, initialSpeciesName, isInvasive }: Props) {
  // 入侵种拒绝（顶层 early return）
  if (isInvasive) {
    return (
      <div className="p-8 bg-blood-50 dark:bg-blood-950 border-2 border-blood-700 rounded-xl text-center">
        <p className="text-h3 font-semibold mb-3">⚠ 受管制入侵种</p>
        <p className="text-body mb-4">
          <strong>{initialSpeciesName || '该物种'}</strong> 是受管制入侵种，
          依据《生物安全法》<strong>禁止个人饲养</strong>，无法生成装备清单。
        </p>
        {initialSpeciesSlug && (
          <a href={`/species/${initialSpeciesSlug}`} className="text-vermillion-700 underline hover:text-vermillion-900">
            ← 返回物种页查看详情
          </a>
        )}
      </div>
    );
  }

  const inferredType = inferSpeciesType(initialSpeciesSlug);

  // 物种页跳来时跳过 Step 1，从 Step 2 开始
  const [stepIdx, setStepIdx] = useState(inferredType ? 1 : 0);
  const [state, setState] = useState<State>({ species_type: inferredType });
  const [hydrated, setHydrated] = useState(false);

  // mount 后从 sessionStorage / URL 恢复
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as State;
        if (!inferredType) setState(parsed);  // 物种页跳来时优先用预选，不读 storage
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, [inferredType]);

  // state 变化时存 sessionStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state, hydrated]);

  const currentStep = STEPS[stepIdx];
  const isLastStep = stepIdx === STEPS.length - 1;
  const canNext = state[currentStep.key] !== undefined;

  const handleChoice = (key: keyof State, value: string) => {
    setState((s) => ({ ...s, [key]: value }));
  };

  const handleNext = () => {
    if (isLastStep) {
      // 跳 result 页
      const params = new URLSearchParams();
      Object.entries(state).forEach(([k, v]) => {
        if (v) params.set(k, v as string);
      });
      if (initialSpeciesSlug) params.set('species', initialSpeciesSlug);
      window.location.href = `/tools/equipment/result?${params.toString()}`;
    } else {
      setStepIdx((i) => i + 1);
    }
  };

  const handlePrev = () => {
    if (stepIdx > (inferredType ? 1 : 0)) setStepIdx((i) => i - 1);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* 进度条 */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2 text-small">
          <span className="text-muted-foreground">第 {stepIdx + 1} / {STEPS.length} 步：{currentStep.label}</span>
          {initialSpeciesSlug && initialSpeciesName && (
            <span className="text-vermillion-700">来自 {initialSpeciesName} 物种页</span>
          )}
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-vermillion-700 transition-all duration-300"
            style={{ width: `${((stepIdx + 1) / STEPS.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* 当前步骤问题 */}
      <div className="bg-card border border-border rounded-xl p-6 mb-6">
        {currentStep.key === 'species_type' && (
          <fieldset>
            <legend className="text-h3 font-semibold mb-4">您打算饲养什么类型的蚂蚁？</legend>
            <div className="space-y-2">
              {([
                { v: 'camponotus', l: '弓背蚁属 Camponotus（推荐入门）' },
                { v: 'polyrhachis', l: '多刺蚁属 Polyrhachis' },
                { v: 'myrmicinae', l: '小型蚁亚科 Myrmicinae' },
                { v: 'messor', l: '收获蚁属 Messor' },
                { v: 'other', l: '其他/未确定' },
              ] as const).map((opt) => (
                <label key={opt.v} className="flex items-center gap-2 p-3 bg-muted rounded-lg cursor-pointer hover:bg-vermillion-50 dark:hover:bg-vermillion-950 transition-colors">
                  <input type="radio" name="species_type" value={opt.v} checked={state.species_type === opt.v} onChange={() => handleChoice('species_type', opt.v)} className="accent-vermillion-700" />
                  <span>{opt.l}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {currentStep.key === 'nest' && (
          <fieldset>
            <legend className="text-h3 font-semibold mb-4">您倾向哪种巢箱？</legend>
            <div className="space-y-2">
              {([
                { v: 'tube', l: '试管（强烈推荐起步）' },
                { v: 'gypsum', l: '石膏巢' },
                { v: 'acrylic', l: '亚克力巢' },
                { v: 'wood', l: '木质巢（仅特定种）' },
              ] as const).map((opt) => (
                <label key={opt.v} className="flex items-center gap-2 p-3 bg-muted rounded-lg cursor-pointer hover:bg-vermillion-50 dark:hover:bg-vermillion-950 transition-colors">
                  <input type="radio" name="nest" value={opt.v} checked={state.nest === opt.v} onChange={() => handleChoice('nest', opt.v)} className="accent-vermillion-700" />
                  <span>{opt.l}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {currentStep.key === 'forage' && (
          <fieldset>
            <legend className="text-h3 font-semibold mb-4">是否需要独立觅食区？</legend>
            <div className="space-y-2">
              {([
                { v: 'connected', l: '连体（巢与觅食区一体）' },
                { v: 'separated', l: '分体（巢 + 独立觅食盒，推荐）' },
                { v: 'none', l: '暂不需要（试管阶段）' },
              ] as const).map((opt) => (
                <label key={opt.v} className="flex items-center gap-2 p-3 bg-muted rounded-lg cursor-pointer hover:bg-vermillion-50 dark:hover:bg-vermillion-950 transition-colors">
                  <input type="radio" name="forage" value={opt.v} checked={state.forage === opt.v} onChange={() => handleChoice('forage', opt.v)} className="accent-vermillion-700" />
                  <span>{opt.l}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {currentStep.key === 'climate' && (
          <fieldset>
            <legend className="text-h3 font-semibold mb-4">温湿度控制方案？</legend>
            <div className="space-y-2">
              {([
                { v: 'passive', l: '被动（依赖室内环境，南方推荐）' },
                { v: 'humidifier', l: '主动加湿（北方干燥地区）' },
                { v: 'heater', l: '加热垫（冬季保温）' },
              ] as const).map((opt) => (
                <label key={opt.v} className="flex items-center gap-2 p-3 bg-muted rounded-lg cursor-pointer hover:bg-vermillion-50 dark:hover:bg-vermillion-950 transition-colors">
                  <input type="radio" name="climate" value={opt.v} checked={state.climate === opt.v} onChange={() => handleChoice('climate', opt.v)} className="accent-vermillion-700" />
                  <span>{opt.l}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {currentStep.key === 'tools' && (
          <fieldset>
            <legend className="text-h3 font-semibold mb-4">工具完整度？</legend>
            <div className="space-y-2">
              {([
                { v: 'essential', l: '必备（镊子 / 喂食器 / 喷壶 — 最低成本）' },
                { v: 'advanced', l: '进阶（含放大镜 / 数显温湿度计 / 隔离盒）' },
              ] as const).map((opt) => (
                <label key={opt.v} className="flex items-center gap-2 p-3 bg-muted rounded-lg cursor-pointer hover:bg-vermillion-50 dark:hover:bg-vermillion-950 transition-colors">
                  <input type="radio" name="tools" value={opt.v} checked={state.tools === opt.v} onChange={() => handleChoice('tools', opt.v)} className="accent-vermillion-700" />
                  <span>{opt.l}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      {/* 步骤导航 */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handlePrev}
          disabled={stepIdx <= (inferredType ? 1 : 0)}
          className="px-4 py-2 border border-border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:border-vermillion-500 transition-colors"
        >
          上一步
        </button>
        <button
          type="button"
          onClick={handleNext}
          disabled={!canNext}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-vermillion-800 transition-colors"
        >
          {isLastStep ? '生成清单 →' : '下一步'}
        </button>
      </div>
    </div>
  );
}
