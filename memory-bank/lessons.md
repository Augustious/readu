## 2026-05-14 - Expo Audio stop 后录音 URI 丢失

- 现象：Card 页面点击 Read 后再点 Finish，可能提示 `Recording file was not created.`，导致后续 Play/删除/Listen 状态无法验证。
- 原因：`useRecordingController` 只在 `await recorder.stop()` 之后读取 `recorder.uri`，并且使用了 `expo-file-system` 已废弃的 `getInfoAsync`。在 Expo Audio / Android 场景中，stop 后 recorder 对象可能已失效或 URI 被清空；在 Expo SDK 54+ 中 `getInfoAsync` 会要求迁移到新版 `File` / `Directory` API 或 legacy API。
- 修复：在录音状态 listener 中缓存 `status.url`，stop 前缓存 `recorder.uri` / `recorder.getStatus().url` / `recorderState.url`，stop 后再多路兜底读取；停止后使用新版 `File` / `Directory` API 将源录音复制到 `Paths.cache/readu-recordings/`，后续播放、上传和删除都使用这个稳定文件；同时缓存 stop 前 duration，并在 finishing 期间禁用 Finish 按钮避免重复 stop。
- 经验：录音文件路径不能只依赖 stop 后的 `recorder.uri`，也不能在 SDK 54+ 继续使用 `expo-file-system` 根入口的 legacy 方法；应在录音生命周期中尽早缓存完成 URL，并将临时录音落到 App 自有目录后再进入播放/上传/删除流程。

### 后续修正
- 真机出现 `Call to function: FileSystemFile.constructor has been rejected` / `java.lang.NoSuchMethodError`，说明当前 Android runtime 的原生 `expo-file-system` 新 File API 不可用或未随 JS 依赖同步。
- 为保证当前测试包可用，录音存储和上传改为官方允许的 `expo-file-system/legacy` 入口：`makeDirectoryAsync`、`copyAsync`、`getInfoAsync`、`deleteAsync` 和 `uploadAsync`。注意不要从 `expo-file-system` 根入口调用这些 legacy 方法，否则会触发 deprecated runtime error。
- 继续出现 `NoClassDefFoundError` 时，说明当前 dev client 甚至无法安全加载 FileSystem 原生类。短期恢复录音主流程的方案是业务代码完全不导入 `expo-file-system`：直接使用 Expo Audio 返回的本地 URI 播放，删除只清 UI 状态，上传可临时用 `fetch(file.uri).blob()` 后 PUT。长期方案是重新构建包含匹配 `expo-file-system` 原生模块版本的 Android dev client，再恢复稳定文件复制/删除。
