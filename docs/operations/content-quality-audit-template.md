# Content Quality 验收审计（Story 7.5 / FR28 + NFR Content Quality 5 项）

> 站主使用：上线前复制为 `content-quality-audit-{YYYY-MM-DD}.md` 并填实测数据。

## 测试日期：____ / 测试人：____ / 站点版本（git hash）：____

## 5 项门禁

| # | 项目 | 阈值 | 实测 | 状态 |
|---|---|---|---|---|
| 1 | 物种核心参数错误率 | = 0（站主签字为准） | | |
| 2 | 入侵警示触发率 | = 100%（参考 invasive-trigger-test.md） | | |
| 3 | 图片来源可追溯（FR28） | 100% 字段非空 | | |
| 4 | 学术引用可溯源 | 物种 ≥ 1 / 长文 ≥ 2 + url 可访问 | | |
| 5 | 婚飞数据须标注 source | 100% source 字段非空 | | |

## 1. 物种核心参数交叉核对

| Slug | 中文名 | 学名 | 分类 | 婚飞月份 | 难度 | 核对源 | 是否一致 |
|---|---|---|---|---|---|---|---|
| camponotus-nicobarensis | 尼科巴弓背蚁 | Camponotus nicobarensis | | | | AntWeb | |
| polyrhachis-dives | 双齿多刺蚁 | Polyrhachis dives | | | | AntWiki | |
| solenopsis-invicta | 红火蚁 | Solenopsis invicta | | n/a | n/a | 农业农村部 | |
| linepithema-humile | 阿根廷蚁 | Linepithema humile | | n/a | n/a | IUCN GISD | |
| wasmannia-auropunctata | 小火蚁 | Wasmannia auropunctata | | n/a | n/a | IUCN GISD | |

**v1 实施定义**：以站主审核签字为准，未来若用户反馈发现错误为 P0 修复。

## 2. 入侵警示触发率

参考 `docs/operations/invasive-trigger-test.md` 跑一遍。3 物种 × A+B+C+D 全勾 = 100%。

## 3. 图片来源 FR28

```bash
# 物种 schema images[].source 字段全非空（schema 已守护，此处复检）
grep -A1 'images:' web/src/content/species/*.md | grep -E 'source:' | grep -cE 'source: \w+'
# 期望 = 总 image 条目数

# 长文 schema cover.source 字段全非空
grep -A4 'cover:' web/src/content/articles/*.md | grep -E 'source:' | wc -l
# 期望 = 长文数 (5)
```

## 4. 学术引用 FR28

```bash
# 每物种 ≥ 1 条 citations
for f in web/src/content/species/*.md; do
  count=$(awk '/^citations:/,/^---/' "$f" | grep -c '^  - text:')
  echo "$f: $count citations"
done

# 每长文 ≥ 2 条 citations
for f in web/src/content/articles/*.md; do
  count=$(awk '/^citations:/,/^---/' "$f" | grep -c '^  - text:')
  echo "$f: $count citations"
done
```

手测 url 可访问：抽样 5-10 个 citations[].url 实际打开。

## 5. 婚飞数据 source

```bash
# mating-flight.json 全部条目 source 字段非空（Zod schema 已守护，此处复检）
node --import tsx/esm -e "
  const data = require('./web/src/data/mating-flight.json');
  const empty = data.filter(d => !d.source);
  console.log(empty.length === 0 ? '✓ 全部条目 source 非空' : '✗ 缺 source: ' + empty.length);
"
```

## 通过判定

- ✅ 5 项门禁全过 + 站主签字 → 验收通过
- ❌ 任一项不通过 → 修复后重审

**站主签字**：____________________ 日期：____
