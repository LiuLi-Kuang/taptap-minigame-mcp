import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const strict = process.argv.includes('--strict');
let failed = false;

const ok = (msg) => console.log(`[OK]   ${msg}`);
const bad = (msg) => { failed = true; console.log(`[FAIL] ${msg}`); };
const warn = (msg) => console.log(`[WARN] ${msg}`);

function versionAtLeast(current, min) {
  const a = current.split('.').map(Number);
  const b = min.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if ((a[i] || 0) > (b[i] || 0)) return true;
    if ((a[i] || 0) < (b[i] || 0)) return false;
  }
  return true;
}

console.log('== taptap-minigame-mcp 环境自检 ==\n');

// 1. Node 版本
const minNode = '18.14.1';
if (versionAtLeast(process.versions.node, minNode)) ok(`Node.js ${process.versions.node} (>= ${minNode})`);
else bad(`Node.js ${process.versions.node} 低于要求的 ${minNode}`);

// 2. 所有 JSON 配置可解析
const jsonFiles = [
  'package.json',
  'mcp.json.example',
  'data/tools.json',
  ...readdirSync(join(root, 'configs')).filter((f) => f.endsWith('.json')).map((f) => `configs/${f}`),
];
for (const rel of jsonFiles) {
  const p = join(root, rel);
  if (!existsSync(p)) { bad(`缺少 ${rel}`); continue; }
  try { JSON.parse(readFileSync(p, 'utf8')); ok(`JSON 合法: ${rel}`); }
  catch (e) { bad(`JSON 解析失败: ${rel} (${e.message})`); }
}

// 3. 官方包与 server.js
let serverPath = null;
let pkgVersion = null;
try {
  const pkgPath = require.resolve('@taptap/instant-games-open-mcp/package.json');
  pkgVersion = JSON.parse(readFileSync(pkgPath, 'utf8')).version;
  const candidate = join(dirname(pkgPath), 'dist', 'server.js');
  if (existsSync(candidate)) serverPath = candidate;
  ok(`官方包 @taptap/instant-games-open-mcp@${pkgVersion} 已安装`);
} catch {
  bad('未找到官方包，请执行 npm install');
}
if (serverPath) ok(`server.js: ${serverPath}`);
else bad('缺少 dist/server.js，安装可能不完整');

// 4. 工具清单数量
try {
  const data = JSON.parse(readFileSync(join(root, 'data/tools.json'), 'utf8'));
  const n = data.total ?? Object.keys(data.tools || {}).length;
  if (n === 52) ok(`data/tools.json 记录 ${n} 个工具`);
  else warn(`data/tools.json 记录 ${n} 个工具（期望 52），可执行 npm run tools:sync`);
} catch (e) { bad(`读取 data/tools.json 失败: ${e.message}`); }

// 5. 通过 stdio 与 MCP 服务真实握手，拉取 tools/list
async function handshake(path) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path], { stdio: ['pipe', 'pipe', 'pipe'] });
    let buf = '';
    let stderr = '';
    let done = false;
    const timer = setTimeout(() => finish(null, '握手超时（20s）'), 20000);

    const send = (method, params, id) => {
      const msg = { jsonrpc: '2.0', method };
      if (params !== undefined) msg.params = params;
      if (id !== undefined) msg.id = id;
      try { child.stdin.write(JSON.stringify(msg) + '\n'); } catch { /* ignore */ }
    };
    const finish = (names, reason) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { child.kill(); } catch { /* ignore */ }
      resolve({ names, reason, stderr: stderr.trim().slice(0, 400) });
    };

    child.stdout.on('data', (chunk) => {
      buf += chunk.toString();
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line) continue;
        let msg;
        try { msg = JSON.parse(line); } catch { continue; }
        if (msg.id === 1) {
          send('notifications/initialized');
          send('tools/list', {}, 2);
        } else if (msg.id === 2) {
          if (msg.error) finish(null, `tools/list 返回错误: ${msg.error.message || msg.error.code}`);
          else finish(Array.isArray(msg.result?.tools) ? msg.result.tools.map((t) => t.name) : [], null);
        }
      }
    });
    child.stderr.on('data', (d) => { stderr += d.toString(); });
    child.on('error', (e) => finish(null, `进程启动失败: ${e.message}`));
    child.on('exit', (code) => { if (!done) finish(null, `服务进程提前退出 (code ${code})`); });

    send('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'taptap-minigame-mcp-verify', version: '1.0.0' },
    }, 1);
  });
}

if (serverPath) {
  const result = await handshake(serverPath);
  if (result.names) {
    ok(`MCP 握手成功，tools/list 返回 ${result.names.length} 个工具`);
    console.log(`       示例: ${result.names.slice(0, 5).join(', ')}`);
    if (result.names.length !== 52) warn(`服务端返回 ${result.names.length} 个工具，与手册的 52 不一致`);
  } else {
    warn(`MCP 握手未完成: ${result.reason}`);
    if (result.stderr) console.log(`       stderr: ${result.stderr}`);
    if (strict) { bad('--strict 模式下握手失败视为错误'); }
  }
}

console.log('');
if (failed) {
  console.log('结果: 存在失败项，请按上面的 [FAIL] 提示修复。');
  process.exit(1);
}
console.log('结果: 静态检查全部通过' + (strict ? '（严格模式）' : '') + '。');
console.log('提示: 首次在 AI 客户端中使用时，仍需按 README 完成 OAuth 扫码授权。');
