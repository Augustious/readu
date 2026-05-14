# ReadU Mobile App

Expo + React Native + TypeScript — targets iOS, Android and Web.

## Prerequisites

| Tool | Version |
|------|---------|
| Node | >= 20 |
| npm | >= 10 |
| Expo CLI | `npm install -g expo-cli` |
| EAS CLI | `npm install -g eas-cli` |
| Xcode | >= 15 (iOS simulator) |
| Android Studio | Flamingo+ (Android emulator) |

---

## Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Start the API server

The mobile app depends on `apps/api`. Start it first:

```bash
# From repo root
npm run dev:api
```

### 3. Configure API URL (optional)

Copy `.env.local` and set your local IP if running on a physical device:

```bash
cp .env.local .env.local   # already exists — edit EXPO_PUBLIC_API_URL
```

| Target | Value |
|--------|-------|
| Web / iOS Simulator | `http://localhost:4000` (default) |
| Android Emulator | `http://10.0.2.2:4000` (auto-detected) |
| Physical Device (LAN) | `http://192.168.x.x:4000` |

### 4. Start Expo Dev Server

```bash
# Web (quick iteration, no native modules)
npm run web

# iOS Simulator (requires Xcode)
npm run ios

# Android Emulator (requires Android Studio + emulator running)
npm run android

# General — pick platform in the terminal menu
npm start
```

---

## Running on a Physical Device

### iOS (TestFlight / direct install)

1. Install **Expo Go** from the App Store, or use a development build (see EAS below).
2. Scan the QR code from `npm start` with your iPhone camera.
3. For features requiring native permissions (microphone), a **development build** is required — Expo Go may not support all native modules.

### Android (APK sideload)

1. Enable "Install from Unknown Sources" in device settings.
2. Download the APK from EAS preview build (see below).
3. Install and run.

---

## EAS Build (Cloud Builds)

All builds are managed through **Expo Application Services (EAS)**.

### One-time Setup

```bash
# Login to your Expo account
eas login

# Link this project (generates projectId — replace placeholder in app.json)
eas project:init
```

### Build Profiles

| Profile | Description | Output |
|---------|-------------|--------|
| `development` | Dev client with hot reload, iOS Simulator / Android APK | `.app` / `.apk` |
| `preview` | Internal testing build distributed to team | `.ipa` (ad-hoc) / `.apk` |
| `production` | App Store / Play Store submission | `.ipa` / `.aab` |

### Run a Build

```bash
# iOS development build (simulator)
eas build --platform ios --profile development

# Android development build (APK)
eas build --platform android --profile development

# Preview build for internal testers
eas build --platform all --profile preview

# Production build
eas build --platform all --profile production
```

---

## EAS Submit (App Store / Play Store)

### iOS — App Store Connect

1. Fill in `eas.json` → `submit.production.ios`:
   - `appleId`: your Apple ID email
   - `ascAppId`: App Store Connect numeric app ID
   - `appleTeamId`: your Apple Developer Team ID
2. Run:
   ```bash
   eas submit --platform ios --profile production
   ```

### Android — Google Play

1. Create a **Service Account** in Google Play Console and download the JSON key.
2. Place it at `apps/mobile/google-play-service-account.json` (git-ignored).
3. Run:
   ```bash
   eas submit --platform android --profile production
   ```

---

## OTA Updates (EAS Update)

After initial App Store / Play Store submission, ship JS-only fixes instantly:

```bash
# Publish update to production channel
eas update --channel production --message "Fix recording upload bug"
```

> Native code changes (new permissions, new native modules) still require a full EAS build + store submission.

---

## Permissions

| Permission | Platform | Used For |
|-----------|----------|----------|
| `NSMicrophoneUsageDescription` | iOS | Recording literary readings |
| `RECORD_AUDIO` | Android | Recording literary readings |
| `UIBackgroundModes: audio` | iOS | Continuous audio playback in background |
| `INTERNET` | Android | API & R2 storage access |

These are declared in `app.json` and injected into native projects automatically by EAS Build / `expo prebuild`.

---

## Native Project Generation (Advanced)

For local native development without EAS:

```bash
# Generate /ios and /android native projects (git-ignored)
npx expo prebuild

# Open in Xcode
open ios/ReadU.xcworkspace

# Open in Android Studio
open android/
```

> `npx expo prebuild` is only needed if you want to run without EAS or add custom native modules. Regular development via `npm start` does not require prebuild.
