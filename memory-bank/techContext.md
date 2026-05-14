# Tech Context

## 当前工程状态
ReadU 当前已进入后端服务与数据库基础结构阶段。仓库中已有移动端应用目录 `apps/mobile`，并新增后端应用目录 `apps/api`。前端 demo 已用于验证基础模块，后续模拟数据改由数据库 seed 提供。

## 移动端技术栈
- Expo：`~54.0.33`
- Expo Audio：已安装，用于真实录音、录音状态和回放。
- Expo FileSystem：已安装，用于读取本地录音文件元数据。
- React：`19.1.0`
- React Native：`0.81.5`
- TanStack Query：已安装，用于服务端状态缓存、刷新和 mutation 失效。
- TypeScript：`~5.9.2`
- Expo Status Bar：`~3.0.9`

## 包管理
- 当前 `apps/mobile` 使用 npm，并已生成 `package-lock.json`。
- 当前 `apps/api` 使用 npm，并已生成 `package-lock.json`。
- 依赖安装由 `npx create-expo-app@latest apps/mobile --template blank-typescript --yes` 初始化。
- 由于沙箱限制，脚手架初始化时使用了工作区内临时 HOME，完成后已清理。

## 后端技术栈
- Hono：`^4.10.7`
- Hono Node Server：`^1.19.6`
- PostgreSQL client `pg`：`^8.16.3`
- AWS SDK S3 client / presigner：用于 Cloudflare R2 / S3-compatible 短期签名上传 URL。
- Zod：`^4.1.13`
- TypeScript：`^5.9.3`
- tsx：`^4.20.6`
- 开发数据库：Docker PostgreSQL，数据库名为 `readu`。
- Docker Compose：已启动 `postgres:16-alpine` 和 Adminer `4`。
- 数据库查看界面：访问 `http://localhost:8082`，使用 Adminer 登录 PostgreSQL。
- 正式数据库策略：staging/production 不允许依赖本地数据库，必须使用托管 PostgreSQL 并通过 `DATABASE_URL` 注入。

## 当前脚本
在 `apps/mobile` 下可用：
- `npm run start`：启动 Expo 开发服务。
- `npm run android`：启动 Android Expo 目标。
- `npm run ios`：启动 iOS Expo 目标。
- `npm run web`：启动 Web Expo 目标。
- 移动端 API 默认地址：Web/iOS 使用 `http://localhost:4000`，Android 模拟器使用 `http://10.0.2.2:4000`。
- 可通过 `EXPO_PUBLIC_API_URL` 覆盖移动端 API 地址，用于真机或远程环境调试。

在 `apps/api` 下可用：
- `npm run dev`：启动 Hono API 开发服务，默认端口 `4000`。
- `npm run typecheck`：执行 API TypeScript 检查。
- `npm run db:setup`：执行 `sql/schema.sql` 和 `sql/seed.sql`，重建本地开发数据库表和 seed 数据。
- `docker compose up -d db db-ui`：启动 Docker PostgreSQL 和 Adminer 数据库查看界面。

在仓库根目录下可用：
- `npm run dev:db`：启动 Docker PostgreSQL 和 Adminer。
- `npm run dev:api`：使用 Docker PostgreSQL 启动 API。
- `npm run dev:mobile`：启动 Expo Web。
- `npm run db:setup`：向 Docker PostgreSQL 写入 schema 和 seed 数据。
- `npm run smoke:api`：执行 health、Feed、上传会话、发布和点赞 smoke test。
- `npm run typecheck:api` / `npm run typecheck:mobile`：分别执行 API 与移动端类型检查。

