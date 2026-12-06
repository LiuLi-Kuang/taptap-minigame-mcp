# Changelog

本项目使用语义化版本，记录配置模板、文档与脚本的变更。

## 1.0.1 - 2026-12-07

- 明确项目定位：正常情况下优先使用 TapTap 官方安装；本项目仅用于官方安装无法完成时实现快速安装
- README 增补「适用场景与附加说明」，保留上游版权与 MIT 声明

## 1.0.0 - 2026-12-06

首个版本，基于本机实际运行的 `@taptap/instant-games-open-mcp@1.24.16` 整理。

- 新增 5 份客户端配置模板：WorkBuddy（npx / 本地绝对路径）、Claude Desktop、
  Cursor / Claude Code / VS Code、SSE 远程
- 新增 52 个工具的中文分类速查手册 `docs/TOOLS.md`
- 新增配置与排障指南 `docs/CONFIGURATION.md`（环境变量、三种传输模式、OAuth、常见问题）
- 新增 `npm run tools:sync`：从本地官方包 bundle 提取工具清单到 `data/tools.json`
- 新增 `npm run verify`：Node 版本、JSON 配置、包路径、工具数量自检 + stdio 真实握手
- 明确上游版权与 MIT 协议声明，仓库不包含官方服务端源码
