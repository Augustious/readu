# Progress

## 2026-05-08
- 已根据 `PRD.md` 完善 `memory-bank/projectBrief.md`。
- 已同步 `memory-bank/activeContext.md`，记录项目简报的提炼范围与关键决策。
- 已完善 `memory-bank/productContext.md`，覆盖用户画像、核心场景、用户故事、验收标准、移动端界面结构和业务词汇表。
- 已完善 `memory-bank/systemPatterns.md`，覆盖移动优先架构、系统边界、领域模型、关键数据流、资产安全和 Phase 2/3 扩展点。
- 已完善 `memory-bank/performanceTargets.md`，覆盖音频、Feed、录音上传、缓存、后端扩展和监控指标。
- 已新增 `memory-bank/executionPlan.md`，记录整体执行阶段、里程碑、当前开发节奏和暂不推进范围。
- 已创建 `apps/mobile` Expo + React Native + TypeScript 基础工程。
- 已实现首版前端界面 demo，覆盖 Home、Card Reader、Recorder、Audio Feed、Profile 和早期 Boba Gift Sheet 原型。
- 已新增 `memory-bank/frontendDemoPlan.md`，明确前端 demo 的验证顺序、视觉方向和下一步拆分清单。
- 已通过 TypeScript 检查：`node ./node_modules/typescript/bin/tsc --noEmit`。
- 已根据界面反馈优化 Home：压缩 Choose your level 空间，新增 Han Characters 随机文学推荐模块。
- 已根据界面反馈优化 Feed：以内容标题为主体，读者、时长、Like 作为标识化信息同排展示。
- 已从本期界面中移除 Send Boba 和 Boba 内容，仅保留默认关闭的通用 commerce extension 配置。
- 已调整视觉风格：参考 Headspace 的暖亮配色、PostHog 的卡片化和标签化信息结构，并定义 ReadU 原创 Ink Sprites 文学小精灵组。
- 已再次调整视觉风格：放弃 PostHog 式粗描边，改为快乐愉悦、线条简洁舒适的阅读体验。
- 已再次调整 Feed：标题和内容节选为主体，读者、Like、Play 按钮同排展示，靠近 X 的信息流阅读结构。
- 已调整 Home：Han Characters 与 Choose your level 换位，Han Characters 改为单条稳定精选，去除无意义文字 icon。
- 已调整 Choose your level：默认 Beginner，点击等级展示对应说明。
- 已调整 Feed：Play 按钮更有按钮感；点击卡片进入详情页，展示内容、播放入口和读者其他阅读内容。
- 已执行前端结构固化第一步：将 `App.tsx` 从单文件 demo 拆分为 `src/shared`、`src/data` 和 `src/features` 模块。
- 已新增共享类型、主题 token 和 mock 数据文件，降低后续接入真实 API 时的迁移成本。
- 已将 Home、Reader、Recorder、Feed、Feed Detail、Profile 拆分为独立 feature screen。
- 已重启 Expo Web，本地预览继续运行在 `http://localhost:8081`。
- 已更新 `executionPlan.md`，将当前优先级调整为后端服务与数据库 seed 优先，前端后续接入 API。
- 已创建 `apps/api` Hono + TypeScript 服务框架，包含配置、数据库连接池、路由层和查询服务层。
- 已新增 PostgreSQL schema 与 seed 数据，覆盖文学作品、阅读卡片、词汇、用户、朗读和互动基础表。
- 已在本地 PostgreSQL 创建 `readu` 数据库，并执行 `npm run db:setup` 完成 schema 与 seed 初始化。
- 已实现基础读取接口：`GET /health`、`GET /reading-cards/today`、`GET /reading-cards/:id`、`GET /han-recommendation`、`GET /feed`、`GET /feed/:id`、`GET /readers/:id/recordings`。
- 已通过 `apps/api` TypeScript 检查：`npm run typecheck`。
- 已完成 API smoke test，核心接口均可从数据库返回数据。
- 已新增 Adminer 数据库查看界面配置：启动 Docker 后可访问 `http://localhost:8082` 检查 PostgreSQL 数据。
- 已修正数据库策略：本地 PostgreSQL 仅用于开发验证，`NODE_ENV=production` 必须显式提供托管 PostgreSQL 的 `DATABASE_URL`，不能默认连接本地库。
- 已启动 Docker PostgreSQL 与 Adminer：`readu-postgres` healthy，`readu-db-ui` 可通过 `http://localhost:8082` 访问。
- 已将 schema 与 seed 数据写入 Docker PostgreSQL：连接地址 `postgres://readu:readu@localhost:54322/readu`，基础表数据计数已核验。
- 已将 API 服务重启为 Docker PostgreSQL 数据源，避免继续读取 Homebrew 临时库。
- 已新增移动端轻量 API client：默认 Web/iOS 使用 `http://localhost:4000`，Android 模拟器使用 `http://10.0.2.2:4000`，也支持 `EXPO_PUBLIC_API_URL` 覆盖。
- 已将 Home、Reader、Recorder、Feed、Feed Detail 的业务内容接入 `apps/api`，不再依赖前端本地业务 mock。
- 已基于真实请求补齐基础 Loading、Empty、Error 和 Retry 状态。
- 已通过移动端 TypeScript 检查、API TypeScript 检查和 IDE linter 检查。
- 已将 `apps/mobile/src/data/mock.ts` 重命名为 `apps/mobile/src/data/staticConfig.ts`，明确该文件只承载导航、等级说明和扩展开关等静态配置。
- 已扩展数据库 schema：新增 `audio_assets`、`recording_drafts`、`upload_sessions`，并为 `recordings`、`reactions` 增加上传关联和幂等字段。
- 已实现录音写接口：`POST /recording-upload-sessions`、`POST /recordings/publish`、`POST /recordings/:id/like`。
- 已完成写接口 smoke test：创建上传会话、发布录音、点赞、重复点赞幂等均通过；重复点赞不会重复增加 `like_count`。
- 已修复 API watch 重启造成的 `EADDRINUSE` 端口冲突，并重新以 Docker PostgreSQL 数据源启动 API。
- 已通过最终 API TypeScript 检查、读接口回归和 IDE linter 检查。
- 已将移动端 Recorder 发布流程接入真实写接口：创建上传会话、发布录音，发布成功后进入 Feed Detail。
- 已将 Feed Like 按钮接入 `POST /recordings/:id/like`，点赞成功后刷新 Feed 列表。
- 已为移动端 API client 增加 POST 能力，并配置演示用户 `user-sora` 作为当前登录占位。
- 已通过移动端 TypeScript 检查、IDE linter 检查和点赞写接口回归。
- 已按模块化实施计划完成第 1 批核心能力：真实录音 adapter、服务端状态层、发布/点赞缓存失效、用户上下文、等级内容查询、开发 storage provider 和 smoke 脚本。
- 已安装移动端依赖：`expo-audio`、`expo-file-system`、`@tanstack/react-query`。
- 已新增 `useRecordingController`，Recorder 支持麦克风权限、真实录音、停止、回放、重录，并用录音文件元数据发布。
- 已引入 TanStack Query，统一 today card、Han recommendation、Feed、Feed Detail、按等级卡片查询、发布和点赞失效。
- 已建立 CurrentUserProvider 和 Profile 中的 dev user switcher，业务组件不再直接 import 演示用户。
- 已新增 StorageProvider 抽象，开发环境继续使用 `readu-dev-upload://`，生产环境未配置真实 provider 时会拒绝使用开发上传方案。
- 已新增根目录脚本和 `scripts/smoke-api.mjs`，支持一条命令验证 health、Feed、上传会话、发布和点赞。
- 已通过 API TypeScript、Mobile TypeScript、IDE linter、`npm run smoke:api` 和 Docker/API 健康检查。
- 已评估移动端 npm audit：4 个 moderate 来自 Expo 内部 `postcss` 链路，`npm audit fix --force` 会降级到 `expo@49.0.23`，暂不执行破坏性修复。
- 已继续推进对象存储模块：新增 Cloudflare R2 / S3-compatible 短期签名 URL provider，依赖 `@aws-sdk/client-s3` 和 `@aws-sdk/s3-request-presigner`。
- 已补充 R2/S3 环境变量示例：`STORAGE_PROVIDER`、`STORAGE_BUCKET`、`STORAGE_ENDPOINT`、`STORAGE_ACCESS_KEY_ID`、`STORAGE_SECRET_ACCESS_KEY`、`STORAGE_PUBLIC_BASE_URL`。
- 已验证开发环境仍可通过 `STORAGE_PROVIDER=dev` 跑通 `npm run smoke:api`；生产环境禁止继续使用开发上传 URL。
- 已收到 Cloudflare R2 非敏感配置：域名 `readdit.ai`、bucket `readdit`、Account ID `c88b915bb022697aa22d01cc053164ce`、S3 API endpoint `https://c88b915bb022697aa22d01cc053164ce.r2.cloudflarestorage.com`、public asset domain `readdit.ai`。
- 已将 R2 access key/secret 写入本地忽略文件 `apps/api/.env`，不写入 `.env.example`、README 或 Memory Bank。
- 已验证 R2 provider 可基于本地 `.env` 生成签名 URL，endpoint 和 public URL 均符合 `readdit.ai` 配置。
- 已新增 `npm run storage:verify`，并完成 R2 真实验证：短期签名 URL 可 PUT 上传验证对象，`readdit.ai` 可公开读回相同内容。
- 已将录音发布链路改为：创建 UploadSession -> PUT 上传文件 -> `POST /recording-upload-sessions/:id/complete` -> publish。
- 后端 publish 已校验 UploadSession、RecordingDraft、AudioAsset 状态，未完成上传不能发布。
- 移动端 Recorder 发布流程已在 publish 前 PUT 本地录音文件到签名 URL；dev placeholder URL 会跳过真实 PUT 以保留本地开发可用性。
- 根目录 `npm run smoke:api` 已覆盖 R2 真实 PUT 上传、complete、publish 和 like，验证通过。
- 已继续推进内容学习模块：新增 `content_collections`、`collection_cards`、`user_card_progress`、`user_card_bookmarks` 数据表和 seed 数据。
- 已新增内容学习 API：`GET /collections`、`GET /collections/:id/cards`、`POST /reading-cards/:id/progress`、`POST /reading-cards/:id/bookmark`。
- 已将移动端 Home 接入主题集合展示和等级推荐卡片，Reader 接入 Bookmark 与 Mark complete。
- 已通过内容学习 API smoke test、API TypeScript、Mobile TypeScript、根目录 `npm run smoke:api` 和 IDE linter。
- 已继续推进用户身份模块：新增 `GET /users` 与 `GET /session/me`，移动端 CurrentUserProvider 改为 API 用户列表驱动，并保留静态 fallback。
- 已通过 session API smoke test、API TypeScript、Mobile TypeScript、根目录 `npm run smoke:api` 和 IDE linter。

