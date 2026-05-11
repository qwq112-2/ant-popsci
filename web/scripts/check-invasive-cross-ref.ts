/**
 * Story 7.1: 入侵种清单 ↔ species collection 双向校验 (FR38)
 *
 * 跨 collection 校验不能在 content schema 内做（schema 只看单条），所以独立 prebuild 脚本。
 *
 * 校验规则：
 *  1. 所有 is_invasive=true 的 species 物种页，其 latin_name 必须在 invasive-species.json 列表
 *  2. 所有 invasive-species.json 列出的 latin_name 必须在 species collection 有对应物种页
 *
 * 任意一条违反 → exit code 1，构建 fail。
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');

interface InvasiveEntry {
  latin_name: string;
  chinese_name: string;
}

const invasiveListPath = join(projectRoot, 'src/data/invasive-species.json');
if (!existsSync(invasiveListPath)) {
  console.error(`✗ Missing ${invasiveListPath}`);
  process.exit(1);
}
const invasiveList: InvasiveEntry[] = JSON.parse(readFileSync(invasiveListPath, 'utf-8'));
const invasiveLatins = new Set(invasiveList.map((e) => e.latin_name));

const speciesDir = join(projectRoot, 'src/content/species');
const speciesFiles = readdirSync(speciesDir).filter((f) => f.endsWith('.md'));

interface SpeciesFrontmatter {
  latin_name: string;
  is_invasive: boolean;
  zh_name: string;
}

const speciesEntries: Array<{ slug: string; data: SpeciesFrontmatter }> = [];

for (const file of speciesFiles) {
  const raw = readFileSync(join(speciesDir, file), 'utf-8');
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!fmMatch) continue;
  const data = parseYaml(fmMatch[1]) as SpeciesFrontmatter;
  speciesEntries.push({ slug: file.replace(/\.md$/, ''), data });
}

const violations: string[] = [];

// 校验 1：is_invasive=true 物种 latin_name 必须在 invasive-species.json
for (const { slug, data } of speciesEntries) {
  if (data.is_invasive && !invasiveLatins.has(data.latin_name)) {
    violations.push(
      `[1] species/${slug}.md is_invasive=true 但 latin_name "${data.latin_name}" 不在 invasive-species.json 清单 — 添加到清单或改 is_invasive=false`,
    );
  }
}

// 校验 2：invasive-species.json 每条必须有对应 species 物种页
const speciesLatins = new Set(speciesEntries.map((s) => s.data.latin_name));
for (const entry of invasiveList) {
  if (!speciesLatins.has(entry.latin_name)) {
    violations.push(
      `[2] invasive-species.json 列出 "${entry.latin_name}" (${entry.chinese_name}) 但 species/ 下无对应物种页 — 添加物种页或从清单移除`,
    );
  }
}

if (violations.length > 0) {
  console.error('✗ Story 7.1 入侵种清单双向校验失败：\n');
  violations.forEach((v) => console.error(`  ${v}`));
  console.error(`\n共 ${violations.length} 项违规。请修复后重新构建。`);
  process.exit(1);
}

console.log(
  `✓ Story 7.1 入侵种清单双向校验通过 (${invasiveList.length} 条清单 × ${speciesEntries.filter((s) => s.data.is_invasive).length} 个 is_invasive=true 物种)`,
);
