# System Patterns

## 架构定位
ReadU 当前处于产品与系统设计阶段，尚无代码骨架。默认技术方向以移动 App 优先，建议采用 Expo + React Native + TypeScript 构建客户端；服务端采用类型安全 API 层、Postgres、对象存储和后台任务队列。架构目标是先支撑 Phase 1 的卡片阅读、录音上传、音频 Feed、点赞和 Boba Tea 赠送，同时为 Phase 2/3 的 AI 评测、词典、策展、勋章和实时语音房预留边界。

## 系统边界

### Client App
- 负责移动端导航、阅读体验、录音交互、音频播放、Feed 展示和礼物确认。
- 可以缓存公开内容和本地录音草稿。
- 不负责计算钱包余额、收益金额、礼物结算或反作弊判断。

### API Layer
- 负责认证、请求校验、权限控制、限流、错误规范化和响应聚合。
- 对客户端提供面向场景的接口，避免客户端拼装复杂业务流程。
- 所有资产类写操作必须经过服务端事务。

### Domain Services
- Content Service：管理文学作品、阅读卡片、难度、标签、词汇和文化背景。
- Reading Service：管理用户阅读进度、模式偏好和收藏。
- Recording Service：管理录音上传、音频元数据、转码状态和发布状态。
- Social Service：管理 Feed、点赞、评论、收藏和内容可见性。
- Economy Service：管理 Boba Coins、Boba Tea、钱包、账本和收益结算。
- User Service：管理用户资料、语言偏好、学习等级和权限。

### External Providers
- Object Storage：保存原始音频、转码音频和 AI 示范音频。
- AI Speech Provider：Phase 2 用于发音准确度和流畅度评测。
- Dictionary Provider：Phase 2 用于词语释义、拼音和例句。
- Payment Provider：未来用于充值、提现和法币结算。
- Notification Provider：未来用于点赞、评论、礼物和挑战通知。

## 推荐技术架构

### 客户端
- Expo + React Native：优先支持 iOS 和 Android，降低早期跨平台成本。
- TypeScript strict mode：核心实体和 API 响应必须强类型。
- Expo Router 或 React Navigation：承载 Home、Reader、Recorder、Feed、Profile 等主路径。
- TanStack Query 或同类数据层：管理服务端状态、缓存、重试和失效。
- Zustand 或轻量 store：仅保存本地 UI 状态，例如当前阅读模式、录音控制态和播放器态。
- Expo AV / Audio APIs：处理录音、回放和播放；需要抽象为可替换的 audio adapter。

### 服务端
- TypeScript API 层：可选 tRPC、NestJS、Hono 或 Next.js Route Handlers，但必须保持类型安全和清晰用例边界。
- Postgres：保存用户、卡片、录音元数据、社交互动、钱包和账本。
- Object Storage：保存音频文件，数据库只保存 URL、时长、格式、大小和转码状态。
- Queue / Worker：处理音频转码、AI 评测、通知、收益结算和反作弊分析。
- Admin CMS：后台动态管理文学卡片、标签、难度、示范音频和推荐位。

### 当前后端实现
- `apps/api` 采用 Hono + TypeScript + PostgreSQL，先实现轻量读取 API，避免在移动端继续沉淀业务 mock 数据。
- 数据库初始化由 `apps/api/sql/schema.sql` 和 `apps/api/sql/seed.sql` 管理，当前 seed 覆盖 Home、Reader、Feed 和 Feed Detail 所需模拟数据。
- 本地 API 在非 production 环境可临时连接 `postgres://localhost:5432/readu`；staging/production 必须使用托管 PostgreSQL 并显式设置 `DATABASE_URL`。
- 团队开发环境可通过根目录 `docker-compose.yml` 启动 `postgres:16-alpine` 和 Adminer 数据库查看界面，Adminer 默认访问地址为 `http://localhost:8082`。
- 当前读接口：`/reading-cards/today`、`/reading-cards/:id`、`/han-recommendation`、`/feed`、`/feed/:id`、`/readers/:id/recordings`。
- 标准朗读元数据 `demonstration_audios` 已暂时从 Card API 聚合中撤出；当前 Card 练习主路径只保留用户主动 `Read` 录制，不展示官方/AI 参考朗读。
- 当前 Card 推荐接口新增 `/reading-cards/random?exclude=...`，用于客户端右滑随机切换卡片，随机范围覆盖所有已发布 seed 卡片和不同 level。
- 当前写接口：`POST /recording-upload-sessions` 创建上传会话和草稿，`POST /recordings/publish` 发布录音，`POST /recordings/:id/like` 点赞，`DELETE /recordings/:id` 将自己的已发布录音软删除为 `hidden`。
- 录音发布链路已具备基础服务端事务边界：UploadSession、RecordingDraft、AudioAsset 和 Recording 状态在同一事务中更新。
- 点赞接口依赖数据库唯一约束实现幂等，重复点赞不会重复增加 `like_count`。
- 对象存储已抽象为 StorageProvider，开发环境使用 `readu-dev-upload://`，并已支持 Cloudflare R2 / S3-compatible 短期签名 URL provider。
- 内容学习模块已扩展到 Collections、CollectionCards、UserCardProgress 和 UserCardBookmarks，用于支撑主题、收藏和学习进度。
- 移动端服务端状态已切换为 TanStack Query，通过 query keys 管理 Home、Reader、Feed、Feed Detail、发布和点赞失效。
- 移动端用户身份已抽象为 CurrentUserProvider，当前由 `GET /users` 驱动 dev user switcher，并保留静态 fallback；后续可替换为真实认证 session。

