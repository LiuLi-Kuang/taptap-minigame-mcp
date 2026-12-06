# 配置与排障指南

## 环境变量

| 变量 | 作用 | 建议 |
| --- | --- | --- |
| `TAPTAP_MCP_WORKSPACE_ROOT` | 相对路径的解析基准 | Cursor / VS Code 中设为 `${workspaceFolder}`；其余客户端建议直接用绝对路径 |
| `TAPTAP_MCP_TRANSPORT` | 传输模式：`stdio`（默认）/ `sse` / `http` | 本地 AI 客户端用默认 `stdio` |
| `TAPTAP_MCP_PORT` | SSE / HTTP 监听端口 | 默认 3000 |
| `TAPTAP_MCP_ENV` | 生产 / RND 环境切换 | 高级选项，用 `get_environment_switch_guide` 生成配置 |
| `TAPTAP_MCP_CLIENT_ID` | OAuth Client ID | 高级选项，通常由 OAuth 流程自动处理 |
| `TAPTAP_MCP_MAC_TOKEN` | 服务端签名 token | 高级选项，由授权流程写入，不要手工填写或提交到仓库 |

> 认证相关变量由 OAuth 2.0 Device Code Flow 自动管理，**不要把 token 写进 MCP 配置**，也不要提交 `.env`。

## 三种传输模式

### stdio（默认，推荐）

AI 客户端把 MCP 服务作为子进程拉起，通过标准输入输出通信。配置最简单，见
`configs/workbuddy.mcp.json`。

### SSE（远程 / 实时进度推送）

先在服务端启动：

```bash
# macOS / Linux / Git Bash
TAPTAP_MCP_TRANSPORT=sse TAPTAP_MCP_PORT=3000 npx @taptap/instant-games-open-mcp@1.24.16
```

```powershell
# PowerShell
$env:TAPTAP_MCP_TRANSPORT = "sse"; $env:TAPTAP_MCP_PORT = "3000"; npx @taptap/instant-games-open-mcp@1.24.16
```

```bat
:: Windows cmd
set TAPTAP_MCP_TRANSPORT=sse && set TAPTAP_MCP_PORT=3000 && npx @taptap/instant-games-open-mcp@1.24.16
```

客户端按 `configs/sse-client.json` 填写 URL。SSE 模式支持实时进度推送，适合长耗时任务。

### HTTP

兼容模式，适用于只支持 HTTP 传输的客户端，配置方式与 SSE 类似。

## OAuth 授权流程

1. 调用任意需要身份的工具，服务返回「需要授权」及二维码/链接。
2. 用浏览器或手机扫码并确认（`start_oauth_authorization`）。
3. 用户确认后调用 `complete_oauth_authorization`，token 自动保存。
4. 之后调用原工具即可成功。

换账号 / token 失效：`clear_auth_data` → 重新走上述流程。
排查登录状态：`check_environment`。

## 常见问题

| 现象 | 原因与处理 |
| --- | --- |
| Windows 报 `Received protocol 'c:'` | 旧版本 Windows ESM 路径兼容问题；升级官方包，或改用 `node` + 正斜杠绝对路径启动 |
| 工具数量不是 52 | 客户端缓存了旧的 `tools/list`；重启 MCP 服务/客户端。用 `npm run verify` 确认服务端实际返回数 |
| 相对路径指向了 HOME 目录 | 未设置 `TAPTAP_MCP_WORKSPACE_ROOT`；改用绝对路径 |
| `npx` 找不到 / 启动慢 | 用绝对路径方式（`configs/workbuddy.local.json`），或检查 Node 是否在 PATH |
| 提示「未选择应用」 | 先 `list_developers_and_apps` 再 `select_app`，多数业务工具都需要 |
| 官方包升级后手册不一致 | 执行 `npm run tools:sync` 重新提取清单，并核对 `docs/TOOLS.md` |

## 版本策略

本仓库把官方包固定在 `1.24.16`，保证配置模板与工具手册可复现。升级步骤：

1. 修改 `package.json`、`mcp.json.example` 与 `configs/` 中的版本号；
2. `npm install`；
3. `npm run tools:sync` 与 `npm run verify`；
4. 根据差异更新 `docs/TOOLS.md` 与 `CHANGELOG.md`。

## 安全提醒

- 不要把 OAuth token、MAC Token 或 Client Secret 写进任何配置文件或提交到 Git。
- 公开仓库中的路径示例一律使用占位符（如 `D:/your/path/...`）。
- 官方包的认证数据保存在本机用户目录，分享配置模板时不会带上凭证。
