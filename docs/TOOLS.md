# 52 个工具中文速查手册

> 数据来源：从本机 `@taptap/instant-games-open-mcp@1.24.16` 的 `dist/server.js` 中提取，
> 与 MCP 服务管理界面显示的 `52/52 个工具已启用` 一致。另有 15 个以 `_raw` 结尾的内部工具
> 不对客户端暴露，未计入。升级官方包后可执行 `npm run tools:sync` 重新核对。

**通用前置条件**：绝大多数业务工具要求先选定应用。标准流程是
`get_current_app_info` 确认上下文 → 若未选定则 `list_developers_and_apps` → `select_app`。
下表中标注「需选应用」的工具均遵循此规则。

---

## 1. 认证与环境（5）

| 工具 | 说明 |
| --- | --- |
| `check_environment` | 检查环境配置与登录状态（`TAPTAP_MCP_ENV`、signer 模式、MAC Token、Client ID） |
| `get_environment_switch_guide` | 返回 production / RND 环境切换的客户端配置指引 |
| `start_oauth_authorization` | 发起 OAuth 2.0 Device Code Flow，返回授权链接与二维码 |
| `complete_oauth_authorization` | 用户扫码确认后轮询授权结果并保存 token |
| `clear_auth_data` | 清除缓存的认证数据与应用选择，用于换号或 token 失效 |

## 2. 应用与开发者管理（8）

| 工具 | 说明 |
| --- | --- |
| `get_current_app_info` | 获取当前选定应用的 developer_id / app_id / miniapp_id 与名称（**建议第一步调用**） |
| `list_developers_and_apps` | 列出账号下的开发者与应用（含关卡游戏与非关卡游戏，大账号分页预览） |
| `select_app` | 选定开发者与应用，结果缓存给后续所有模块使用 |
| `create_developer` | 在 TapTap 平台创建新的未认证开发者身份 |
| `create_app` | 创建新应用/游戏，创建后自动选中，无需再调 `select_app` |
| `update_app_info` | 更新应用名称、品类、简介、图标、横幅、截图等资料 |
| `get_app_status` | 查询应用审核状态（已发布 / 审核中 / 被拒绝） |
| `upload_image` | 上传本地文件或 base64 图片到 TapTap，返回 URL（配合 `update_app_info`） |

## 3. 当前游戏 DC 数据（8，均需选应用）

| 工具 | 说明 |
| --- | --- |
| `get_current_app_store_overview` | 商店统计概览：曝光、下载、预约、下载请求趋势 |
| `get_current_app_review_overview` | 评价统计概览：评分、好/中/差评、评分趋势 |
| `get_current_app_community_overview` | 社区统计概览：帖子数、关注、浏览及趋势 |
| `get_current_app_store_snapshot` | 商店结果型快照 |
| `get_current_app_forum_contents` | 读取当前应用论坛内容，用于归纳社区话题 |
| `get_current_app_reviews` | 列出当前应用评价，点赞/回复前先据此确认目标 |
| `like_current_app_review` | 给指定评价点赞 |
| `reply_current_app_review` | 以官方身份回复评价（**回复内容必须先经用户确认**） |

## 4. 排行榜（5）

| 工具 | 说明 |
| --- | --- |
| `get_leaderboard_integration_guide` | 接入排行榜时**先读这个**：完整工作流，强调客户端无需装 SDK，直接用全局 `tap` 对象 |
| `create_leaderboard` | 创建排行榜（需选应用） |
| `list_leaderboards` | 列出排行榜（需选应用） |
| `publish_leaderboard` | 发布排行榜或设为白名单模式（需选应用） |
| `get_user_leaderboard_scores` | 获取用户排行榜分数（需要 MAC Token 认证） |

## 5. H5 游戏（3）

| 工具 | 说明 |
| --- | --- |
| `prepare_h5_upload` | 上传流程第 1 步：收集 H5 游戏信息 |
| `upload_h5_game` | 上传流程第 2 步：上传 H5 包；首次未设置横竖屏时会暂停并要求选择，提交后校验服务端方向 |
| `get_debug_feedbacks` | 拉取用户调试反馈并下载日志/截图 |

## 6. 分享模版（5）

| 工具 | 说明 |
| --- | --- |
| `get_share_integration_guide` | 接入分享时先读：服务端建模版 + 客户端 `tap.showShareboard` 完整工作流 |
| `create_share_template` | 创建分享模版，返回 `template_code`（需选应用） |
| `list_share_templates` | 分页列出分享模版及审核状态（0 待审核 / 1 已通过 / 2 已拒绝 / 3 异常，需选应用） |
| `get_share_template_info` | 查询指定模版信息与审核状态（需选应用） |
| `search_share_docs` | 按关键词搜索分享 API 文档 |

> 修改/删除分享模版需在 [TapTap 开发者中心](https://developer.taptap.cn) 操作，MCP 不支持。

## 7. 广告变现（3）

| 工具 | 说明 |
| --- | --- |
| `get_ads_integration_workflow` | 接入广告时先读：工作流入口，按产品范围自动分流 |
| `check_ads_status` | 第 2 步：查询服务端广告变现状态并缓存激励视频广告位（0 未开通 / 1 已生效 / 2 账号封禁，需选应用） |
| `get_ad_integration_guide` | 第 3 步：获取小游戏/H5 广告接入指南 |

## 8. 多人联机（13）

| 工具 | 说明 |
| --- | --- |
| `get_multiplayer_guide` | 多人联机主入口 |
| `get_code_template` | 获取 350+ 行的 `MultiplayerManager.js` 完整模板 |
| `get_api_event_table` | API 与事件的对应关系表（实现前必读） |
| `get_protocol_template` | 通信协议模板，保证双端一致 |
| `get_extended_apis` | 扩展 API 速查：createRoom / getRoomList / joinRoom / kickRoomPlayer / disconnect / updatePlayerCustomStatus |
| `get_player_id_guide` | Player ID 使用指南，处理 `fromPlayerId` / `playerId` / `id` 字段差异 |
| `get_sync_strategy` | 摇杆/WASD 与点击移动的同步策略（100ms 定时 + 变更检测） |
| `generate_local_guide` | 在项目根目录生成 `MULTIPLAYER_GUIDE.md`，便于跨会话保持上下文 |
| `get_api_data_structures` | 全部 API 返回值与事件回调的数据结构 |
| `generate_multiplayer_code` | 一键生成可直接保存的联机完整代码文件 |
| `diagnose_multiplayer_issues` | 诊断常见联机问题 |
| `check_multiplayer_code` | 部署前检查联机代码 |
| `get_debug_logger` | 获取屏幕日志/调试日志工具 |

## 9. 云存档（1）

| 工具 | 说明 |
| --- | --- |
| `get_cloud_save_integration_guide` | TapTap 小游戏 / H5 云存档完整接入工作流 |

## 10. 振动 API（1）

| 工具 | 说明 |
| --- | --- |
| `get_vibrate_integration_guide` | 振动 API 完整文档与接入指引（涉及振动/触觉反馈时先读） |

---

## 附：11 个 Resources

除工具外，服务端还通过 MCP Resources 暴露文档（可用 `docs://` URI 读取）：

- 排行榜：`docs://leaderboard/overview`、`get-manager`、`submit-scores`、`open`、`load-scores`、`load-player-score`、`load-centered-scores`
- 振动：`docs://vibrate/overview`、`api/vibrate-short`、`api/vibrate-long`、`patterns`

> 上游版本可能增减工具；请以 `npm run verify` 的 `tools/list` 结果与
> [官方仓库](https://github.com/taptap/instant-games-open-mcp) 为准。
