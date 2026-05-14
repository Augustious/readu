# Active Context

## 当前任务
前端 demo 已完成第一版基础功能模块验证，当前优先级已切换为后端服务框架与数据库基础结构。下一阶段要求模拟数据以数据库 seed 为准，避免继续在前端沉淀业务 mock。

## 决策记录
- `projectBrief.md` 聚焦产品定位、目标用户、核心体验、MVP 范围、后续优化、非功能约束和路线图。
- 保留 PRD 中的关键业务概念：阅读卡片、分级内容、朗诵上传、AI 辅助、音频 Feed、Boba Coins、Boba Tea、收益结算。
- 简报采用 Memory Bank 风格，强调项目背景和方向，避免过多实现细节。
- 本轮设计采用移动 App 优先，默认技术方向为 Expo + React Native + TypeScript。
- 设计深度采用平衡版：Phase 1 详细到模块、实体、流程、界面状态和性能指标；Phase 2/3 只保留可扩展边界。
- 资产类逻辑以服务端事务和不可变账本为事实来源，客户端不得直接计算或改写钱包余额。
- 音频体验是核心性能路径，Feed 首条可播放延迟目标为 P75 小于 200ms。

## 当前文档状态
- `productContext.md`：已补齐用户画像、用户故事、验收标准、移动端信息架构、界面状态和业务词汇表。
- `systemPatterns.md`：已补齐系统边界、推荐架构、模块分层、领域模型、数据流、安全边界、缓存策略和扩展点。
- `performanceTargets.md`：已补齐启动、阅读、音频、录音、上传、Feed、钱包、缓存、监控和验收门槛。

## 当前执行状态
- 已新增 `executionPlan.md`，作为整体阶段、里程碑、优先级和开发节奏索引。
- 已新增 `frontendDemoPlan.md`，明确正式业务开发前的前端 demo 验证顺序。
- 已创建 `apps/mobile` Expo + React Native + TypeScript 工程。
- 已将 Expo App 名称调整为 `ReadU`，slug 调整为 `readu`。
- 已在 `apps/mobile/App.tsx` 启动首版单文件交互 demo，覆盖 Home、Reader、Recorder、Feed 和 Profile。
- 已按最新界面反馈优化 Home：Choose your level 简洁化，并新增 Han Characters 随机文学推荐模块。
- 已按最新界面反馈优化 Feed：内容标题作为主体，读者、时长、Like 作为同排标签信息。
- 本期界面已移除 Send Boba 和 Boba 内容，仅保留默认关闭的通用 commerce extension 配置作为后续扩展接口。
- 视觉方向已从 PostHog 式粗描边转向“让人快乐愉悦的阅读”：轻边框、柔和阴影、舒适留白、暖亮配色和简洁线条。
- Feed 进一步调整为接近 X 的信息流排版：标题和内容节选为主体，读者、Like、Play 在同一行轻量呈现。
- Home 再次调整：Today’s Card 去除无意义文字图标；Han Characters 移到 Choose your level 上方，每次只展示一条稳定精选，不再随机刷新。
- Choose your level 默认 Beginner，点击等级后展示对应含义。
- Feed 再次调整：Play 控件强化按钮感；点击 Feed 卡片进入详情页，可查看内容、播放，并看到该读者其他阅读内容。
- 后端基础技术选择：`apps/api` 使用 Hono + TypeScript + PostgreSQL，保持轻量 API 层和清晰 use-case/repository 边界。
- 当前开发数据库已切换到 Docker PostgreSQL，数据库名为 `readu`，连接地址为 `postgres://readu:readu@localhost:54322/readu`。
- 数据库查看界面已通过 Adminer 提供，访问地址为 `http://localhost:8082`。
- 当前模拟数据来源转为 `apps/api/sql/seed.sql`，前端不再保留 `mock.ts`。
- 已开始按计划执行开发，将 `App.tsx` 单文件 demo 拆分为可持续迭代的前端结构。
- 新增 `src/shared/types.ts`、`src/shared/theme.ts`、`src/data/staticConfig.ts`，集中管理类型、设计 token 和静态配置。
- 新增 `src/features/home`、`reader`、`recorder`、`feed`、`profile` 页面模块；`App.tsx` 现在只负责导航与状态编排。
- 拆分后 TypeScript 检查通过，本地 Expo Web 预览已重启并可访问 `http://localhost:8081`。
- 已新增 `apps/api` TypeScript API 服务，包含 health、reading card、Han Characters、Feed 和 reader recordings 读取接口。
- 已新增 PostgreSQL schema 与 seed 数据，覆盖 LiteraryWork、ReadingCard、VocabularyItem、User、Recording、Reaction。
- 已通过 API TypeScript 检查，并完成接口 smoke test：`/health`、`/reading-cards/today`、`/han-recommendation`、`/feed`、`/feed/:id`、`/readers/:id/recordings`。
- 已将 API 服务切换为 Docker PostgreSQL 数据源运行。
- 已新增移动端 API client，并将 Home、Reader、Recorder、Feed、Feed Detail 的业务内容切换到 `apps/api`。
- 移动端已具备基础 Loading、Empty、Error 和 Retry 状态；TypeScript 与 linter 检查通过。
- 已扩展录音链路数据库模型：AudioAsset、RecordingDraft、UploadSession，并将 Recording/Reaction 补齐上传关联与幂等字段。
- 已实现并验证后端写接口：创建上传会话、发布录音、点赞；重复点赞不会重复增加计数。
- 已将移动端 Recorder 发布流程和 Feed 点赞接入后端写接口；当前录音文件元数据仍为开发模拟值。
- 已按模块化计划完成第一批竖切：真实录音、TanStack Query 服务端状态、开发 StorageProvider、用户上下文、等级内容查询和 smoke test。
- Recorder 当前可通过 Expo Audio 录音、回放、重录，并使用真实录音文件元数据调用发布链路。
- Feed 和 Feed Detail 已由 TanStack Query 管理缓存、发布后刷新和点赞失效。
- Profile 已提供 dev user switcher，业务组件不再直接依赖硬编码演示用户。
- 内容学习模块已扩展到主题集合、按等级推荐、收藏和阅读进度；Home 展示 Collections，Reader 支持 Bookmark 和 Mark complete。
- 用户身份模块已由后端 `GET /users` 驱动，CurrentUserProvider 保留静态 fallback，`GET /session/me` 可按 `x-readu-user-id` 返回当前 dev session 用户。
- Cloudflare R2 已配置到本地忽略文件 `apps/api/.env`，`npm run storage:verify` 已验证签名 URL PUT 上传和 `readdit.ai` 公开访问。
- Recorder 发布链路已改为先 PUT 上传真实录音文件，再 complete 上传会话，最后 publish；后端 publish 会阻止未上传完成的录音发布。