- 已新增移动端 Android/iOS 部署配置：`app.json` 补充 `bundleIdentifier`（iOS）、`package`（Android）、麦克风权限、背景音频模式、Splash 品牌暖白色 `#FFF9F0`。
- 已新增 `apps/mobile/eas.json`，定义 `development`（Simulator/APK）、`preview`（内测分发）、`production`（App Store/Play Store）三个构建 profile；`production` 使用 `autoIncrement` 自动递增版本号，Android 产物为 `.aab`。
- 已新增 `apps/mobile/.env.local` 示例，说明 Web/iOS/Android 模拟器/物理设备三种 API URL 配置方式；文件已被 `.gitignore` 的 `.env*.local` 规则覆盖。
- 已新增 `apps/mobile/README.md`，覆盖依赖安装、本地开发、物理设备调试、EAS Build、EAS Submit（iOS App Store & Android Play Store）、EAS Update OTA 热更新、权限说明和 `expo prebuild` 高级用法。
- 已将 `google-play-service-account.json` 和 `*.p8`（Apple 推送 key）加入 `.gitignore`，防止意外提交。

## 2026-05-09
- 已新增后端 API：`GET /collections/:id`（集合详情 + 卡片列表）、`GET /bookmarks`（用户收藏卡片列表）、`GET /reading-history`（用户阅读进度历史）。
- 已在 contentService 中新增 `getCollectionById`、`getBookmarks`、`getReadingHistory` 函数，使用 SlimCard（不含词汇表）减少读取开销。
- 已扩展移动端 `types.ts`：新增 `SlimReadingCard`、`ReadingHistoryItem`、`CollectionDetail` 类型。
- 已扩展移动端 `queries.ts`：新增 `useBookmarks`、`useReadingHistory`、`useCollectionDetail` hooks；`useToggleBookmark` 成功后自动失效 bookmarks 缓存；`apiGet` 支持传递 headers。
- 已新增 `apps/mobile/src/features/bookmarks/BookmarkListScreen.tsx`：展示当前用户收藏的卡片列表，可点击进入 Reader。
- 已新增 `apps/mobile/src/features/collections/CollectionDetailScreen.tsx`：展示集合 meta（主题标签、标题、描述、数量）+ 有序卡片列表，可点击进入 Reader。
- 已新增 `apps/mobile/src/features/profile/ReadingHistoryScreen.tsx`：展示已开始/已完成的卡片，附状态色点和最近阅读时间。
- 已更新 `ProfileScreen`：新增 Bookmarks / History 导航按钮（NavButton 组件）。
- 已更新 `HomeScreen`：Collections 列表改为可点击，点击进入 CollectionDetailScreen。
- 已更新 `App.tsx`：新增 `selectedCollectionId` 和 `profileView` 状态，连接所有新 screen 的导航逻辑；切换 tab 时自动重置子视图。
- 已通过 API TypeScript 检查（0 错误）和 Mobile TypeScript 检查（0 错误）。
- 已将新 API smoke 用例追加到 `scripts/smoke-api.mjs`：验证 collections 列表、collection detail、bookmarks 和 reading history。