## 前端模块分层

```text
app/
  routes/                 # 页面和导航入口
  features/
    content/              # 卡片列表、难度筛选、主题入口
    reader/               # 阅读模式、词汇点击、AI 示范
    recorder/             # 录音、回放、上传草稿
    feed/                 # 音频流、播放、点赞、评论入口
    economy/              # Boba 礼物、钱包展示
    profile/              # 用户资料、收藏、收益入口
  shared/
    ui/                   # 设计系统组件
    api/                  # API client 与 query keys
    domain/               # 共享类型、枚举和常量
    audio/                # 录音与播放 adapter
    i18n/                 # 多语言资源
```

## 后端模块分层

```text
server/
  api/                    # 路由、DTO、认证和限流
  use-cases/              # 业务用例：上传录音、赠送礼物、点赞等
  domain/                 # 实体、枚举、领域规则
  repositories/           # 数据访问与事务封装
  providers/              # 存储、AI、词典、支付、通知
  jobs/                   # 转码、评测、结算、反作弊后台任务
  audit/                  # 账本与关键行为审计
```

## 核心领域模型

### Content
- LiteraryWork：原始作品，包含标题、作者、朝代或时期、类型、来源版权信息。
- ReadingCard：碎片化卡片，包含原文、难度、长度、出处、主题、文化背景和发布状态。
- VocabularyItem：卡片内核心词汇，包含词语、拼音、释义、例句和位置范围。
- DemonstrationAudio：AI 或官方示范朗读，绑定 ReadingCard。

### User/Profile
- User：认证主体，包含昵称、头像、语言偏好、学习等级和状态。
- UserPreference：阅读模式偏好、界面语言、音频自动播放设置。
- UserProgress：已读卡片、收藏卡片、最近阅读位置。

### Recording
- Recording：用户朗诵，绑定 User 和 ReadingCard，包含音频状态、时长、可见性和发布时间。
- RecordingDraft：本地或服务端草稿，支持上传失败后恢复。
- AudioAsset：对象存储中的音频文件记录，包含原始文件、转码版本和波形数据。
- PronunciationScore：Phase 2 AI 评测结果，包含准确度、流畅度、完整度和建议。

### Social
- FeedItem：面向客户端展示的聚合视图，不一定是独立持久化实体。
- Reaction：点赞、收藏等轻量互动。
- Comment：Phase 1 可后置，Phase 2 支持基础评论。
- Report：内容举报和审核入口，资产和社区模块上线前必须具备基础能力。

### Economy
- Wallet：用户钱包，保存可用余额和冻结余额的聚合状态。
- BobaGift：礼物定义，包含等级、消耗、展示名和状态。
- GiftTransaction：一次礼物赠送业务事务，关联赠送者、接收者、录音和礼物。
- LedgerEntry：不可变账本，记录每一次 Boba Coins 增减、冻结、解冻和收益分成。
- PayoutAccount：Phase 2/3 用于提现账户与合规信息。

## 关键数据流

