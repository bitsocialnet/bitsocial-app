# Running pkc-js P2P on iOS and Android

Researched 2026-11-26. Requirement, decided by Tom the same day: the native app reads and publishes
peer to peer with no RPC configured. This note records what was known before the M0 spike; results
go in [spike-results.md](spike-results.md).

## Why not RPC-only

- A downloaded app whose only path is one WebSocket to Forge stops working when Forge is down,
  blocked in a country or ordered offline. Few users change a default node, so for most phones the
  app's availability would be Forge's availability.
- The default node would see what every user reads and the signer of everything they publish.
- Custody is not the issue either way: keys stay on the device, and a profile moves between nodes
  without changing address.

A phone still cannot host its own profile, because iOS suspends sockets in the background. The
profile node is Forge by default or the user's own node. If it is down, the owner cannot post to
their profile until it is back or moved; reading everyone else is unaffected.

## What pkc-js needs

pkc-js has a Node runtime (Kubo, SQLite) and a browser runtime (Helia and libp2p in the page). The
browser runtime:

- dials secure WebSocket (`/tls/ws`) first, then WebTransport, and rejects WebRTC
  (`pkc-js/docs/reachability.md`);
- finds providers through delegated HTTP routers, not the DHT;
- stores blocks and caches in IndexedDB through `blockstore-idb` and localforage;
- signs and verifies Ed25519 with WebCrypto (`src/signer/signatures.ts`).

5chan, Seedit, the Forum and WeTube ship this build inside Capacitor on Android.

## What React Native has

| Need | Status | Source |
| --- | --- | --- |
| libp2p | Supported with limitations, by the maintainers' own statement. Their demo runs on Expo with WebSockets, TCP (`react-native-tcp-socket`), circuit relay and kad-dht. WebRTC works on devices only, since it needs native code. Last updated June 2025, on libp2p 2.x and Expo 53; pkc-js is on libp2p 3.x. | js-libp2p `doc/GETTING_STARTED.md`; <https://github.com/ipfs-shipyard/js-libp2p-react-native> |
| Polyfills the demo needed | `process`, async iterator, `getRandomValues`, `EventTarget`, `Event`, `CustomEvent`, `AbortSignal.timeout`, `throwIfAborted`, `Buffer`, `crypto.subtle`, `Promise.withResolvers`, plus Babel private-methods transform and Node built-in aliases. | demo `globals.js` |
| Secure WebSocket | Built into React Native. pkc-js tries it first, and seeders are required to announce it. | `pkc-js/docs/reachability.md` |
| TCP | Through a native module. A browser cannot dial TCP, so a native peer could reach providers the web app cannot. pkc-js has no runtime profile that uses it yet. | demo `App.js` |
| WebTransport | Not available in Hermes. Not required. | |
| WebAssembly | In Hermes since React Native 0.84 (February 2026), with Hermes v1 the default engine. | <https://www.callstack.com/events/react-native-0-84-and-other-news> |
| WebCrypto | `react-native-quick-crypto` provides `crypto.subtle` with Ed25519 and AES-GCM. | <https://margelo.com/blog/four-years-of-react-native-quick-crypto> |
| IndexedDB | Not built in. `indexeddbshim` over SQLite is a known approach; a storage adapter in pkc-js and the hooks is cleaner. | <https://github.com/indexeddbshim/indexeddbshim> |

## Fallback: a hidden WebView engine

The pkc-js browser build runs in a WebView exactly as it does in Capacitor today, bridged to a
native UI.

- WKWebView has had WebTransport since Safari 26.4 (March 2026):
  <https://webkit.org/blog/17862/webkit-features-for-safari-26-4/>
- WebView JavaScript freezes when the app goes to the background. Apple engineers describe it as
  by design, with a few seconds of grace since iOS 13, and the WebView must be attached to the view
  hierarchy to run at all. Android pauses WebView timers too.
  <https://github.com/react-native-webview/react-native-webview/issues/151>
- Expo DOM components (`"use dom"`) are a ready-made WebView bridge:
  <https://docs.expo.dev/guides/dom-components/>

Background suspension also affects option 1: iOS suspends the whole app, not only WebViews.

## Not evaluated

- `nodejs-mobile-react-native`, which embeds Node.js in the app and could run pkc-js's Node
  runtime: <https://github.com/nodejs-mobile/nodejs-mobile-react-native>

## Unknown until tested

Update 2026-11-26: the first item is answered for pkc-js, Helia and gossipsub. They run on Hermes in
the iOS simulator and the Android emulator with three small shims; see
[spike-results.md](spike-results.md). `bitsocial-react-hooks` is still untested.

- Whether pkc-js's browser build, Helia, gossipsub and `bitsocial-react-hooks` run on Hermes.
- Battery and mobile data cost of a libp2p peer while the app is open.
- Cold start to first post on a mid-range Android phone and an iPhone.
- Behaviour when the app returns from the background: reconnect time, lost subscriptions.

## Options, in order of preference

1. P2P in Hermes: pkc-js's browser runtime with polyfills, plus a React Native profile that adds
   TCP. Needs a storage adapter and probably a pkc-js PR (Rinse12 decides).
2. Hidden WebView engine bridged to a native UI.
3. The house stack (React 19, Vite, Capacitor, Electron) for the first release.

RPC-only native is considered only if all three fail. The spike tries options 1 and 2 so they can
be compared on real phones, not only option 2 after option 1 fails.
