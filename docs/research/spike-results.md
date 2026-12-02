# M0 spike results

Spike code: `~/Developer/bitsocial-app-spike` (throwaway, not committed; its README has the run
steps). Question: can pkc-js read and publish peer to peer on a phone with no RPC, no IPFS gateways
and no pubsub providers? Background in [native-p2p-runtime.md](native-p2p-runtime.md).

Started 2026-11-26. Each result below says how it was observed.

## Setup

- Expo SDK 58.0.23, React Native 0.88.1, React 19.3.0, Hermes, pkc-js 0.0.163.
- Yarn 4 with a 3-day age gate, build scripts off; CocoaPods 1.17.0 through Bundler inside the
  spike folder.
- pkc-js options, matching 5chan's browser P2P mode but stricter:
  `libp2pJsClientsOptions: [{ key: 'libp2pjs' }]`, the six default HTTP routers,
  `ipfsGatewayUrls: []`, `pubsubKuboRpcClientsOptions: []`. The HTTP routers are still servers;
  browsers use them the same way to find providers.
- Targets: the private base64-challenge test community on .189 (its only challenge passes plain
  text) and the WeTube "Open Movies" channel.

## Results so far

| Check | Result | How observed |
| --- | --- | --- |
| Bundle pkc-js's browser build for Hermes | Works. Metro resolves the `browser` export condition on native; Node built-ins map to `buffer`, `events`, `process`, `util`, `assert`, `stream-browserify`, `react-native-quick-crypto` or an empty module. 2,784 modules, 10 MB of unminified Hermes bytecode. | `expo export --platform android` |
| Control: same browser build in Node, no RPC | Loaded the test community in 1.5 s, the second community in 0.2 s more, published a post in 0.2 s (challenge passed). | `node --conditions=browser scripts/node-control.mjs --publish` on the Mac |
| Android native build | Builds and installs (debug APK 67 MB, arm64 only). QuickCrypto's C++ library loads. | Gradle, emulator logcat |
| **Android emulator, Hermes (option 1)** | **Works, with the same two shims.** pkc-js import 2.3 s, PKC created 1.8 s, test community loaded 1.2 s, second community 0.3 s, post accepted 0.3 s, reply accepted 0.2 s: 6.3 s from app start to an accepted reply, over one secure WebSocket. The first attempt, before the shims and with the Mac at load average 60 to 325, never reached its first log line. | Android 15 (API 35) arm64 emulator, debug build with Metro, Mac still at load average about 100; log sink. Post `Qmed8bpxHbz78Rkmy5fy6Pkg42aCSqcHeXCPbtRNzMQWfG`, reply `QmbD8569hTaPTkm9TBrxoHfyyMzMbJDqw9X9ksSD1UTHMq` |
| **iOS simulator, Hermes (option 1)** | **Works, with two runtime shims.** With no RPC, gateways or pubsub providers: pkc-js import 0.5 s, PKC created 0.7 s, test community loaded 1.3 s, second community 0.5 s, post published and accepted 0.2 s, reply published and accepted 0.3 s. 3.6 s from app start to an accepted reply, over a single secure WebSocket (`wss://bsotracker.online`, the TLS front of the .189 node). The first three runs found the two blockers below. | iPhone 17 simulator, iOS 27.0, debug build with Metro; log sink plus screenshot. Post `QmW7rKJuXBubE4adhVGZpw66Cj5nCswrRktn5SjRfAroR2`, reply `QmbaAsXUKiJCqBc5czZ3bXiBLKxEHVDFoECpcRuY5TCW4x` |
| Web APIs Hermes lacks on React Native 0.88 | Only `crypto.subtle`, `crypto.getRandomValues`, `indexedDB`, `Buffer`, WebTransport and WebAssembly. `EventTarget`, `Event`, `CustomEvent`, `TextDecoder`, `AbortSignal.any`/`timeout`, `Promise.withResolvers`, `structuredClone`, `ReadableStream` and `fetch` are all native. WebAssembly is absent despite the 0.84 announcement, so it is opt-in or not in this build. | runtime probe in `src/polyfills.ts` |
| HTTP routers from React Native `fetch` | Work. The routers answer `application/json`, so React Native's non-streaming `fetch` is enough. | pkc-js and libp2p debug log |
| **iOS simulator, WebView engine (option 2)** | **Works, with the class-field shim.** Same flow in an Expo DOM component (WKWebView, secure context, native WebCrypto and IndexedDB, so no polyfills): node created 0.3 s, community loaded 0.9 s, second community 0.2 s, post accepted 0.2 s, reply accepted 0.1 s, over one secure WebSocket. Run right after the Hermes run in the same app, so routers and the .189 node were warm. | same simulator; post `QmZRVSsNGSwXJw6neALzjfsoqzNGVCBhWjbSKkzQzYfsh1`, reply `QmZJeAbUygoajftjVkCAT9myFQx39LZC1BHfhshYcJb795` |
| **Android emulator, release build, both options** | **Both work.** JavaScript bundled in the APK (51.7 MB, arm64 only), cold start 10.2 s against 30 s for the debug build on the same starved emulator. Hermes: PKC created 4.1 s, community 2.1 s, second community 0.3 s, post accepted 2.2 s, reply 0.2 s; 9.8 s to an accepted reply. WebView (Android System WebView, loaded from bundled files, so a secure context with native WebCrypto and IndexedDB): node created 0.1 s, then **69.5 s with zero connections before the first community loaded**, second community 3.4 s, post accepted 1.6 s, reply 2.1 s. The WebView's own console is not forwarded, so the cause of that delay is unknown; the Mac was at load average about 50 to 75. | Android 15 emulator; log sink and screenshot. Hermes post `QmXoTEqdJHKDQZ5EyJLN4LcmTufZ9ASzWJJhFMdWSNuHLy`, WebView post `QmR8z9nB9YMmAwruMoVUYQwPYK5am7wZniuBdyrcLe9Gm7` |
| **Real iPhone, Wi-Fi, release build, both options** | **Both work.** iPhone 15 Pro Max, iOS 27.2.1. JavaScript started about 1 s after launch. Hermes: import 0.1 s, PKC created 0.3 s, test community 1.7 s, second community 0.6 s, post accepted 0.2 s, reply accepted 0.2 s: **3.1 s from JavaScript start to an accepted reply, about 4 s from launch**. WebView, right after: node 0.1 s, community 0.9 s, second community 0.2 s, post 0.1 s, reply 0.1 s. One secure WebSocket each. | log file copied over USB (`devicectl device copy from`). Hermes post `QmcQp8WndbtXup64GaPPFRxpHLeC4oEfG3hH7oZLtwXmV2`, reply `QmdvQFHmiucSvmQs1UM9LNyJD8m4QiFXpjxegzJkVa1soa` |
| **Real iPhone, back from the background** | **Short absences keep the connection; long ones drop it, and libp2p does not redial on its own.** After 2 s away (three times): connection still open, reply accepted in 0.3 s. After 67 s away: 0 connections on return and still 0 after 30 s of waiting, but publishing a reply dialled again and was accepted in 1.6 s. The app must redial when it returns to the foreground rather than wait for the next action. | same device, Hermes run; replies `QmYnixNAEYxemHrAn9UTYGaoeaEN1r1sgkRNHKd9KFYAdq` (2 s), `QmXmkKgUGoHERhzqBei62DrCyv3k5xXsUGMeXNfJBWnJEU` (67 s) |
| **Real iPhone, cold start on mobile data** | **Works.** Hermes: PKC 0.2 s, test community 2.3 s, second community 0.7 s, post accepted 0.3 s, reply accepted 0.3 s; 3.7 s from JavaScript start. WebView right after: community 1.4 s, post and reply 0.2 s each. The run followed Tom turning Wi-Fi off; the app did not log the network type, so cellular is by that procedure, not measured. | log file over USB; Hermes post `QmeWNwjC6EUMmjKmYbZASeuztnGa2uv1KXzKBLDVPztjF8` |
| Real BSIP-14 profile | Not tested: no live profile found. "Open Movies" has no `uiType: "author"`, so it is an ordinary community. | control run |

