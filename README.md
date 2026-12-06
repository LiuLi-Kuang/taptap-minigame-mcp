# taptap-minigame-mcp

> 正常情况下请优先使用 **TapTap 官方安装**；**仅当官方安装无法完成时**（网络受限、npx 拉包失败等），使用本项目提供的配置模板与本地运行方式可实现快速安装。附加内容：52 个工具中文手册、环境自检脚本。

![Node](https://img.shields.io/badge/node-%3E%3D18.14.1-339933?logo=node.js)
![Tools](https://img.shields.io/badge/MCP%20tools-52-2ea44f)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## 适用场景与附加说明

**首选：TapTap 官方安装。** `npx -y @taptap/instant-games-open-mcp` 或
`npm install -g @taptap/instant-games-open-mcp`，详见
[官方仓库](https://github.com/taptap/instant-games-open-mcp) 与
[npm 包页面](https://www.npmjs.com/package/@taptap/instant-games-open-mcp)。

**备用：官方安装不可用时的快速安装。** 当官方渠道无法访问、npx 拉包失败或网络受限时，
直接复制 `configs/` 中的客户端配置模板，用 Node 指向已安装的 `dist/server.js`，
即可快速完成 MCP 接入（见下方「方式二」）。**本项目仅用于无法正常在 TapTap 官方安装时使用，
不替代官方安装或官方文档。**

### 附加说明

- 本仓库 **不包含、也不复制** TapTap 官方 MCP 服务端的代码。核心能力来自官方 npm 包
  [`@taptap/instant-games-open-mcp`](https://www.npmjs.com/package/@taptap/instant-games-open-mcp)
  （版本 `1.24.16`，作者 TapTap Team，MIT 协议，
  [官方仓库](https://github.com/taptap/instant-games-open-mcp)）。
- 本项目只做「最后一公里」的第三方整理：

| 官方包已经提供 | 本仓库补充 |
| --- | --- |
| MCP 服务端、52 个工具、OAuth 认证 | 多种 AI 客户端可直接复制的配置模板 |
| 63 KB 的详细 README | 52 个工具按场景分类的中文速查手册 |
| npm / npx 安装方式 | 官方安装不可用时「固定版本 + 绝对路径」的本地启动方案 |
| 运行时代码 | `npm run verify` 一键自检 + `tools/list` 真实握手 |
| — | `npm run tools:sync` 从本地包重新提取工具清单 |

> 工具行为、参数与服务端问题请以上游官方文档为准；升级官方包后跑一次 `npm run tools:sync` 即可同步工具清单。

---

## 快速开始

### 前置要求

- Node.js **18.14.1+**
- npm / pnpm
- 一个 TapTap 开发者账号（首次使用需扫码授权）

### 方式一：官方安装（首选）

无需安装，AI 客户端直接拉起：

```bash
npm install          # 安装本仓库声明的官方包依赖（供自检脚本使用）
npm run verify       # 验证环境 + 与 MCP 服务握手，确认 52 个工具可见
```

然后把 [`mcp.json.example`](./mcp.json.example) 复制到你的客户端配置位置即可：

```json
{
  "mcpServers": {
    "taptap-minigame": {
      "command": "npx",
      "args": ["-y", "@taptap/instant-games-open-mcp@1.24.16"]
    }
  }
}
```

> 固定 `@1.24.16` 而不是 `latest`，可避免上游更新导致本机行为漂移；升级时改这一处即可。

### 方式二：本地快速安装（官方安装不可用时）

适合已经把包装到固定目录、不希望每次走 npx 缓存的场景：

```bash
npm install @taptap/instant-games-open-mcp@1.24.16
```

配置里用 `node` 直接指向 `dist/server.js`（见
[`configs/workbuddy.local.json`](./configs/workbuddy.local.json)）：

```json
{
  "mcpServers": {
    "taptap-minigame": {
      "command": "node",
      "args": ["D:/your/path/node_modules/@taptap/instant-games-open-mcp/dist/server.js"]
    }
  }
}
```

Windows 下请写 **正斜杠 `/`** 的绝对路径，不要写反斜杠或盘符开头的 `C:\` 形式（ESM 动态导入会报
`Received protocol 'c:'`）。

### 首次授权

配置完成后，让 AI 执行任意需要身份的操作（例如「查看我的应用」），MCP 会返回
OAuth 2.0 Device Code 的授权链接/二维码：

```
start_oauth_authorization  →  浏览器/手机扫码并确认
complete_oauth_authorization  →  token 自动落盘，后续无需重复授权
```

token 过期或需要换账号时调用 `clear_auth_data`。

---

## 客户端配置模板

| 客户端 | 配置文件 | 模板 |
| --- | --- | --- |
| WorkBuddy（npx） | `~/.workbuddy/mcp.json` | [`configs/workbuddy.mcp.json`](./configs/workbuddy.mcp.json) |
| WorkBuddy（本地绝对路径） | `~/.workbuddy/mcp.json` | [`configs/workbuddy.local.json`](./configs/workbuddy.local.json) |
| Claude Desktop | `claude_desktop_config.json` | [`configs/claude-desktop.json`](./configs/claude-desktop.json) |
| Cursor / Claude Code / VS Code | 项目根目录 `.mcp.json` | [`configs/cursor.mcp.json`](./configs/cursor.mcp.json) |
| 远程 SSE 服务 | 任意 MCP 客户端 | [`configs/sse-client.json`](./configs/sse-client.json) |

`TAPTAP_MCP_WORKSPACE_ROOT` 只对支持 `${workspaceFolder}` 的客户端（Cursor / VS Code）有意义，
用于让相对路径按项目根目录解析；不设置时相对路径基于用户 HOME，建议直接使用绝对路径。
完整说明见 [`docs/CONFIGURATION.md`](./docs/CONFIGURATION.md)。

---

## 52 个工具

从本机 `dist/server.js` 中提取的 **52 个对客户端暴露的工具**（另有 15 个 `_raw` 内部工具未计入），
与 MCP 服务管理界面显示的 `52/52` 一致。

| 分类 | 数量 | 典型场景 |
| --- | --- | --- |
| 认证与环境 | 5 | 扫码授权、切换 production / RND |
| 应用与开发者管理 | 8 | 列出/选择/创建应用、更新资料、上传图片 |
| 当前游戏 DC 数据 | 8 | 商店/评价/社区概览、论坛、点赞与官方回复 |
| 排行榜 | 5 | 接入指引、创建/发布、查询分数 |
| H5 游戏 | 3 | 上传包、拉取调试反馈 |
| 分享模版 | 5 | 创建/审核/查询模版、搜索分享文档 |
| 广告变现 | 3 | 广告接入工作流、状态检查、接入指引 |
| 多人联机 | 13 | 代码模板、协议表、同步策略、代码检查 |
| 云存档 | 1 | 云存档接入指引 |
| 振动 API | 1 | 振动接入指引 |

完整逐条说明见 [`docs/TOOLS.md`](./docs/TOOLS.md)，机器可读清单见
[`data/tools.json`](./data/tools.json)。

> 多数工具要求**先选定应用**：调用 `get_current_app_info` 确认，未选择时先用
> `list_developers_and_apps` + `select_app`。

---

## 自检脚本

```bash
npm run verify        # 检查 Node 版本、配置 JSON、官方包路径、工具清单，
                      # 并通过 stdio 真实握手 tools/list 打印工具数量
npm run verify -- --strict   # 握手失败也返回非零退出码（用于 CI）
npm run tools:sync    # 从本地已安装的官方包重新提取 52 个工具到 data/tools.json
```

`verify` 只依赖 Node 内置模块，不需要额外安装 MCP SDK。

---

## 目录结构

```
taptap-minigame-mcp/
├── README.md                   本文件
├── LICENSE                     MIT（含上游版权声明）
├── package.json                依赖官方包 + 自检脚本
├── mcp.json.example            通用 MCP 配置示例
├── configs/                    各客户端配置模板
├── data/tools.json             52 个工具的机器可读清单
├── docs/
│   ├── TOOLS.md                工具中文速查手册
│   └── CONFIGURATION.md        环境变量、传输模式、故障排查
├── scripts/
│   ├── verify.mjs              环境自检 + MCP 握手
│   └── sync-tools.mjs          从官方包提取工具清单
├── CONTRIBUTING.md
└── CHANGELOG.md
```

---

## 版权与致谢

- MCP 服务端、全部工具实现与文档归 **TapTap Team** 所有，采用 MIT 协议：
  <https://github.com/taptap/instant-games-open-mcp>
- 本仓库的配置模板、中文手册与脚本由仓库维护者整理，同样以 MIT 协议发布。
- 本仓库与 TapTap 官方无隶属关系，仅为第三方接入资料整理；如遇工具行为变更，请以上游文档为准。

## 参与贡献

欢迎补充更多客户端配置模板、翻译、勘误与排查经验，见
[`CONTRIBUTING.md`](./CONTRIBUTING.md)。

## License

[MIT](./LICENSE)