### 阅读到朗诵发布
```mermaid
sequenceDiagram
  participant User
  participant App
  participant API
  participant Content
  participant Recording
  participant Storage
  User->>App: 选择卡片并阅读
  App->>API: 请求卡片详情
  API->>Content: 获取原文、拼音、翻译、元数据
  Content-->>API: 返回卡片详情
  API-->>App: 展示阅读卡片
  User->>App: 开始录音并回放确认
  App->>API: 请求上传凭证
  API->>Recording: 创建 pending recording
  Recording-->>API: 返回上传信息
  App->>Storage: 上传音频文件
  App->>API: 确认上传完成
  API->>Recording: 标记可发布或待处理
  Recording-->>API: 返回 recording
  API-->>App: 发布成功
```

### Boba Tea 赠送
```mermaid
sequenceDiagram
  participant Giver
  participant App
  participant API
  participant Economy
  participant Ledger
  participant Social
  Giver->>App: 选择礼物并确认
  App->>API: 发送赠送请求
  API->>Economy: 校验余额、礼物、接收者、录音
  Economy->>Ledger: 事务写入扣款和入账记录
  Ledger-->>Economy: 返回账本结果
  Economy->>Social: 更新礼物统计
  Economy-->>API: 返回新余额和赠送结果
  API-->>App: 展示成功反馈
```

## API 设计原则
- 读接口按页面场景设计，例如 `getHomeFeed`、`getReadingCardDetail`、`getRecordingFeedByCard`。
- 写接口按用例设计，例如 `createRecordingUpload`、`publishRecording`、`likeRecording`、`sendBobaGift`。
- 所有写接口必须幂等或具备客户端请求 ID，避免网络重试导致重复上传、重复点赞或重复扣款。
- 资产类接口必须要求服务端重新读取价格和余额，不信任客户端传入金额。
- 错误码需要区分：认证失败、权限不足、余额不足、内容不可用、上传过期、重复请求、风控拦截。

## 数据一致性与安全
- 钱包余额是账本的聚合结果，`LedgerEntry` 是事实来源。
- 礼物赠送需要在单个数据库事务中完成扣款、入账、礼物统计和幂等记录。
- 音频上传使用短期签名 URL，上传完成后由服务端确认文件存在和大小合法。
- 用户不能修改他人录音、删除他人评论或伪造礼物记录。
- 评论、朗诵和头像等 UGC 需要审核状态，至少支持举报、隐藏和封禁。
- 反作弊需要记录关键事件：注册、登录、充值、赠送、点赞、评论、提现申请。

## 缓存策略
- ReadingCard、LiteraryWork、VocabularyItem 可长期缓存，并通过版本号或更新时间失效。
- Home 推荐和 Feed 使用短缓存，用户互动后局部更新。
- Wallet 和 Ledger 不做长缓存，进入钱包或赠送前必须刷新关键余额。
- DemonstrationAudio 和用户音频使用 CDN 缓存，播放前尽量预取下一条音频元数据。
- 本地 RecordingDraft 需要在 App 重启后可恢复，并支持用户主动删除。

## Phase 1 MVP 边界
- 必须实现：分级卡片、阅读模式切换、录音回放、上传发布、音频 Feed、点赞、Boba Tea 赠送、钱包余额展示。
- 可以降级：评论可先作为只读计数或后置；AI 评分可先展示“即将支持”；收益提现可先展示统计而不开放真实提现。
- 必须保留：音频文件状态、账本、审核状态、接口幂等字段，为后续扩展避免重构。

## Phase 2/3 扩展点
- AI 语音评测：后台任务读取音频并生成 PronunciationScore，不阻塞 Phase 1 发布链路。
- 交互式词典：VocabularyItem 可先内置，后续接入外部词典 Provider。
- 主题策展：ReadingCard 与 Collection 多对多，支持节日、作者、朝代、学习目标。
- 勋章体系：从 Recording、Reaction、GiftTransaction 聚合行为生成 Achievement。
- 实时语音房：单独作为 Realtime Service，不与 Recording Service 强耦合。
- 收益结算：Ledger 聚合到 MonthlySettlement，再进入提现和合规流程。

## 设计风险
- 虚拟货币涉及合规和平台政策，真实充值、提现和法币结算上线前必须做法律与应用商店规则审查。
- AI 语音评测成本和延迟不可忽略，应通过异步任务、配额和降级策略控制。
- 中文文学内容可能涉及版权，内容来源和授权需要作为后台管理的必填信息。
- 海外用户网络环境差异大，音频播放和上传必须支持重试、断点策略或草稿恢复。