## The blockers, and their fixes

All are generic libp2p-on-Expo bugs, not pkc-js bugs. The spike patches them at runtime in
`src/polyfills.ts` and `src/class-field-shim.ts`; the app should fix them in its build or upstream.

**Root cause of 1 and 3: class fields behave as assignments.** babel-preset-expo 58 compiles class
fields as plain assignments (`loose: true`) in its WebView (DOM component) config. The Hermes run
showed the same symptom; whether that comes from the Hermes transform profile or from Hermes v1's own
class-field implementation is not verified. A class field is supposed to define an own property; an assignment
instead hits setters and read-only properties inherited from web-API prototypes. libp2p declares
fields like that everywhere (`[Symbol.toStringTag] = '...'`, `type;` on `Event` subclasses). The
app should compile class fields with spec semantics, or leave them untransformed where the engine
supports them, at least for `node_modules`. Vite-built web clients (5chan, Seedit) never hit this
because they leave class fields to the browser.

1. **Every dial threw `TypeError: Cannot assign to property 'type' which has only a getter`.**
   `progress-events` (used by every libp2p dial) declares `class CustomProgressEvent extends Event
   { type; ... this.type = type }`. Metro's React Native Babel preset compiles class fields in
   loose mode, so the field becomes an assignment, which throws on React Native's getter-only
   `Event.prototype.type`. Spike fix: give that getter a setter that stores an own value. Better
   fixes: compile class fields to spec semantics for `node_modules`, or change `progress-events`
   not to redeclare `type`.
