# Execution Plan

## 执行原则
- 先验证体验，再固化工程：正式业务开发前优先完成前端界面 demo，用可交互界面验证功能取舍、信息架构和交互细节。
- 移动端优先：基础工程以 Expo + React Native + TypeScript 为主，先覆盖 iOS/Android 的核心体验。
- MVP 聚焦：Phase 1 优先验证阅读卡片、录音、音频 Feed、点赞和 Boba Tea 赠送闭环。
- 资产安全后置到接口契约阶段细化：前端 demo 可以模拟余额和赠送结果，但正式开发不得在客户端计算真实资产变更。
- 数据源以后端数据库为准：前端 demo 已完成基础模块验证，下一阶段不再继续扩展前端 mock 数据，模拟内容通过数据库 seed 管理。

## 总体阶段

### Phase 0 - 基础环境与协作节奏
目标：让项目具备可运行、可演示、可迭代的基础工程。

交付物：
- `apps/mobile` Expo 移动端工程。
- TypeScript 基础配置。
- 可运行的默认 App。
- 后续 demo 所需的目录约定和基础文档。

验收标准：
- 能安装依赖并启动 Expo 开发服务。
- 工程目录与 `systemPatterns.md` 的移动优先方向一致。
- 不引入后端和真实资产逻辑。

### Phase 1A - 前端界面 Demo 优先
目标：用高保真前端 demo 验证核心页面、流程和交互，而不是立即实现完整业务。

优先页面：
- Home：今日卡片、难度入口、主题入口、继续阅读。
- Card Reader：原文、拼音、翻译模式切换，AI 示范入口，开始朗诵入口。
- Recorder：文本进度、录音计时、暂停、结束、重录、回放。
- Upload Review：回放、上传状态、失败重试、发布成功反馈。
- Audio Feed：播放控件、点赞、评论入口、收藏入口、礼物入口。
- Gift Sheet：Small/Large/Golden Boba、余额、不足提示和确认反馈。
- Profile/Wallet：余额、收到礼物、收益概览和交易记录入口。

验收标准：
- 页面之间形成可点击的 MVP 主流程。
- 每个关键页面具备 Loading、Empty、Error 或 Permission Denied 中至少一种验证状态。
- 交互文案和布局能支撑英文等长文本国际化。
- 主要触控区域不小于 44x44 pt。

### Phase 1B - 后端服务与数据库基础
目标：在前端 demo 验证基础模块后，优先建立 API 服务、数据库 schema 和 seed 数据，让前端尽快从真实接口读取模拟数据。

交付物：
- `apps/api` TypeScript API 服务。
- 数据库 schema：LiteraryWork、ReadingCard、VocabularyItem、User、Recording、Reaction 等基础实体。
- Seed 数据：用于驱动 Home、Reader、Feed、Feed Detail 的模拟内容。
- 基础接口：health、today card、Han Characters 推荐、Feed 列表、Feed 详情、读者其他朗读。

验收标准：
- API 能从数据库返回当前前端 demo 所需数据。
- seed 数据是模拟数据唯一来源，前端不继续新增业务 mock。
- 数据模型与 `systemPatterns.md` 的核心领域模型保持一致。
- 后续从本地开发数据库迁移到 Postgres 时不需要重写前端接口。

### Phase 1C - 前端 API 接入
目标：将现有前端 demo 的数据来源从本地 mock 切换为后端 API。

交付物：
- 前端 API client。
- Home 接入 today card、Han Characters、level 描述接口或配置接口。
- Feed 接入列表与详情接口。
- Reader 接入卡片详情接口。
- Loading、Empty、Error 状态基于真实请求结果展示。

验收标准：
- 前端页面不再依赖本地 mock 业务内容；静态导航和开关配置保留在 `src/data/staticConfig.ts`。
- API 响应类型与前端类型对齐。
- 请求失败、空数据和加载中都有可见状态。

### Phase 1D - MVP 功能实现
目标：按已验证的 demo 和 API 契约实现真实 MVP。

优先顺序：
1. 分级卡片库与阅读模式。
2. 录音、回放、本地草稿和上传。
3. 音频 Feed 与播放体验。
4. 点赞和基础互动。
5. Boba Tea 赠送和钱包展示。
6. 基础埋点和错误恢复。

验收标准：
- P0 流程可在真实数据和真实音频上传下跑通。
- 音频首播、上传成功率、Feed 翻页和礼物赠送有基础监控。
- 弱网、权限拒绝、上传失败和余额不足都有可恢复状态。

## 当前开发节奏

### 本轮立即推进
- 修正执行计划：前端 demo 已完成基础模块验证，下一阶段转为后端和数据库优先。
- 搭建 `apps/api` TypeScript API 服务。
- 建立数据库 schema 和 seed 数据，避免继续在前端制造业务 mock。

### 下一轮优先推进
- 对象存储模块深化：实现真实 StorageProvider，并让上传会话返回真实短期签名 URL。
- 内容学习模块深化：扩展卡片列表、等级推荐、主题集合、收藏和阅读进度。
- 用户身份模块深化：从 dev user switcher 过渡到后端 session/header 抽象。

### 暂不推进
- 真实后端服务。
- 真实支付、提现和法币结算。
- AI 语音评测供应商接入。
- 实时语音房。

## 决策记录
- 当前优先级为：基础环境搭建 -> 前端界面 demo -> 后端服务与数据库 seed -> 前端 API 接入 -> MVP 功能实现。
- 前端 demo 是产品校准工具；校准完成后，模拟数据必须进入数据库 seed，而不是继续沉淀在前端代码里。
- 真实资产和收益逻辑必须等到 API 契约阶段再实现，避免早期 demo 形成错误业务假设。