## 2026-05-09（续）
- 已安装 `@react-native-async-storage/async-storage`（Expo SDK 54 兼容版）。
- 已新增 `apps/mobile/src/shared/storage.ts`：封装 `loadCurrentUserId`、`saveCurrentUserId`、`loadUserPreferences`、`saveUserPreferences` 四个带 try/catch 的安全读写函数；存储键统一通过常量管理，storage 失败不影响内存状态。
- 已更新 `session.tsx`：`CurrentUserProvider` 在挂载后从 AsyncStorage 恢复 `currentUserId`；`switchUser` 同步写入 storage；新增 `isRestored` 标志供消费方判断恢复状态。
- 已新增 `apps/mobile/src/shared/useUserPreferences.ts`：管理 `selectedLevel` 偏好，挂载时从 storage 读取，写入时同步存储，提供 `isRestored` 标志。
- 已更新 `HomeScreen`：`selectedLevel` 改用 `useUserPreferences` hook，等级选择跨 App 重启持久化。
- 已通过 Mobile TypeScript 检查（0 错误）和 linter 检查（0 错误）。

## 2026-05-13
- 已完成 Android 测试体验修复计划：底部导航从 Home/Reader/Record/Feed/Profile 调整为 Home/Card/Feed/Profile，并将录音练习合并到 Card 页面。
- 已优化 Home 首屏主路径：Today’s Card CTA 改为打开 Card，并展示难度、体裁和字符数标记，降低首次进入的理解成本。
- 已将 Card 页面标题从 Card Reader 改为 Card，并补齐难度、体裁、收藏状态和阅读进度标记。
- 已重构录音状态机：未录音时显示 `Start recording`，录音中同一主按钮变为 `Finish recording`；录制完成后显示 `Play recording`、`Delete recording` 和 `Publish to Feed`；录音中不再展示播放式进度条，只有回放时展示进度。
- 已新增移动端播放控制 hook `usePlaybackController`，Feed 列表与 Feed Detail 根据 `audioUrl` 播放真实音频；无音频的测试数据展示 `No audio in test data` 禁用态。
- 已让后端 Feed 查询返回 `recordings.audio_url`，并为 seed 中一条录音补充可播放测试音频 URL，方便 Android 验证播放链路。
- 已为 Android 底部系统三键导航增加底部避让距离，并同步增加内容底部 padding，降低底部导航被遮挡风险。
- 已通过验证：`npm run typecheck:mobile`、`npm run typecheck:api`、`npm run smoke:api`（首次 smoke 因沙箱 DNS 无法解析 R2 域名失败，使用 full_network 重跑后通过）和 IDE linter 检查。
- 根据严肃体验反馈完成二次修正：Home 删除 Collections 展示与请求，Level 收起为当前等级标记并点击展开选择，Today’s Card 和 Han Characters 均改为中文正文优先且 Han Characters 使用完整 ReadingCard 数据。
- Card 页面已移除 `Mark complete`、不可用 `AI sample`、`Save-ready` / `In progress` 等无效状态标签；顶部改为标题、作者/体裁 meta、少量分类标签和轻量 Save 操作。
- Recording 区域已取消第二个大阅读正文板块，收敛为 Card 内紧凑控制：一个主按钮在 `Record`、`Finish`、`Play recording` 之间切换，发布/丢弃降为轻量文本操作；本地播放前会显式替换 player source，确保录音文件可被验证。
- Feed 与 Feed Detail 已按主流内容流重新排序：读者信息、标题、中文正文、摘要、level/时长/likes/字符数 meta、独立播放按钮；无音频仅显示 `No audio`，不再展示长解释干扰内容流。
- 已移除 seed 中上一轮临时加入的 MDN 恐龙音频 URL，避免用错误素材伪验证中文朗读播放；播放验证回到真实录音上传后的 `audioUrl`。
- 二次修正后验证通过：`npm run typecheck:mobile`、`npm run typecheck:api`、`npm run smoke:api`（full_network）和 IDE linter 检查。
- 首页模块已开始按逐模块方式精调：顶部文案改为 `Speak Chinese Loudly`，移除右侧 Ink Sprites；首页移除整个 Reading Level 区块；Today’s CARD 增加中英文标题显示，CTA 缩小并改为 `Try it!`；Han Characters 改为非阅读入口的文化卡片，展示中英文标题、作者/时代、文学分类标签和中英文作品介绍，去除 `Open this Han Card`。
- 首页精调已通过 `npm run typecheck:mobile` 和 IDE linter 检查。

