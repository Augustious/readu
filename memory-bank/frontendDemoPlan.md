# Frontend Demo Plan

## Demo 目标
前端 demo 是正式开发前的产品校准工具，用于验证 ReadU 的核心信息架构、页面优先级、交互路径和视觉基调。当前阶段允许使用 mock 数据和本地状态，不接入真实 API、支付、AI 或音频上传服务。

## 当前 Demo 状态
- 已创建 `apps/mobile` Expo + React Native + TypeScript 工程。
- 已将早期单文件 demo 拆分为 `src/shared`、`src/data` 和 `src/features` 结构。
- `apps/mobile/App.tsx` 现在只负责导航、全局 demo 状态和页面编排。
- 当前 demo 覆盖 Home、Card Reader、Recorder、Audio Feed 和 Profile。
- 已支持阅读模式切换、录音状态切换、发布后进入 Feed。
- 本期已从界面移除 Send Boba 和 Boba 内容，但代码保留默认关闭的通用 commerce extension 配置，便于后续重新接入支持/礼物类流程。
- Home 已简化 Choose your level，并新增 Han Characters 模块，用于简短推荐中国文学内容。
- Feed 已调整为以内容标题为主体，读者、时长和 Like 作为同一行标识化信息。
- 最新视觉方向已从粗描边卡片调整为轻边框、柔和阴影和快乐愉悦的阅读感。
- Feed 已进一步调整为接近 X 信息流的阅读布局：标题和内容节选作为主体，读者、Like、Play 按钮在同一行轻量展示。
- Home 已再次调整：Han Characters 移到 Choose your level 上方，每次只展示一条稳定精选，不再使用文字 icon 或每次打开随机刷新。
- Choose your level 默认 Beginner，点击不同等级会展示其含义。
- Feed 卡片支持点击进入详情页，详情页展示内容全文、播放按钮和该读者的其他阅读内容。
- Feed 的 Play 控件已增强按钮感，避免被误认为普通文本。

## 界面验证顺序

### Step 1 - Home 与 Reader
目标：验证用户首次进入后是否能理解“选卡片 -> 阅读 -> 开始朗诵”的路径。

需要观察：
- 今日卡片是否足够突出。
- 难度入口是否清晰。
- Han Characters 单条推荐是否比多条推荐更轻量。
- 等级说明是否能帮助新用户理解 Beginner、Intermediate、Advanced 的差异。
- Reader 中原文、拼音、翻译的切换是否降低认知负担。
- AI sample 和 Read aloud 的主次是否合理。

调整重点：
- 文本信息密度。
- 阅读正文排版。
- 模式切换文案。
- 主题和难度入口的位置。

### Step 2 - Recorder 与 Upload Review
目标：验证“录音 -> 回放/重录 -> 发布”的链路是否足够简单。

需要观察：
- 录音状态是否明确。
- 文本进度反馈是否能帮助用户跟读。
- 上传前确认是否给用户足够控制感。
- 失败重试和草稿恢复的文案是否容易理解。

调整重点：
- 录音主按钮位置。
- 计时和进度高亮表现。
- 上传状态分层：准备、上传中、处理中、发布完成。
- 麦克风权限被拒绝时的恢复路径。

### Step 3 - Audio Feed
目标：验证“内容标题 -> 内容节选 -> 读者/Like/Play 操作行”的听读路径是否自然。

需要观察：
- 音频卡片是否以文学内容标题为主体。
- 内容节选是否足够短，能帮助用户快速判断是否播放。
- 读者、Like 和 Play 是否能在同一行被快速扫读。
- 播放按钮是否足够明显。
- 社交信息是否不会干扰用户理解内容本身。

调整重点：
- Feed 卡片层级。
- 音频控件样式。
- Like 与读者标识的信息密度。
- 点击卡片进入详情是否符合用户预期。
- 详情页中“内容、播放、读者其他阅读”的优先级是否清晰。
- 后续 commerce extension 的挂载位置。

### Step 4 - Profile
目标：验证用户是否能理解自己的练习成果、朗诵反馈和学习状态。

需要观察：
- Drafts、Likes、Reads 等指标是否足够清楚。
- 支持/礼物/收益类功能是否需要继续保持隐藏。
- 用户是否容易找到草稿、已发布朗诵和收藏。

调整重点：
- 个人主页指标。
- 学习成果说明。
- 交易记录入口。

## 视觉设计方向
- 气质：快乐、愉悦、轻松、有阅读亲近感，避免厚重工具感、强游戏化和过度金融化。
- 布局：移动端单手可用，主操作按钮靠近拇指区。
- 排版：中文正文保持高对比度、大行距；英文说明允许换行。
- 色彩：保留 Headspace 式温暖明亮的方向，但减少厚重对比，使用奶油底、轻橙主色、柔和蓝色和浅黄色点缀。
- UI 结构：放弃 PostHog 式粗描边，转向轻边框、柔和阴影、舒适留白和简洁信息层级。
- 卡通角色：采用 ReadU 原创的 Ink Sprites 文学小精灵组，以汉字、纸张、墨滴、灯笼等元素为方向。
- 反馈：录音、播放、上传等关键动作必须在 100ms 内有视觉响应。

## Demo 不做的事情
- 不接入真实音频录制 API。
- 不接入真实上传、对象存储或转码。
- 不实现真实钱包扣款。
- 不接入 AI 语音评测。
- 不做真实登录注册。

## 下一步实现清单
- 抽取共享 UI 组件，优先处理 Button、Card、Pill、SectionHeader 和 BottomTab。
- 继续完善 mock 数据文件，集中管理 Recording、ProfileStats 和上传状态。
- 继续沉淀基础设计 token，减少 feature screen 内重复样式。
- 补充 Loading、Empty、Error、Offline 和 Permission Denied 的可切换 demo 状态。
- 根据用户反馈调整 Home、Reader 和 Recorder 的优先级与布局。
