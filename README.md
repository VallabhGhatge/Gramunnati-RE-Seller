This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

# Android Release Guide

This guide walks through the steps to generate a production-ready APK for your React Native application.

## Prerequisites
- Node.js and npm/yarn installed
- Java Development Kit (JDK) 11 or later
- Android Studio with SDK configured
- Keystore file for signing (create one if you don't have it)

## 1. Generate Signing Key (First Time Only)

```bash
keytool -genkeypair -v -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

Store the keystore file securely and note down:
- Keystore password
- Key alias
- Key password

## 2. Configure Gradle Variables

1. Create or edit `~/.gradle/gradle.properties` (global) or `android/gradle.properties` (project-specific):

```properties
MYAPP_RELEASE_STORE_FILE=my-release-key.keystore
MYAPP_RELEASE_KEY_ALIAS=my-key-alias
MYAPP_RELEASE_STORE_PASSWORD=yourpassword
MYAPP_RELEASE_KEY_PASSWORD=yourpassword
```

2. Update `android/app/build.gradle` signing config:

```gradle
android {
    signingConfigs {
        release {
            storeFile file(MYAPP_RELEASE_STORE_FILE)
            storePassword MYAPP_RELEASE_STORE_PASSWORD
            keyAlias MYAPP_RELEASE_KEY_ALIAS
            keyPassword MYAPP_RELEASE_KEY_PASSWORD
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
```

## 3. Generate JavaScript Bundle

Run this command before every release build:

```bash
npx react-native bundle --platform android --dev false --entry-file index.js \
  --bundle-output android/app/src/main/assets/index.android.bundle \
  --assets-dest android/app/src/main/res/
```

## 4. Build Release APK

### Option A: Generate APK directly

```bash
cd android
./gradlew assembleRelease
```

The APK will be at:  
`android/app/build/outputs/apk/release/app-release.apk`

### Option B: Generate AAB for Play Store

```bash
cd android
./gradlew bundleRelease
```

The AAB will be at:  
`android/app/build/outputs/bundle/release/app-release.aab`

## 5. Common Issues & Fixes

### "Unable to load script" error
Ensure you've:
1. Generated the bundle (Step 3)
2. Created the assets directory:  
   ```bash
   mkdir -p android/app/src/main/assets
   ```

### Clean build if encountering strange issues
```bash
cd android
./gradlew clean
./gradlew assembleRelease
```

## 6. Distribution

### Via Firebase App Distribution
1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Distribute your APK:
```bash
firebase appdistribution:distribute android/app/build/outputs/apk/release/app-release.apk \
  --app <your-firebase-app-id> \
  --groups "testers"
```

## Version Management

Update version in:
1. `android/app/build.gradle`:
```gradle
versionCode 2  // integer (increment for each release)
versionName "1.1"  // user-visible version
```

2. Also update in `package.json` for consistency

## Troubleshooting

- **APK size too small?** Likely missing assets - rerun bundle command
- **Crash on launch?** Check Logcat for errors:  
  ```bash
  adb logcat *:E
  ```
- **Out of memory errors?** Increase Gradle heap size in `gradle.properties`:
  ```properties
  org.gradle.jvmargs=-Xmx4096m -XX:MaxPermSize=1024m -XX:+HeapDumpOnOutOfMemoryError -Dfile.encoding=UTF-8
  ```


  ### Changing Firebase Projects

1. Update `google-services.json`:
   - Get new file from Firebase Console
   - Replace `android/app/google-services.json`

2. Clean build:
   ```bash
   cd android
   ./gradlew clean
   ```

---