## 2026-05-14
- 已完成 Card 页面第二步优化：右上角收藏改为星标 icon；Card 页面去除 Today’s Card 标记；Recording 区简化为 Read/Listen 初始态、Finish/计时阅读态、Play/删除/Listen 回放态；删除录制后恢复初始态。
- 已补齐标准原文朗读的数据边界：新增 `demonstration_audios` 表，ReadingCard API 返回 `demonstrationAudio`，Listen 不再混用用户朗读 `recordings`；当前 seed 为每张卡写入 pending 元数据，等待真实标准朗读 URL 接入。
- 已新增 `GET /reading-cards/random?exclude=...`，Card 页面右滑后随机推送新卡片，覆盖不同 level，并重置阅读模式与录音状态。
- 已通过验证：`npm run typecheck:mobile`、`npm run typecheck:api`、`npm run db:setup`、`npm run smoke:api` 和 IDE linter 检查。首次 `db:setup` 在沙箱内因 `tsx` IPC pipe 权限失败，使用非沙箱重跑后通过。
- 已修复 Card 第二步回归问题：收藏星标改为更接近主流 App 的圆形收藏按钮视觉；录音 Finish 卡住问题已修复，`useRecordingController` 现在通过录音状态事件、stop 前缓存和 `RecorderState.url` 多路兜底获取录音文件 URI，并在 finishing 期间禁用按钮防止重复 stop。
- 回归验证通过：`npm run typecheck:mobile` 和 IDE linter 检查。
- 已再次重查录音文件链路：移除 deprecated `FileSystem.getInfoAsync`，改用 Expo FileSystem 新版 `File` / `Directory` / `Paths` API；录制结束后将源文件复制到 `Paths.cache/readu-recordings/`，Play、上传和删除都使用该稳定本地文件；删除录音会同步删除 cache 文件。
- 新录音链路验证通过：`npm run typecheck:mobile` 和 IDE linter 检查。真机仍需验证麦克风权限、录制、Finish、Play、删除的端到端行为。
- Android runtime 继续报 `FileSystemFile.constructor` / `NoSuchMethodError`，说明当前测试包原生 FileSystem 新 API 不可用；已将录音存储和上传切换到 `expo-file-system/legacy` 入口，避免根入口 deprecated 抛错和新版 `File` 构造器 native mismatch。
- legacy 兼容修正验证通过：`npm run typecheck:mobile` 和 IDE linter 检查。
- Android 继续报 `FileSystemFile.constructor` / `NoClassDefFoundError`，说明即使 legacy 入口也可能触发当前 dev client 中缺失的 FileSystem 原生类；已从移动端业务代码彻底移除 `expo-file-system` 导入。录音现在直接保留 Expo Audio 源 URI 用于 Play，上传改为 `fetch(file.uri).blob()` 后 PUT，删除只清 UI 状态；`apps/mobile/src` 搜索确认无 `expo-file-system`、`new File`、`new Directory`、`Paths` 残留。
- FileSystem-free 修正验证通过：`npm run typecheck:mobile` 和 IDE linter 检查。
- 已按最新要求移除 Card 页面 `Listen` 和参考音频消费：Recording 初始态只显示 `Read`；录音完成态只显示 `Play` 与删除；移动端 `ReadingCard` 类型移除 `demonstrationAudio`，API `contentService` 不再查询/聚合 `demonstration_audios`。
- 右滑随机切换卡片继续保留，仍通过 `/reading-cards/random?exclude=...` 随机推送不同 level 的卡片，并在切换时重置阅读模式和录音状态。
- 本轮验证通过：`npm run typecheck:mobile`、`npm run typecheck:api`、`npm run smoke:api`（沙箱 DNS 首次访问 R2 失败，full_network 重跑通过）和 IDE linter 检查。
- 已完成 Feed 第三步优化：Feed 列表和 Feed Detail 去除 chars 统计；likes 统计与 like 按钮分离；播放按钮与 like 按钮均改为主流圆形 icon 控件；详情页 `Open Card` 改为 `Try it!`；`More from {reader}` 的卡片样式调整为与 Feed 列表一致。
- 已补齐发布录音删除链路：新增 `DELETE /recordings/:id`，作者可将自己的已发布录音软删除为 `hidden`；移动端新增 `apiDelete`、`useDeleteRecording`，删除后移除 Feed 缓存并刷新；Feed 重新进入时强制 refetch，详情页遇到 404/NOT_FOUND 时提示音频已删除并等待用户手动返回 Feed。
- 删除链路已加入 `npm run smoke:api`：发布测试录音、点赞、删除、确认 `/feed` 不再返回、确认 `/feed/:id` 返回 404。
- 本轮验证通过：`npm run typecheck:mobile`、`npm run typecheck:api`、`npm run smoke:api`（full_network）和 IDE linter 检查。
- 已根据反馈修正 Feed 按钮视觉：列表和详情页的 Play / Like 不再使用突兀大圆色块，统一改为 Reddit/X/Discord 风格的轻量 action pill；详情页自己的内容固定展示 `Try it!`，`Delete audio` 只作为次级操作并列展示。
- 本轮回归验证通过：`npm run typecheck:mobile` 和 Feed 相关文件 IDE linter 检查。
- 已按最新规则修正 Feed 交互：列表与详情页 Like 点击会即时切换选中态并乐观更新 likes 计数，失败时回滚；详情页自己的内容只显示 Play/Listen 与简化 `Delete`，不显示 Like 或 Try it；非自己的内容显示 Like 与 Try it，且不显示 Delete；删除后的提示页提供 Try it 进入原卡片练习。
- 本轮回归验证通过：`npm run typecheck:mobile` 和 Feed 相关文件 IDE linter 检查。
- 已再次按反馈修正 Feed Like 与详情页布局：新增 `DELETE /recordings/:id/like` 取消点赞接口；移动端列表与详情页 Like 均支持二次点击取消，事件会拦截在按钮内，不会误触进入详情；详情页移除 Listen/React/Practice/Manage 分区标题，改为 Instagram 式单行 action row，自己的内容显示 Play + Like + Delete，非自己的内容显示 Play + Like + Try it。
- 本轮验证通过：`npm run typecheck:mobile`、`npm run typecheck:api`、`npm run smoke:api`（full_network，覆盖 like/unlike/delete）和 IDE linter 检查。
- 已修正 Card 发布到 Feed 的数据入口：`RecorderScreen` 接入 `usePublishRecording`，仅在录音完成且存在本地录音文件时展示 `Publish`，发布中禁用 Play/Publish/Delete；发布成功后重置录音状态并跳转到新发布的 Feed Detail，Feed 缓存由 publish mutation 写入并失效刷新。
- `smoke:api` 已补充发布后数据断言：发布结果必须包含 `audioUrl`，新录音必须出现在 `/feed`，且 `/feed/:id` 详情必须带 `audioUrl`；本轮验证通过 `npm run typecheck:mobile`、`npm run smoke:api`（full_network）和 IDE linter 检查。

## 待办
- 选择正式托管 PostgreSQL 方案，例如 Supabase、Neon、AWS RDS 或 GCP Cloud SQL，并为 staging/production 配置独立 `DATABASE_URL`。
- 将录音文件上传到真实对象存储，并在 publish 前校验上传状态，而不是只使用开发模拟 URL。
- 扩展内容学习模块的下一层：收藏列表页、阅读历史、主题集合详情页。
- 为后续 Boba/钱包恢复准备账本、礼物和交易模块。
- 在实现 P0 功能时同步添加埋点：音频首播延迟、上传成功率、Feed 翻页耗时和礼物赠送结果。

## 下一步工作计划
1. 配置真实 R2 凭据后，验证短期签名 URL 与真实文件上传。
2. 内容学习模块深化：新增收藏列表、阅读历史和主题集合详情页。
3. 用户身份模块深化：引入真实认证 provider 前，先补 session 持久化和用户偏好。
4. 工程质量模块深化：补充 CI 风格脚本、完整 smoke test、启动文档和依赖风险跟踪。
5. Boba/钱包前置设计：在恢复 UI 前先补账本和资产事务模型。
