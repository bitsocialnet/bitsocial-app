# Bitsocial app: plan

Phase 2 of the master plan: the flagship Twitter/X alternative, named **Bitsocial**.
Product direction is in `bitsocial-docs/flagship-bitsocial-app.md`; this file is the build plan.

Started 2026-11-26. Update it as decisions land: move items from "Open" to "Decided" with a date,
and tick milestones. Sections marked _unverified_ are assumptions a spike must confirm.

## 1. What we are building

A profile-based client: the home feed is posts from profiles the user follows, with communities in
their own tab. One TypeScript codebase for web, iOS and Android, a desktop build later. The UI is
deliberately close to Twitter/X in layout and interaction, in Bitsocial's own brand.

Rules that shape every later choice:

1. **A node is the only hard dependency.** Feed ranking, search, notifications for off-profile
   events, media upload and push are services behind an interface, each with a "none" setting.
   So are accounts, where "none" keeps the key on the device. The app must stay usable with only a
   node (chronological Following feed, profiles, threads, communities by address).
2. **No service receives a readable key.** The owner key signs posts and the profile's anchor
   record (BSIP-14), on the device. With a Bitsocial account (BSIP-26) the account service stores a
   copy encrypted with the user's password. It never receives the password and cannot reset it, but
   whoever holds the copy can try to guess a weak one. For a user who continues without email, no
   service holds a copy: the key is on the device and in any export the user makes.
3. **Nothing unverified is shown as verified.** Attribution comes from signatures, names from
   BSIP-10 resolution, counts from whoever computed them, labelled as such.
4. **No new protocol where configuration is enough.** A profile is a configured community; a
   repost is a crosspost. New wire formats go through a BSIP first.

## 2. Decisions

### Decided

| Topic | Decision |
| --- | --- |
| Name | The app is called Bitsocial. |
| Visibility | Public repository since 2026-12-10 (private before that). |
| Reference | `bluesky-social/social-app` is the reference for information architecture, screens and interaction details. |
| Native runtime | The native app must read and publish peer to peer with no RPC configured. RPC is an optional accelerator; Forge's fixed role is hosting the profile node. Decided 2026-11-26, see section 4. |

