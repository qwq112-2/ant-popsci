/**
 * Story 7.2: 单图大小门禁 (NFR-P6 ≤ 200KB)
 *
 * 扫描 web/public/ 与 web/src/content/，对所有 .jpg/.png/.webp/.avif/.svg 图片
 * 检查文件大小 ≤ 200KB；超出报错并输出超出列表。
 *
 * v1 fixture 暂用 SVG 占位（站主"没有图片"决策），所以本脚本现在多数会跳过；
 * 未来站主上传真实物种照片后，本脚本将作为构建期门禁防止过大图片入库。
 */
import { readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');

const MAX_BYTES = 200 * 1024;
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
// 对 SVG 较宽松（v1 占位），单独阈值 50KB
const SVG_MAX_BYTES = 50 * 1024;

const SCAN_DIRS = [
  join(projectRoot, 'public'),
  join(projectRoot, 'src/content'),
];

interface Violation {
  path: string;
  bytes: number;
  limit: number;
}

function walk(dir: string, out: string[] = []): string[] {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const violations: Violation[] = [];
let scanned = 0;

for (const root of SCAN_DIRS) {
  const files = walk(root);
  for (const f of files) {
    const ext = extname(f).toLowerCase();
    const isSvg = ext === '.svg';
    const isImage = IMAGE_EXTS.has(ext) || isSvg;
    if (!isImage) continue;
    scanned++;
    const bytes = statSync(f).size;
    const limit = isSvg ? SVG_MAX_BYTES : MAX_BYTES;
    if (bytes > limit) {
      violations.push({ path: relative(projectRoot, f), bytes, limit });
    }
  }
}

if (violations.length > 0) {
  console.error(`✗ Story 7.2 单图大小门禁失败 (NFR-P6 ≤ 200KB / SVG ≤ 50KB):\n`);
  for (const v of violations) {
    console.error(
      `  ${v.path}: ${(v.bytes / 1024).toFixed(1)}KB (上限 ${(v.limit / 1024).toFixed(0)}KB)`,
    );
  }
  console.error(`\n共 ${violations.length} 张超限。请压缩或移除后重新构建。`);
  process.exit(1);
}

console.log(`✓ Story 7.2 单图大小门禁通过 (扫描 ${scanned} 张图，全部达标)`);
