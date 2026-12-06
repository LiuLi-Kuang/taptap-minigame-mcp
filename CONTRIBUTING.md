# 参与贡献

谢谢你有兴趣改进这个项目。这里只收录配置、文档与脚本，不收录 TapTap 官方服务端代码。

## 可以做什么

- 补充更多 AI 客户端的 MCP 配置模板（放到 `configs/`，并在 README 表格登记）
- 修正 `docs/TOOLS.md` 中工具的中文说明
- 补充 `docs/CONFIGURATION.md` 的排查经验
- 改进 `scripts/verify.mjs` / `scripts/sync-tools.mjs`
- 翻译 README

## 约定

1. 配置模板里的路径一律用占位符（如 `D:/your/path/...`），不要写本机真实路径。
2. 不要提交 token、`.env`、OAuth 凭证或任何账号数据。
3. 官方包版本统一在 `package.json`、`mcp.json.example`、`configs/` 中同步修改。
4. 改完工具相关内容后执行：
   ```bash
   npm install
   npm run tools:sync
   npm run verify
   ```
5. 提交前确认 `npm run verify` 的静态检查全部通过。

## 关于上游

工具行为、参数与服务端逻辑的问题请提到
[官方仓库](https://github.com/taptap/instant-games-open-mcp)；本仓库只处理接入配置与文档。