| Fork or rebuild | Rebuild, do not fork (section 3). Decided 2026-11-26. |
| Repo name | `bitsocialnet/bitsocial-app`. Decided 2026-11-26. |
| Domain | App moves to `bitsocial.net` and the about site to `about.bitsocial.net` at public beta, not before (section 9). Decided 2026-11-26. |
| License | GPL-3.0-or-later, like 5chan and Seedit. Decided 2026-11-26. |
| Stack | One Expo (React Native) + react-native-web app for web, iOS and Android, TypeScript `strict`. No web/native split. Decided 2026-12-06. |
| Shared native code | Polyfills, the class-field Babel fix, the storage adapter, foreground redial, the moderation layer and the media viewer live in `bitsocial-native`, a public npm package shared with Seedit native and 5chan native. Seedit native is built first and proves it. Plan: [`../bitsocial-native/PLAN.md`](../bitsocial-native/PLAN.md). Decided 2026-12-06. |
| Profiles | BSIP-14 author communities hosted on Forge RPC, with sign-up, ship on Seedit first, then here. The BSIP-14 helpers go into `bitsocial-react-hooks`, shared by Seedit web, Seedit native and this app. Decided 2026-12-06. |
| For You | A deterministic For You feed from a feed provider ships before public beta (M7), not after. The provider and its interface are proven on Seedit first, as `best` on `/s/all` (`bitsocial-algorithms/integrations/seedit.md`), so this app is its second client. Off and chronological Following stay available. Decided 2026-12-09. |
| Sign-in | A Bitsocial account (BSIP-26) with email and password, through Forge RPC, is the default, as in every Bitsocial client except 5chan: one account opens in all of them. **Continue without email** asks for a display name only and keeps the account on the device. The flow comes from [`@bitsocial/account-client`](https://github.com/bitsocialnet/account-client), like Seedit's. Decided 2026-12-29. |
| Mini Apps | Planned experiment in the flagship, starting with a [standalone web demo](mini-apps-demo/README.md). Test opening an activity, sharing a result and remixing separately. Public beta can ship with ordinary links. Decided 2026-12-31. |
| Translations | Fully translated from the first release in Seedit's 35 languages, with i18next and react-i18next and Seedit's `update-translations.js` workflow. Decided 2026-11-26. |

### Recommended (waiting on Tom)

| Topic | Recommendation | Why |
| --- | --- | --- |
| App Store license exception | Add a GPLv3 section 7 additional permission for app-store distribution in the first commit. | The FSF considers App Store terms incompatible with the GPL. The copyright holder can ship its own code anyway, but code from outside contributors would need the exception, and it is easiest to have it before the first outside contribution. |

Translation constraints for native: translations ship in the app bundle instead of being fetched
over HTTP as on Seedit's web build, and Arabic, Persian, Hebrew and Urdu need right-to-left
layout, which React Native applies only after an app restart.

### Open

Listed in section 10 with a recommendation each.

## 3. Fork or rebuild

**Rebuild in a new repository and read social-app while doing it.**

- The part of social-app that is "most of the work" for Bluesky is its data layer: queries,
  caches, optimistic updates, moderation and notifications over AT Protocol's AppView. None of it
  maps to Bitsocial, where there is no server that returns a hydrated post with counts and viewer
  state. We already have that layer: `bitsocial-react-hooks` on `pkc-js`.
- After replacing the data layer, a fork can no longer merge upstream, so it keeps the cost of a
  fork (their history, their feature surface, their branding to scrub) without the benefit.
- A large share of its screens have no Bitsocial primitive yet: custom feed generators, labelers,
  starter packs, DMs, hosted video, live status. In a fork these are deletions; in a rebuild they
  are simply not written.
- What is worth taking: the screen inventory and navigation shape, the responsive split between
  the desktop three-column layout and native tabs, composer behaviour, thread layout, list
  virtualization and scroll restoration, the lightbox, keyboard and bottom-sheet handling.
  Protocol-agnostic modules can be copied individually with attribution in
  `THIRD_PARTY_NOTICES.md`; components that take AT Protocol types are reference only.
- No Bluesky names, logos, illustrations or copy. The look comes from the Bitsocial brand.

Facts behind this, from social-app `main` at `bdeb25e` (2026-11-26, v1.139.0):

| Fact | Value |
| --- | --- |
| Size | 2,175 TS/TSX files, about 323k lines in `src/` |
| Protocol coupling | 697 files (32%) import AT Protocol types or clients: 159 of 239 in `state`, 198 of 436 in `screens`, 175 of 759 in `components` |
| Seam between UI and protocol | None. Components take lexicon types as props (`PostFeedItem` takes `app.bsky.feed.defs.PostView`), and moderation, `AtUri` and DID routing run through the UI. |
| Protocol-free parts | `src/alf` (their style system), the primitives in `src/components` (Dialog, Menu, Button, forms, Layout), `src/storage`, `src/platform` |
| License | Code is MIT, and the README gives forks its blessing on condition of a full rebrand. `ASSETS.md` carves out of MIT the UI icon set (`assets/icons/ui/`), the illustrations, `assets/images/` and all Bluesky marks. |
| Upstream pace | 219 commits in the last 30 days and about one repository-wide change a month (SDK swap, bundler swap, icon migrations, a 1,313-file PR in November) |
| Services it assumes | AppView for every hydrated read, PDS for writes, plus chat, video, push, link-card, GIF, labeler and feed-generator services |
| Web | Client-rendered SPA exported by Metro; a Go server (`bskyweb`) injects Open Graph tags per route. We use `bitsocial-previewer` for that instead. |

Their stack, as the reference point for ours: React Native 0.88, Expo 58, React 19.3,
react-native-web, React Navigation 7, TanStack Query, React Context for state, MMKV, Metro for web
and native, React Compiler, Jest with jest-expo and Maestro, oxlint, TypeScript strict.

So the icons must come from elsewhere in either case, and a copied module keeps its MIT notice.

## 4. Stack and the runtime constraint

Target: Expo + React Native + react-native-web, TypeScript `strict`, React Compiler on, Yarn 4
with the house dependency hardening (exact pins, age gate), oxlint, the shared AI workflow ported
from `bitsocial-forum`.

### Requirement: native works with no RPC configured

_Decided by Tom on 2026-11-26. It replaces the first draft of this section, which planned RPC-only
on native and wrongly said React Native could not run libp2p._

The native app must read and publish peer to peer, as the web apps do. RPC is an optional
accelerator the user can turn on. Reasons:

- A downloaded app whose only path is one WebSocket to Forge stops working when Forge is down,
  blocked in a country or ordered offline. Few users change a default node, so for most phones the
  app's availability would be Forge's availability.
- The default node would see what every user reads and the signer of everything they publish.
- Custody does not depend on the node: no service receives a readable key (rule 2), and a
  profile moves between nodes without changing address.

What still needs an always-on node in any design: the user's own profile. A phone cannot host a
community (iOS suspends sockets in the background), so the profile node is Forge RPC by default or
the user's own node. Creating and configuring the profile goes over RPC. With the reply-able
configuration the owner can post to it over pubsub, so day-to-day posting does not need RPC. If the
profile node is down, the owner cannot post to their profile until it is back or moved; reading
everyone else is unaffected.

### What pkc-js needs, and what React Native has

pkc-js has two runtimes: Node (full node with Kubo and SQLite) and browser (Helia/libp2p in the
page). The browser runtime dials secure WebSocket first, then WebTransport, rejects WebRTC, finds
providers through HTTP routers, stores in IndexedDB through localforage and uses WebCrypto. All
four existing clients ship that build inside Capacitor on Android.

Researched 2026-11-26:

| Need | React Native today | Source |
| --- | --- | --- |
| libp2p itself | Supported with caveats, by the maintainers' own statement. Their demo runs on Expo with WebSockets, **TCP** (`react-native-tcp-socket`), circuit relay and kad-dht; WebRTC works on devices only. Demo last updated June 2025 on libp2p 2.x, Expo 53. | js-libp2p `doc/GETTING_STARTED.md`; `ipfs-shipyard/js-libp2p-react-native` |
| Secure WebSocket to community nodes | Built in. This is the transport pkc-js tries first, and the one seeders are required to announce. | `pkc-js/docs/reachability.md` |
| TCP | Available through a native module. A browser cannot dial TCP, so a native peer could reach providers the web app cannot. pkc-js has no runtime profile that uses it. | demo `App.js` |
| WebTransport | Not available in Hermes. Not required, since secure WebSocket comes first. | |
| WebAssembly | In Hermes since React Native 0.84 (February 2026, Hermes v1 by default). | Callstack release notes |
| WebCrypto | `react-native-quick-crypto` provides `crypto.subtle` including Ed25519 and AES-GCM; the libp2p demo uses `@peculiar/webcrypto`. | Margelo |
| IndexedDB | Not built in. `indexeddbshim` over SQLite exists; a storage adapter in pkc-js and the hooks is cleaner. | |
| WebView engine | WKWebView has WebTransport since Safari 26.4 (March 2026). Its JavaScript freezes when the app is in the background and it must be attached to the view hierarchy. | WebKit blog; Apple forums |

Not verified by anyone as far as the search shows: pkc-js's browser build, Helia, gossipsub and
`bitsocial-react-hooks` running on Hermes, and what a libp2p peer costs in battery and mobile data.

### First spike result (2026-11-26)

Option 1 works on the iOS simulator and the Android emulator: pkc-js's browser build in Hermes,
with no RPC, gateways or pubsub providers, loaded communities and published a post and a reply that
the community accepted, over one secure WebSocket, in 3.6 s (iOS) and 6.3 s (Android) from app
start. Option 2 also works on both, though the Android WebView's first load took 69.5 s for an
unexplained reason. On Tom's iPhone 15 Pro Max, a release build reached an accepted reply in about
4 s from launch on Wi-Fi and 3.7 s from JavaScript start on mobile data; after more than a minute in
the background the connection is gone and the app must redial. Option 1 stays preferred. It took three runtime shims for generic
libp2p-on-Expo bugs (class fields compiled as assignments, React Native's missing
`WebSocket.bufferedAmount`). Details, fixes and what is still untested (real phones, battery and
data, background, persistent storage) are in
[docs/research/spike-results.md](docs/research/spike-results.md).

### Options, in order of preference

1. **P2P in Hermes.** pkc-js's browser runtime with polyfills, plus a React Native profile that
   adds TCP. Needs a storage adapter and probably a pkc-js PR (Rinse12 decides).
2. **Hidden WebView engine.** The pkc-js browser build runs in a WebView as it does in Capacitor
   today, bridged to a native UI. The P2P part is proven; the bridge and its lifecycle are the work.
3. **If neither works: the house stack** (React 19 + Vite + hooks, Capacitor, Electron) for the
   first release. A P2P app that feels less native fits the mission better than a native app that
   depends on our server. RPC-only native is the last choice.

In every option the hooks need a storage driver that is not IndexedDB on native, and Forge RPC must
serve real reads and publishes before RPC mode is useful (they run on its SQLite mock today,
`forge-rpc-server/docs/MVP_LIMITATIONS.md`).

Desktop: Electron around the web build with a bundled full node, as 5chan and Seedit do. This is
the self-hosting path and comes after public beta.

## 5. Feature to protocol map

| Twitter/X | Bitsocial | State on 2026-11-26 |
| --- | --- | --- |
| Account | Ed25519 author key, opened by a Bitsocial account (BSIP-26) or kept on the device only; hooks accounts, export and import | Sign-in works on web in Seedit, Bitsocial Forum and others, waiting for Forge RPC to open. Native needs storage, a backup flow and native Argon2 (section 7). |
| Handle | `.bso` name (BSIP-13, BSIP-10); key address until the user has one | Registry on Sepolia, not on mainnet. |
| Profile page | BSIP-14 author community at the author's key: `title`, `description`, `suggested.avatarUrl`, `suggested.bannerUrl`, `suggested.uiType: "author"` | In pkc-js since 0.0.119. Forge RPC hosting is design notes only. No hooks helpers. |
| Post | A post the owner publishes to their own profile | Works in pkc-js. |
| Reply | A reply in the community that holds the parent (for a profile post, the parent author's reply-able profile), plus a crosspost into the replier's own profile for their Replies tab | Needs the reply-able configuration and a challenge for strangers as the Forge default. |
| Repost | Bare crosspost (BSIP-12) into the reposter's profile | pkc-js and `createCrosspost` exist. |
| Quote | Crosspost with content | Same. |
| Like | Vote (BSIP-6) on the post where it lives; the profile must add `vote: true` to its exclusions | Possible. Counts are tallied by the author's own node: open question 2. |
| Follow | v0: a local list of profile addresses (like Seedit subscriptions). Public follows wait for the profile/follow BSIP (`bitsocial-graph`, steps v3–v4). | Local list works today. No follower counts without a graph provider. |
| Following feed | `useFeed` over the followed profiles' addresses, newest first, re-sorted by `crosspost.comment.timestamp` for mirrored entries | Exists. Cost with hundreds of profiles is unmeasured for this use. |
| For You | Feed provider returning a skeleton of references (`bitsocial-algorithms`) | Not built. Deterministic provider, proven on Seedit `best` first; in this app from M4 and required for public beta. A learned ranker is not planned for 2027. |
| Communities tab | Ordinary communities; a `bitsocial` directory namespace (BSIP-19) ranked by pubsub voting (BSIP-18) | Pattern runs on 5chan (testnet voting). Namespace and list files to create. |
| Notifications | Replies to own posts: read from the user's own profile, no service. Mentions, likes, reposts, quotes elsewhere: an index provider. | First part exists in hooks. Second part needs a provider (`bitsocial-indexer` is the candidate). |
| Search | Indexer search API, providers ranked like `5chan-search-providers.json` | Exists for 5chan. |
| Media | Upload to Forge Images, post the link; provider replaceable | Exists. |
| Share links | `bitsocial-previewer` tenant for Open Graph cards | Exists. |
| Verified badge | Verified `.bso` name; a MintPass for captcha-free posting and voting | MintPass contract exists; needs a deployment for this app. |
| Hide a reply | The profile owner moderates replies in their own profile (BSIP-8) | Works in pkc-js. |
| Edit, delete | BSIP-7 | Works. |
| Block, mute, bookmarks | Local only; never published | To build. |
| DMs | `bitsocial-chat` | Out of scope for the first release. |
| Tips | `tipping/v1` | Out of scope until the bitbones experiment has run. |
| Mini Apps (experiment) | A profile post with a signed BSIP-2 link opens a self-contained activity on request. The reader can take a suggestion into the usual reply editor. | [Five local examples](mini-apps-demo/README.md). The [draft](https://github.com/bitsocialnet/BSIPs/issues/102) covers launch and a reply suggestion. Remix rights and version references are [research questions](docs/research/mini-apps.md#what-a-remix-must-preserve). |

Rules the client must implement from BSIP-14 and BSIP-12, because getting them wrong forges
authorship: attribute an entry to the owner only when the entry's signer equals the profile's
identity key; identify a profile's owner by key or a verified name, never by its title or avatar;
look profiles up on demand and cache the verdict (negative for about a day); never mirror a
comment that carries `pseudonymityMode`; render the three tier-2 states for self-signed entries as
the author's own copy.

## 6. Architecture

```
src/navigation/      routes and navigators, one route table for web and native
src/ui/              design tokens, primitives, layout shells (three-column web, tabs native)
src/features/        feed, thread, profile, composer, communities, notifications, search, settings
src/protocol/        the only code that imports bitsocial-react-hooks or pkc-js
src/services/        accounts, feed, index, media, push, names: an interface plus a "none" implementation each
src/platform/        storage, crypto, network status, file picking: .web.ts and .native.ts pairs
```

- `src/protocol/` turns protocol records into app view models (`Post`, `Profile`, `FeedItem`,
  `ThreadNode`) that carry their verification state. Screens and components never receive raw
  pkc-js objects. This is the seam social-app lacks and the reason its components cannot be reused
  as they are.
- Missing protocol capabilities are added upstream, not worked around here: hooks changes in
  `bitsocial-react-hooks`, pkc-js changes as PRs for Rinse12 to decide.
- Every service setting is user-visible: provider, endpoint, and off.

## 7. What the app waits on

| Dependency | Needed for | Owner | State |
| --- | --- | --- | --- |
| Native runtime (polyfills, class-field fix, storage adapter, foreground redial; TCP profile later) | Native P2P | `bitsocial-native`, built with Seedit native first; pkc-js changes as PRs, Rinse12 decides | Spike shims exist; planned in `../bitsocial-native/PLAN.md` |
| Forge RPC serving real reads and publishes | RPC mode as an optional accelerator | Forge | Mock today |
| Forge RPC accounts (BSIP-26) open to the public, with this app's hostname on the sign-up's bot check | Onboarding | Forge | Behind a beta password |
| `@bitsocial/account-client` on native: it runs Argon2id as WebAssembly, in a web worker. `react-native-quick-crypto` 1.1.10, already in the spike, has a native Argon2; the package would need a way to be given it. _Unverified:_ that both give the same key | Sign-in on iOS and Android | `account-client`, tested here | Not started |
| Forge RPC profile hosting: BSIP-14 config (feed-only or reply-able plus votes), anchor signed by the client, created on first need | Onboarding | Forge | Design notes; delegated communities over RPC already work |
| hooks: storage driver injection, React Native entry | Native | hooks | Not started |
| hooks: BSIP-14 helpers (profile lookup with verdict cache, attribution, mirror on publish, backfill, karma) | Profiles | hooks, shared with Seedit web and Seedit native | Not started; ships on Seedit web first |
| `.bso` registry on mainnet | Handles | Rinse12 | Sepolia |
| Pubsub voting on mainnet, a pass for this app | Directory ranking | Tom, Rinse12 | Testnet |
| Index provider with mentions, quotes, reposts, likes by target | Notifications, search | Forge | Indexer exists; these queries do not |
| Profile/follow BSIP | Public follows, follower counts | BSIPs | Not drafted |
| Feed provider (deterministic, skeleton endpoint separate from the node RPC) | For You; the home feed of a user who follows nobody | Forge, `bitsocial-algorithms`; Seedit `best` on `/s/all` is its first client | Not built |

The pkc-js runtime, profile hosting and the hooks storage driver gate the first usable native
build. The rest degrade a feature without blocking.

## 8. Milestones

Dates are estimates for one developer working with agents, and they assume Forge RPC ships first.

**Mini Apps run alongside these milestones.** The [experiment](docs/research/mini-apps.md)
can start on a profile without waiting for a Seedit community. The optional steps below use
the existing feed, thread and composer. None changes a milestone's exit criteria. Keep ordinary
links available at every step and leave execution off on platforms that have not passed review.

### M0. Decisions and runtime spike (target: mid December 2026)

- Settle the "Recommended" rows in section 2.
- Throwaway Expo app, no UI work: create an account, load one ordinary community and one BSIP-14
  profile, publish a post through a challenge.
- Step 1: start from `ipfs-shipyard/js-libp2p-react-native`, bring it to current libp2p and React
  Native, and connect to a Bitsocial seeder over secure WebSocket and over TCP.
- Step 2: pkc-js browser runtime on Hermes with no RPC configured (option 1), and the hidden
  WebView engine (option 2), so the two can be compared on real phones.
- Step 3: the same flows on web with browser P2P, and everywhere in RPC mode against a local
  `bitsocial-cli` daemon.
- Run on a real iPhone and a mid-range Android phone, not only simulators. Write down every
  polyfill, every Metro resolution problem, web bundle size, cold-start time to first post, and
  battery and data use over 30 minutes of reading.

Exit: with no RPC configured, a phone loads a profile and publishes a reply on iOS and Android, by
option 1 or 2. Otherwise a written reason and the choice of option 3.

### M1. Foundation (January 2027)

- Repository scaffold: TypeScript strict, lint, tests, CI, AI workflow, Portless dev URL.
- i18n with all 35 locales and right-to-left layout from the first screen; no hard-coded strings.
- Design system: tokens, type scale, light and dark, the primitives the screens need.
- App shell and routes on web and native; URL scheme with reserved top-level paths.
- `src/protocol/` view models with a mock source, so screens can be built before services exist.
- Mini Apps experiment. Use the [standalone demo](mini-apps-demo/README.md) to compare a link
  and an interactive post. Reserve an optional launch action on the link card and a way to
  restore focus and scroll. Keep the demo separate from the Expo runtime.

Exit: every screen in the first release exists as a navigable shell on web, iOS and Android.

### M2. Read-only client (February 2027)

- Profile screen with BSIP-14 verification, attribution and entry states.
- Thread screen. Following feed from a local follow list. Community screen.
- Demo profiles seeded on our own node. Following-feed cost measured at 50, 200 and 500 profiles.
- Private web preview.
- Mini Apps experiment. Behind a web-only switch, try reviewed examples on original profile
  posts. No provider request, frame or app execution on scroll. Show the real domain before a
  connection. Test close, unavailable content, blocking and ordinary-link fallback.

Exit: a signed-out visitor can read real profiles, threads and communities on all three platforms.

### M3. Identity and publishing (March 2027)

- Onboarding: sign up or log in with a Bitsocial account, or continue without email; key backup;
  optional `.bso` name; profile creation on Forge RPC.
- Compose, reply, repost, quote, like, edit, delete, image upload.
- Challenge UI, pending and failed states, retry.
- Settings: node, services, account export and import.
- Mini Apps experiment. Try a marked link from the composer and a user-reviewed result reply.
  Keep the posting identity, destination and challenges in the client. Separately test creating
  a variant from a willing author's template. Keep pasted code in the local demo.

Exit: two people on different devices can hold a conversation end to end.

### M4. Graph and discovery v0 (April 2027)

- Follow and unfollow, suggested profiles from a curated list (BSIP-15), search through an indexer.
- Notifications: replies from the user's own profile; other kinds if the index provider is ready.
- Block and mute, local.
- For You tab through the feed service interface, against the provider already serving Seedit
  `best`: skeleton in, hydrate and verify through the app's own node path, provider and algorithm
  named in the UI, local blocks and mutes applied after ranking. It is the default home tab for a
  user who follows nobody. Selector settings: provider, custom endpoint, off.
- The "none" setting still gives a working app (section 11, CI job).

If the provider is not serving Seedit by M4, the For You tab moves to M6. It does not move past M7.

### M5. Communities (April to May 2027)

- Communities tab, `bitsocial` directory namespace, voting with a pass, posting to a community with
  the profile-mirroring rule from open question 3.

### M6. Private alpha (May 2027)

- Web preview, Android APK, TestFlight. Performance budget, accessibility pass, translations,
  share-link previews, opt-in crash reports.
- Mini Apps experiment. Run the [reader and creator trials](docs/research/mini-apps.md#private-alpha-trials)
  with consenting participants. Try the same link on Seedit web when a community opts in.
  Record usefulness, repeat use, attribution mistakes and the cost of moderation.

### M7. Public beta

- Domain swap (section 9), store submissions, repository visibility decision, desktop build.
- Requires the For You tab from M4: public beta does not open with an empty home feed for new
  users.
- Mini Apps decision. Enable only the combinations of app, capability and platform that show
  value and pass the [release checks](docs/research/mini-apps.md#release-checks). Defer the
  remainder without delaying beta. A web launch does not authorize native execution.

### Later

Personalized For You (client-held action sequence, on-device ranking over provider candidates), a
second feed provider and a provider directory, public follows after the BSIP, push notifications, DMs, tipping.

For Mini Apps, evaluate content-addressed versions, opt-in remix tools and AI-assisted creation
against observed author demand. Consider accounts, shared state and notifications separately.

## 9. Domain move

Do it once, at public beta:

1. `about.bitsocial.net` serves the current site (Vercel project still named `bitsocial-web`).
2. Path-preserving permanent redirects from every existing `bitsocial.net` path to the new host.
   The app's router reserves those paths so a profile can never shadow them.
3. The app takes the apex. `/.well-known` files for iOS universal links and Android app links are
   served from it, so the native apps must not ship with another domain baked in.
4. Docs, READMEs, the 35 translated sites and the cross-site llms files are updated to the new
   about URL.

The app keeps its keys in origin-scoped storage, so nothing else may be served from the apex
origin once the app is there. Subdomains are separate origins and are fine.

Until then: Portless locally, then a private preview host.

## 10. Open questions

1. ~~Is RPC-only on native acceptable?~~ Decided 2026-11-26: no. Native must work with no RPC
   configured (section 4). RPC-only native is considered only if options 1 to 3 all fail.
2. **Likes.** A like on a profile post is counted by the author's own node, so an author can
   inflate their own counts. Options: accept and label counts as reported by the profile; or treat
   likes as public records in the liker's profile and count them through a graph provider, like
   follows. Recommendation: ship the first, design the second with the follow BSIP.
3. **Do community posts appear on the author's profile?** X keeps them out. BSIP-14 makes mirroring
   a client choice. Recommendation: mirror non-pseudonymous community posts by default (it is the
   author's backup), show them in the profile with the community named, and let the author switch
   it off per post. Pseudonymous posts are never mirrored.
4. **Default profile configuration.** Recommendation: reply-able plus votes, with Spam Blocker as
   the challenge for strangers, the same default WeTube channels want from Forge RPC.
5. **Pseudonymous communities when RPC is on.** Publishing through a hosted RPC shows the host the
   real signer before the community replaces it with an alias. Recommendation: always publish to
   such communities over the device's own P2P path, even when RPC is enabled for reads.
6. **Who runs the index and notification provider, and with what retention.** Needed before M4.
7. **iOS App Store.** See section 13. Web and Android first; do not put iOS on the critical path.
8. **Key loss.** The owner key has no rotation (BSIP-14). A Bitsocial account brings the key back
   with the email and password, but Forge cannot recover a forgotten password. Recommendation:
   offer the key backup to everyone at onboarding, and require it from users who continue without
   email, with an encrypted export they store themself.

## 11. Risks

| Risk | Mitigation |
| --- | --- |
| pkc-js or the hooks do not run on Hermes | M0 exists to find out before any UI is written; options 2 and 3 in section 4 are the fallbacks. |
| A libp2p peer drains battery or mobile data | Measured in M0. RPC as an opt-in accelerator; a feed provider can cut the number of profiles fetched. |
| Following hundreds of profiles is slow or heavy | Measure in M2; a feed provider can return a skeleton so the client fetches only what it shows. |
| A profile with an offline node and no seeders is unreachable | Forge RPC hosting by default; followers' nodes and seeders cache current state. |
| An empty network at launch | Communities from 5chan and Seedit are readable on day one; seed profiles before alpha; For You gives a new user a non-empty home feed before they follow anyone. |
| An interactive post tracks readers, impersonates the client or monopolizes the feed | No automatic execution or provider preview. Keep host controls outside the app. Require isolation, a working stop control and per-platform review. Fall back to the link. |
| Forge's services become de facto mandatory | Rule 1 in section 1 is tested: a CI job runs the app with every service set to "none", accounts included. |
| Scope creep toward social-app's feature list | Section 5 is the scope. Anything not in it needs a line added there first. |

## 12. Next actions

1. Tom: answer the "Recommended" rows in section 2 (fork or rebuild, stack, repo name, domain,
   license, i18n).
2. M0 spike in a scratch directory, results appended here as section 14.
3. Port the `forge-rpc-server` profile requirements into issues once the spike has run.

## 13. iOS App Store

Decided with Tom on 2026-11-26: iOS is not on the critical path (web and Android first), and the
iOS app has no tipping, pass purchases or `.bso` purchases. Sources and the Damus precedent are in
[docs/research/app-store-review.md](docs/research/app-store-review.md); the native runtime research
is in [docs/research/native-p2p-runtime.md](docs/research/native-p2p-runtime.md).

Apple reviews what the app does, not how its data travels. P2P or RPC makes no difference to the
rule that applies, guideline 1.2 (text as of 2026-10-16). An app with user-generated content must
have:

1. a method for filtering objectionable material,
2. a way to report content, with timely responses,
3. the ability to block abusive users,
4. published contact information.

The developer is also held responsible for removing violating content, and adult content must be
hidden by default and switchable only from a website, not in the app.

Precedent: Damus, the Nostr client. Nostr clients read from relays, which are servers, and that did
not help: Apple rejected Damus repeatedly until it added in-app flagging and an abuse policy, then
approved it in February 2023. In June 2023 Apple threatened removal over tips attached to posts
(guideline 3.1.1, in-app purchase). It was also pulled from the China store at the regulator's
demand.

What this means for the plan:

- Moderation for the store build is a client-side layer that works the same over P2P and RPC:
  local block and mute, a report action, and a default label and blocklist provider (Forge) that
  the client applies to whatever it fetched. This is the label provider of `bitsocial-algorithms`,
  on by default in store builds.
- A report goes to the community's or profile's own moderators and to the default label provider,
  which is what makes "timely response" and "remove content" true for us.
- Changing or disabling the label provider, and showing adult content, are settings on the web,
  not in the iOS app.
- No tipping on posts and no purchase of a pass or a `.bso` name inside the iOS app; link out where
  the rules allow it. Anything wallet-like needs an organization developer account (3.1.5).
- Terms of use with a no-abuse clause, shown at onboarding.

The tension to accept knowingly: the iOS build ships with a default filter that Forge controls. The
filter is a client setting and not protocol state, so other builds and the web app are unaffected.
Approval is still not guaranteed; reviewers have discretion.