2. **The Noise handshake timed out after the WebSocket opened.** React Native's `WebSocket` never
   sets `bufferedAmount` (it reads `undefined`). `@libp2p/websockets` 10.1.25 computes
   `bufferedAmount < max` after each send, gets `false`, and waits for `bufferedAmount === 0`,
   which never happens, so nothing more is sent. Spike fix: report `bufferedAmount` as 0. Better
   fix: `@libp2p/websockets` treating a missing `bufferedAmount` as 0.
3. **In the WebView, creating the libp2p node threw `TypeError: Attempted to assign to readonly
   property`** in libp2p's `RandomWalk` constructor: its `[Symbol.toStringTag]` class field became
   an assignment, and WebKit's `EventTarget.prototype[Symbol.toStringTag]` is read-only. Spike fix:
   make that property writable on web-API prototypes. Real fix: the class-field compilation above.

## Findings to carry into the app

- `@libp2p/webrtc` depends on `react-native-webrtc`, so Expo autolinks a native WebRTC library into
  the app even though pkc-js rejects WebRTC dials. Exclude it from autolinking unless WebRTC is
  wanted later.
- pkc-js treats a `dataPath` option as permission to manage local communities and then calls
  Node-only code; browser and phone clients must not pass it.
- In-memory IndexedDB (`fake-indexeddb`) is a stand-in. The app needs a persistent storage adapter
  for pkc-js and the hooks.

## What this settles

Option 1 (pkc-js in Hermes, no RPC) is viable on both platforms, and so is option 2. Neither needs a
server of ours beyond the HTTP routers browsers already use. Option 1 is preferred: it needs no
WebView bridge, and the three blockers have known fixes.

Caveats: the simulator and emulator numbers come from a heavily loaded Mac, and every run used one
provider (.189) for one test community. The real iPhone confirms the simulator results: about 4 s
from launch to an accepted reply on Wi-Fi and 3.7 s from JavaScript start on mobile data.

## Still to run

- A mid-range Android phone (Tom's Pixel), on Wi-Fi and on mobile data.
- Battery and data over 30 minutes with the app open, on both phones.
- Log the network type in each run.
- The cause of the 69.5 s first load in the Android WebView (forward its console first).
- Persistent storage: replace `fake-indexeddb` with a real adapter and measure.
- `bitsocial-react-hooks` on Hermes.
- A real BSIP-14 profile (none exists yet) and a delegated community.
- Fix the class-field compilation in the Babel config instead of the runtime shim.
- Web with browser P2P, and RPC mode against a local `bitsocial-cli` daemon.
