import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

let pkgPath;
try {
  pkgPath = require.resolve('@taptap/instant-games-open-mcp/package.json');
} catch {
  console.error('[FAIL] 找不到 @taptap/instant-games-open-mcp，请先执行 npm install');
  process.exit(1);
}

const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
const serverPath = join(dirname(pkgPath), 'dist', 'server.js');
const source = readFileSync(serverPath, 'utf8');

/** 从 bundle 中扫描工具定义，返回 { name: descriptionFirstLine } */
function extract(src) {
  const out = {};
  const patterns = [
    /definition:[{]name:"([a-z0-9_]+)",description:/g,
    /[{]name:"([a-z0-9_]+)",description:/g,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(src)) !== null) {
      const name = m[1];
      const descStart = m.index + m[0].length;
      const end = src.indexOf(',inputSchema:', descStart);
      if (end < 0) continue;
      // 模块/资源对象也可能带 name+description，但它们的 inputSchema 相隔很远；
      // 工具定义的 description 与 inputSchema 紧邻，用长度过滤掉误报（如 {name:"share"}）。
      if (end - descStart > 4000) continue;
      let desc = src.slice(descStart, end).trim();
      if (desc.startsWith('`') || desc.startsWith('"') || desc.startsWith("'")) desc = desc.slice(1);
      desc = desc.split('\n')[0].replace(/\s+/g, ' ').trim().replace(/^[`"']+|[`"']+$/g, '').trim();
      if (!out[name]) out[name] = desc.slice(0, 300);
    }
  }
  // `_raw` 结尾的是 proxy 内部工具，不对客户端暴露
  return Object.fromEntries(Object.entries(out).filter(([n]) => !n.endsWith('_raw')));
}

const tools = extract(source);
const names = Object.keys(tools).sort();
const payload = {
  source: `@taptap/instant-games-open-mcp@${pkg.version}`,
  generatedBy: 'npm run tools:sync',
  total: names.length,
  tools: Object.fromEntries(names.map((n) => [n, tools[n]])),
};

const outDir = join(root, 'data');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'tools.json'), JSON.stringify(payload, null, 2) + '\n');

console.log(`[OK] 已提取 ${names.length} 个工具 -> data/tools.json`);
console.log(`[OK] 来源: ${payload.source}`);
if (names.length !== 52) {
  console.warn(`[WARN] 期望 52 个工具，实际 ${names.length} 个；上游可能已更新，请核对 docs/TOOLS.md`);
}