- Android/iOS 部署配置已完成：`app.json` 设置 bundleIdentifier `ai.readdit.readu`、package `ai.readdit.readu`、麦克风权限、背景音频模式；`eas.json` 定义 development/preview/production 三个构建 profile；`apps/mobile/README.md` 覆盖完整部署流程。
- EAS 项目 ID 目前为占位符 `REPLACE_WITH_EAS_PROJECT_ID`，需在 Expo 账号绑定后运行 `eas project:init` 获取真实 ID 并替换。
- iOS App Store Connect 和 Android Google Play 提交凭据目前为占位符，需在正式发布前填写。
- Android 测试体验修复已重新收敛：上一轮标签/按钮补丁体验失败后，Home 删除 Collections、折叠 Level 选择、Today’s Card 与 Han Characters 均改为中文正文优先；Card 删除 `Mark complete` 和不可用 `AI sample`，只保留分类标签与轻量 Save；Recording 合并为紧凑单主按钮并确保本地录音播放前替换音频源；Feed/Detail 改为内容流层级，中文正文、读者、播放和热度信息分层展示。
- 当前开始逐模块细调，第一步聚焦 Home：顶部主文案改为 `Speak Chinese Loudly`，移除 Ink Sprites；首页去除 Reading Level；Today’s CARD 增加中英文标题并将 CTA 简化为 `Try it!`；Han Characters 改为文化卡片，不再跳转阅读，仅展示文学分类与中英文作品介绍。
- 第二步 Card 页面优化已完成：顶部 Save 改为收藏星标；Card 页面不展示 Today’s Card 标记；Recording 区简化为 Read/Listen、Finish/计时、Play/删除/Listen 三态；Play 本地录制时展示进度条；右滑 Card 会随机切换到不同阅读卡片并重置阅读/录音状态。
- 已检查并补齐标准朗读数据模型：新增 `demonstration_audios` 表并让 ReadingCard API 返回 `demonstrationAudio`；当前 seed 已有每张卡的 pending 元数据，真实可播放标准朗读 URL 后续应写入该表，避免继续把 Listen 与用户录音 `recordings` 混用。
- Card 第二步回归已修复：收藏星标视觉改为圆形主流收藏按钮；录音 Finish 不再只依赖 stop 后的 `recorder.uri`，改为状态事件与 stop 前后 URL 多路兜底，避免 Android/Expo Audio 下提示录音文件未创建。
- 录音文件链路已按 Expo SDK 54+ 重新整理：弃用 `FileSystem.getInfoAsync`，改用 `File` / `Directory` / `Paths`；录制完成后将源录音复制到 `Paths.cache/readu-recordings/`，后续 Play、上传和删除都围绕该稳定本地文件。
- Android 测试包对新版 `FileSystemFile.constructor` 报 `NoSuchMethodError`，录音文件链路已切到 `expo-file-system/legacy` 入口，避免新 File API 原生不匹配；注意不能从 `expo-file-system` 根入口调用 legacy 方法。
- Android 继续报 `FileSystemFile.constructor` / `NoClassDefFoundError` 后，移动端业务代码已彻底移除 `expo-file-system` 运行时导入；录音当前直接使用 Expo Audio 返回的本地 URI 播放，上传用 `fetch(file.uri).blob()` 兜底，删除仅清本地 UI 状态，避免当前 dev client 加载缺失的 FileSystem 原生类。
- 最新 Card 调整：Recording 区已去除 `Listen` 按钮和参考音频消费，初始态只保留 `Read`；Card API 不再聚合 `demonstrationAudio`，移动端类型也移除该字段。右滑随机切换卡片功能保留，通过 `/reading-cards/random?exclude=...` 覆盖不同 level。
- Feed 第三步优化已完成：Feed 列表和详情页移除 chars 统计，播放与点赞改为独立 icon 控件，likes 统计与 like 按钮分离；详情页 `Open Card` 简化为 `Try it!`，`More from {reader}` 卡片视觉与 Feed 列表保持一致。
- 录音删除链路已补齐：后端新增 `DELETE /recordings/:id` 软删除自己的已发布录音为 `hidden`；Feed 重新进入会刷新，删除后的录音不再出现在 `/feed`，详情页遇到 404 会提示音频已删除并等待用户手动返回 Feed。
- Feed 按钮视觉回归已修正：列表和详情页的 Play / Like 从大色块圆形按钮改为社交信息流常见的浅底 action pill；详情页自己的内容始终显示 `Try it!`，删除入口作为次级操作与主 CTA 并列。
- Feed 点赞与详情页权限布局已按最新规则收敛：Like 点击会立即切换为 `Liked` 并乐观更新 likes 计数；详情页自己的内容只显示 Listen + Manage/Delete，不显示 Like 或 Try it；非自己的内容显示 Listen + React/Like + Practice/Try it，不显示 Delete；删除后的提示页才提供 Try it 进入原卡片练习。
- Feed 交互再次收敛：新增取消点赞接口 `DELETE /recordings/:id/like`；列表和详情页 Like 都可二次点击取消且不会误进入详情；详情页移除 Listen/Manage 等分区标题，恢复 Instagram 式单行 action row，自己的内容显示 Play + Like + Delete，非自己的内容显示 Play + Like + Try it。
- Card 发布到 Feed 链路已补齐：Recorder 只有在本地录音完成且存在 `recorder.file` 时显示 `Publish`，未录音不显示发布入口；发布成功后重置本地录音状态并直接进入新录音的 Feed 详情页。`smoke:api` 已补充断言发布后的录音出现在 `/feed` 和 `/feed/:id`，且带有 `audioUrl`。

## 当前推进优先级
1. ✅ 内容学习深化已完成：收藏列表、阅读历史、集合详情页均已实现并通过 TypeScript 检查。
2. ✅ smoke:api 已通过：新接口（collections detail、bookmarks、reading history）均验证通过。
3. ✅ session 持久化已完成：`storage.ts`、`useUserPreferences`、`currentUserId` 持久化均已实现，TypeScript + linter 通过。
4. Boba/钱包前置设计：账本和资产事务模型（暂不恢复 UI）。
5. 工程质量：补充 CI 风格脚本，考虑 R2 测试对象清理策略。
