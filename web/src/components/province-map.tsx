import { useState } from 'react';

// Story 3.4: ProvinceMap — v1 简化版"省份按钮网格"
// 替代真 SVG 中国地图（避免 GeoJSON 数据 + v1 仅 3 物种地图视觉价值低）
// 未来 Phase 2 视觉升级时替换为真 SVG path 中国地图
// 34 省级行政区按地理大区分组（华北/东北/华东/华南/华中/西南/西北 + 直辖市 + 港澳台）

interface SpeciesEntry {
  id: string;
  zh_name: string;
  latin_name: string;
  is_invasive: boolean;
  provinces: string[];
}

interface Props {
  species: SpeciesEntry[];
}

const provinceGroups: Record<string, string[]> = {
  '华北': ['北京', '天津', '河北', '山西', '内蒙古'],
  '东北': ['辽宁', '吉林', '黑龙江'],
  '华东': ['上海', '江苏', '浙江', '安徽', '福建', '江西', '山东', '台湾'],
  '华中': ['河南', '湖北', '湖南'],
  '华南': ['广东', '广西', '海南', '香港', '澳门'],
  '西南': ['重庆', '四川', '贵州', '云南', '西藏'],
  '西北': ['陕西', '甘肃', '青海', '宁夏', '新疆'],
};

export function ProvinceMap({ species }: Props) {
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);

  // 计算每个省份的物种数
  const provinceCounts: Record<string, number> = {};
  species.forEach((s) => {
    s.provinces.forEach((p) => {
      provinceCounts[p] = (provinceCounts[p] || 0) + 1;
    });
  });

  const speciesInProvince = selectedProvince
    ? species.filter((s) => s.provinces.includes(selectedProvince))
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8">
      {/* 左：省份按钮网格 */}
      <div>
        <p className="text-small text-muted-foreground mb-4">
          v1 简化版（省份按钮代替真地图，未来 Phase 2 升级 SVG）。点击省份查看常见种。
        </p>
        {Object.entries(provinceGroups).map(([region, provinces]) => (
          <div key={region} className="mb-6">
            <h3 className="text-small font-medium text-muted-foreground mb-2">{region}</h3>
            <div className="flex flex-wrap gap-2">
              {provinces.map((p) => {
                const count = provinceCounts[p] || 0;
                const isSelected = selectedProvince === p;
                const hasSpecies = count > 0;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setSelectedProvince(isSelected ? null : p)}
                    aria-pressed={isSelected}
                    className={[
                      'px-3 py-1.5 text-small rounded-md border transition-all',
                      isSelected
                        ? 'bg-vermillion-700 text-white border-vermillion-700'
                        : hasSpecies
                          ? 'bg-card border-border hover:border-vermillion-500 hover:text-vermillion-700'
                          : 'bg-muted text-muted-foreground border-border opacity-60 cursor-not-allowed',
                    ].join(' ')}
                    disabled={!hasSpecies}
                    aria-label={
                      hasSpecies
                        ? `${p}（${count} 种常见蚁，${isSelected ? '已选中' : '点击查看'}）`
                        : `${p}（暂无物种数据）`
                    }
                  >
                    {p}
                    {hasSpecies && <span className="ml-1 text-xs opacity-75">{count}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 右：选中省份的物种列表（v1 简化为 link 列表，避免在 React 中重写 SpeciesCard） */}
      <div className="lg:sticky lg:top-20 lg:self-start">
        <h3 className="text-h2 font-semibold mb-4">
          {selectedProvince ? `${selectedProvince} · 常见种` : '选择省份'}
        </h3>
        {selectedProvince ? (
          speciesInProvince.length > 0 ? (
            <ul className="space-y-3">
              {speciesInProvince.map((s) => (
                <li key={s.id}>
                  <a
                    href={`/species/${s.id}`}
                    className="block p-3 bg-card border border-border rounded-lg hover:border-vermillion-500 hover:shadow-card-hover transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-medium">{s.zh_name}</div>
                        <div className="text-xs italic font-latin text-muted-foreground">{s.latin_name}</div>
                      </div>
                      {s.is_invasive && (
                        <span className="inline-block px-2 py-0.5 bg-blood-700 text-white text-xs font-medium rounded">入侵种</span>
                      )}
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-small text-muted-foreground">暂无该省常见种数据。</p>
          )
        ) : (
          <p className="text-small text-muted-foreground">点击左侧省份按钮，查看该省常见蚁种列表。</p>
        )}
      </div>
    </div>
  );
}
