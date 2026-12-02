# M0 runtime spike

Throwaway spike for the Bitsocial app ([plan](../PLAN.md)). Question: can pkc-js read and publish
peer to peer on a phone with no RPC, no IPFS gateways and no pubsub providers? Answer and numbers:
[docs/research/spike-results.md](../docs/research/spike-results.md).

This is test code, not the app. Delete it once the app has its own runtime setup.

## What is here

- `metro.config.js`: resolves pkc-js's `browser` export on native and maps Node built-ins.
- `src/polyfills.ts`: records which web APIs the runtime lacks, then fills them
  (react-native-quick-crypto, fake-indexeddb in memory, event-target-shim, AbortSignal helpers) and
  patches React Native's `WebSocket.bufferedAmount`.
- `src/class-field-shim.ts`: works around class fields compiled as assignments.
- `src/flow.ts`: the test flow (load two communities, publish a post and a reply, re-check after the
  app returns from the background).
- `App.tsx`: runs the flow in Hermes (option 1), then mounts `src/WebViewEngine.tsx`, the same flow
  in a WebView through an Expo DOM component (option 2).
- `src/device-log.ts`: writes every line to `Documents/spike-log.txt` on the device.
- `scripts/log-sink.mjs`: collects log lines over HTTP from simulators and emulators.
- `scripts/node-control.mjs`: the same flow in Node, as a control.
- `results-iphone-2026-11-26.txt`: the log from Tom's iPhone (Wi-Fi, background, mobile data).
- `LICENSE.expo-template`: the MIT license of the create-expo-app template that `assets/` and the
  initial config came from.

Test targets: the private base64-challenge test community on the .189 node (test posts only) and
the WeTube "Open Movies" channel.

## Run

Node 22, Corepack, Xcode, and Homebrew Ruby 3.4 for CocoaPods. `ios/` and `android/` are generated
and not committed.

```sh
corepack yarn install
corepack yarn expo prebuild --no-install
```

Control run on the Mac, same pkc-js browser build, no React Native:

```sh
node --conditions=browser scripts/node-control.mjs --publish
```

iOS simulator (debug, JavaScript from Metro):

```sh
export PATH=/opt/homebrew/opt/ruby@3.4/bin:$PATH LANG=en_US.UTF-8
bundle config set --local path vendor/bundle && bundle install
(cd ios && bundle exec pod install)
node scripts/log-sink.mjs spike-log.txt &
corepack yarn expo start --port 8081
# build and launch with Xcode or `xcodebuild ... -sdk iphonesimulator`
```

iPhone (release, JavaScript bundled): set the app target's team in Xcode or pass
`DEVELOPMENT_TEAM`, then build with `-configuration Release -allowProvisioningUpdates`, install with
`xcrun devicectl device install app`, and copy the log off with

```sh
xcrun devicectl device copy from --device <udid> --domain-type appDataContainer \
  --domain-identifier net.bitsocial.appspike --source Documents/spike-log.txt --destination spike-log.txt
```

Android emulator:

```sh
(cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a)
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb reverse tcp:8099 tcp:8099 && node scripts/log-sink.mjs spike-log.txt
```

A release build reaches the log sink only if `android:usesCleartextTraffic="true"` is added to the
`<application>` tag in `android/app/src/main/AndroidManifest.xml` after prebuild.