## 验证方式
- TypeScript 检查：`node ./node_modules/typescript/bin/tsc --noEmit`
- 注意：当前 `node_modules/.bin` 在沙箱环境下未生成可用 `tsc` 链接，因此暂时使用 TypeScript 包内入口执行检查。
- API TypeScript 检查：在 `apps/api` 下执行 `npm run typecheck`。
- 移动端 TypeScript 检查：在 `apps/mobile` 下执行 `node ./node_modules/typescript/bin/tsc --noEmit`。
- API smoke test：`GET /health`、`GET /reading-cards/today`、`GET /han-recommendation`、`GET /feed`、`GET /feed/:id`、`GET /readers/:id/recordings` 已验证可返回数据库数据。
- 写接口 smoke test：`POST /recording-upload-sessions`、`POST /recordings/publish`、`POST /recordings/:id/like` 已验证可写入 Docker PostgreSQL。
- 录音上传 smoke test：`npm run smoke:api` 已覆盖 UploadSession、R2 PUT 上传、complete、publish、like。
- 内容学习 smoke test：`GET /collections`、`GET /reading-cards?level=Beginner`、`POST /reading-cards/:id/progress`、`POST /reading-cards/:id/bookmark` 已验证。
- Session smoke test：`GET /users`、`GET /session/me` 已验证。
- 移动端写接口验证：Recorder 真实录音发布流程和 Feed 点赞已通过 TypeScript 与 linter 检查；点赞 API 回归通过。
- 根目录 smoke test：`npm run smoke:api` 已通过。

## 已知事项
- npm install 完成后报告 4 个 moderate severity vulnerabilities，需要后续单独评估。
- 不建议直接执行 `npm audit fix --force`，因为可能引入破坏性依赖升级。
- `apps/api` 依赖安装报告 0 个 vulnerabilities。
- Docker PostgreSQL 当前连接地址为 `postgres://readu:readu@localhost:54322/readu`。
- Homebrew PostgreSQL 仅曾用于临时验证，不作为当前开发主库，也不作为正式数据库环境。
- 当前移动端保留 `src/data/staticConfig.ts` 用于 tabs、level descriptions 和 commerce extension 开关，不承载业务内容数据。
- StorageProvider 已支持 `dev` 与 R2/S3-compatible provider；未配置真实 R2/S3 环境变量时，本地开发继续使用 `readu-dev-upload://...`。
- Cloudflare R2 非敏感配置已确认：bucket `readdit`，Account ID `c88b915bb022697aa22d01cc053164ce`，S3 endpoint `https://c88b915bb022697aa22d01cc053164ce.r2.cloudflarestorage.com`，public asset domain `readdit.ai`。
- R2 access key/secret 已仅写入本地忽略文件 `apps/api/.env`；`npm run storage:verify` 已验证签名 URL PUT 上传和 `readdit.ai` 公开访问。
- 录音 publish 前必须完成 `POST /recording-upload-sessions/:id/complete`；后端会校验 UploadSession、RecordingDraft、AudioAsset 状态。
 - 移动端已完成 EAS 部署基础配置：`app.json` 设置 bundleIdentifier `ai.readdit.readu`（iOS）和 package `ai.readdit.readu`（Android），声明麦克风权限和 iOS 背景音频模式；`eas.json` 定义 development / preview / production 三个构建 profile。
 - production build 的 iOS 产物为 `.ipa`，Android 产物为 `.aab`（Google Play）；preview build 的 Android 产物为 `.apk`（sideload 测试）。
 - 移动端 API URL 通过 `EXPO_PUBLIC_API_URL` 注入，开发默认 `http://localhost:4000`（Android 模拟器自动使用 `10.0.2.2:4000`），production 使用 `https://api.readdit.ai`。
 - EAS projectId 已填入 `369b3890-1905-498b-8c1c-7344af9b5154`（由用户提供）；首次构建前需在本地运行 `npm install -g eas-cli` 并 `eas login` 完成账号绑定。
 - AWS SDK 当前在 Node `v20.20.2` 可运行，但提示 2027 年后新版本将要求 Node >= 22；部署环境建议规划 Node 22。
- npm audit 仍报告 4 个 moderate，来源是 Expo 内部 `postcss` 依赖链；`npm audit fix --force` 会破坏性降级 Expo，暂不执行。
