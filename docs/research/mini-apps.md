# Bitsocial Mini Apps

**Deferred proposal · 2026-12-27.** No implementation or launch date. The flagship can reach
[public beta](../../PLAN.md#8-milestones) with ordinary links. Revisit this when a Seedit community
wants to run a recurring activity and someone is ready to maintain it.

[Cross-client tracker](https://github.com/bitsocialnet/bitsocial-app/issues/4) ·
[BSIP discussion](https://github.com/bitsocialnet/BSIPs/issues/102) ·
[Unnumbered draft](https://github.com/bitsocialnet/BSIPs/blob/868956c03abb8191b256ba703f2cd422c3b1064e/BSIPS/bsip-draft_mini-apps.md)

**Recommended order.** Improve [feedback](#feedback-independently) when support needs it. For
Mini Apps, [test one activity on Seedit](#work-in-order-when-resumed), then check portability in
the flagship. Leave 5chan optional. If the experiment stops at any stage, old posts still work.

## What a reader would see

A moderator posts a daily logic puzzle on Seedit. The title, host and discussion look like an
ordinary link post. The reader chooses **Open app**, solves it without creating an account,
then chooses **Draft reply**. Seedit opens its own editor with "Solved in 4 moves". The reader
can change the text or discard it. Closing the puzzle returns to the same post and scroll position.
Anyone using a client without Mini Apps can follow the link and join the same discussion.

This is the experiment. Does keeping the activity next to its discussion lead to a conversation
worth coming back to? If opening a website works just as well, keep ordinary links.

| State | Example text in the client's own UI | Reader's choices |
| --- | --- | --- |
| Scrolling | **Daily puzzle 42** · puzzles.example | Read comments, visit website, open app |
| Before connecting | Opening this app connects to puzzles.example. The site can see your IP address. | Open, cancel |
| Playing | **puzzles.example** · Third-party app | Close, block site, report post |
| Result offered | **Suggested reply** · Solved in 4 moves | Draft reply, dismiss |
| In the editor | **Public reply to Daily puzzle 42** · Show the active identity and destination | Edit, post, cancel |
| App unavailable | This activity couldn't open here. | Visit website, return to thread |

Use the site's actual domain even when the app calls itself "Bitsocial". Before launch, the
title comes from the post. Never fetch an icon or app name to decorate this card while scrolling.

## Two projects with different audiences

| Project | Who builds it | Who controls the data | First useful outcome |
| --- | --- | --- | --- |
| Report a bug | Client maintainers | The person sending the report chooses what to disclose and to whom | A maintainer can reproduce a failure without asking for the build and platform. |
| Interactive posts | Independent app authors and host clients | A third party serves the activity. The client controls identity and publishing. | The same puzzle link works in two clients and degrades to a website everywhere else. |

Build the feedback flow whenever support needs it. It can ship independently. Giving third-party
apps the diagnostics needed by a bug reporter would create a privacy problem for every reader.

## Where each client fits

| Client | First surface to try | What stays unchanged | When to proceed |
| --- | --- | --- | --- |
| Seedit | A moderator posts a weekly or daily puzzle in a community accepting web links. Try an explicit button on the modern link card and a user-opened expando in the classic UI. | The post title opens the thread. Comments, votes, spoiler controls and moderation remain native. | Start here once a community and an app author commit to a trial. |
| Bitsocial flagship | A profile shares the same puzzle. Use a compact link card on web. A reply stays attached to the original conversation. | Text and replies take priority. No new tab, feed ranking signal, account requirement or launch dependency. | Only after Seedit shows value. Test on original posts first. Leave reposts as ordinary links until attribution and moderation are clear. |
| 5chan | Only at a board's request. Consider a puzzle in a thread on a board that accepts app URLs. Keep the catalog static. | No global Apps button, account prompt, automatic preview or change to attachment rules. | Defer unless a board demonstrates demand and its rules permit the link. Retain the plain-link experience indefinitely otherwise. |

At the review date, [64 of 65 directory defaults](https://github.com/bitsocialnet/5chan/blob/a8bdf37c6c1457afc46b532ac0436f534b804fb6/src/data/5chan-directories/5chan-directories-defaults.json)
set `requirePostLinkIsMedia`. The exception is the Flash directory. Those are directory defaults.
Check the actual community's features and rules before a trial. A web app cannot be passed off as
an image. An inline URL in the body remains ordinary text or a link under this proposal.

## Feedback, independently

1. **Enter from existing UI.** Keep Feedback where people already look. Add a shortcut alongside
   an error when useful. [5chan](https://github.com/bitsocialnet/5chan/blob/a8bdf37c6c1457afc46b532ac0436f534b804fb6/src/components/site-legal-meta/site-legal-meta.tsx#L28-L39)
   points to the public `/q/` board. [Seedit](https://github.com/bitsocialnet/seedit/blob/208ffad7232378e99edba5fc67ca6aab6ed048e7/src/components/modern-layout/modern-nav.tsx#L31-L39)
   and [WeTube](https://github.com/bitsocialnet/wetube/blob/6c209d7980ef93e493929d6597c731b6cd5b6a24/src/components/account-menu/account-menu.tsx#L132-L137)
   point to public GitHub issues. Keep those routes available for public discussion.
2. **Ask what happened and what was expected.** A suggestion needs only text. For a bug, prepare
   a local preview with app name, release or build, broad platform, screen type such as "thread",
   and an allowlisted error code when available. Allow removal of every diagnostic. Never collect
   raw logs, addresses, identifiers, full URLs, account exports, private keys, drafts or RPC config.
3. **Show the recipient and visibility before sending.** Default to a local draft. For a public
   report offer a text-only draft with a prominent public label and no automatic diagnostics.
   Never publish silently. A private option needs a named maintainer inbox, access controls,
   retention and deletion rules, abuse handling and a tested contact path for sensitive reports.
   Until then offer local copy and the existing public routes. Never silently retry in public.
4. **Keep attachments deliberate.** For a future private route, let the user select, review,
   crop and remove screenshots before any upload. Strip file metadata. Explain that pixels can
   still identify people. No automatic capture or third-party image host.
5. **Verify before release.** Test an offline failure, cancel, retry without duplication, a URL
   containing a private query, a sensitive error, a removed attachment and a public submission.
   Inspect what actually leaves the device. Triage by app, build and symptom. Track whether the
   recipient still needs a follow-up to reproduce it.

## Why a Bitsocial convention

Reddit's [Devvit interactive posts](https://developers.reddit.com/docs/capabilities/interactive-posts/interactive_posts_overview)
support a splash screen or inline experience, post data and user actions. Its
[scoreboard example](https://support.reddithelp.com/hc/en-us/articles/28292447722644-Features-available-in-sports-communities)
shows how a moderator can bring an activity to a community. Borrow the moderator-led trial and
clear launch action. A normal Bitsocial post suffices for the first trial. No installation service,
hosted database or privileged moderator API is necessary.

Farcaster's [Bug Button announcement](https://farcaster.xyz/farcaster/0xb61cea29) and
[manifest](https://ns-feedback.vercel.app/.well-known/farcaster.json) illustrate a tool launched from
client UI. Farcaster renamed [Frames v2](https://github.com/farcasterxyz/protocol/discussions/205)
to Mini Apps. Its [feed cards](https://miniapps.farcaster.xyz/docs/specification) offer another
entry point. A reader taps a button to open a web app inside the client. Its
[SDK context](https://miniapps.farcaster.xyz/docs/sdk/context)
assumes Farcaster accounts. Bitsocial should recognize its own explicit links, with no automatic
Farcaster discovery, compatibility bridge, shared identifiers or dependency on another network.
Authors can reuse their web code. The reader sees the actual provider and the client they are using.

## Berners and the next puzzle author

On [Berners](https://berners.app/), the interactive HTML page is the post. Readers can play it,
change it and publish their own version. [This remix](https://berners.app/b/jE1gCpn) credits and
links to [the original](https://berners.app/b/jC9uFHx). The [launch announcement](https://x.com/0xLamps/status/2130868688299651565)
calls each page a Bern. The [pitch](https://x.com/kramnotmark/status/2137306560657514609) bets
that AI will help people create these pages and that agents will reuse code and prompts from
earlier posts. Visible versions show how attribution works. Demand for agent reuse is still an
open question.

[Pulse Check](https://berners.app/b/3c7tYmd) asks players to share scores in the comments, much
like the proposed Seedit trial. Berners adds a second question. Would a player make tomorrow's
puzzle? A willing author could share a reusable template alongside the ordinary link. See whether
another community member publishes a variation, credits the original and gets others to play.
This can be tested without building an editor or running HTML in the feed.

[Berners’ terms](https://berners.app/terms) grant permission to remix within that service.
A signed Bitsocial link alone grants no such permission and the page can change. Before adding
a remix action, decide how authors opt in and how a new post identifies the exact version used.

## What to standardize

The [Application proposal](https://github.com/bitsocialnet/BSIPs/issues/102)
is open for discussion. Its choices are hypotheses to recheck before coding.
The first version deliberately tests a self-contained activity. A live scoreboard, networked
poll or collaborative drawing board would need a separate design for shared state and privacy.

- Use the signed [BSIP-2 link](https://github.com/bitsocialnet/BSIPs/blob/master/BSIPS/bsip-2.md).
  An explicit fragment lets the client recognize the offer without probing websites on scroll.
  Leave the URL intact for clients that just open links. No new pkc-js publication or indexer.
- Start with a self-contained puzzle from a static host. Loading contacts the provider only after
  consent. The client shows the domain before connecting and owns the close and report controls.
  The provider can change the files. A signed link authenticates the URL alone.
- The only optional social action proposes text for one reply. The reader initiates the handoff,
  chooses whether to post and completes the usual community challenges. No user ID, wallet, RPC,
  posting key, challenge answer, private report data or publication result crosses into the app.
- Keep protocol rules independent of the pilot's small set of enabled sites. Anyone can publish
  the files. Every client can decline to run them, and ordinary community moderation still applies.
  A shared TypeScript library could implement the convention later. The specification must also
  be usable without that library.

Two precedents in the clients are [Seedit's link card](https://github.com/bitsocialnet/seedit/blob/208ffad7232378e99edba5fc67ca6aab6ed048e7/src/components/modern-post-card/modern-post-card.tsx#L231-L277)
and [5chan's iframe challenge](https://github.com/bitsocialnet/5chan/blob/a8bdf37c6c1457afc46b532ac0436f534b804fb6/src/components/challenge-modal/challenge-modal.tsx#L199-L247).
Keep the challenge's trust list, address substitution and permissions separate. A publisher
answering a community challenge grants no access to an app a reader opens.

## Work in order when resumed

The [tracker](https://github.com/bitsocialnet/bitsocial-app/issues/4) links the client issues.
The roles describe ownership for planning, with no commitment from any maintainer.
Start by rechecking the current BSIPs, client link handling,
community rules and store guidelines. The sources above describe the initial research.

| Done | Work and owner | Exit evidence |
| --- | --- | --- |
| [ ] | 1. Product and moderators. Find a willing Seedit community and puzzle author. Compare an ordinary website, a native puzzle and a Mini App on paper. | Readers can explain who runs it, what is public and how to go back. Record why a reusable format is worth the cost. |
| [ ] | 2. BSIP author. Check for overlapping proposals and revise the draft based on [the discussion](https://github.com/bitsocialnet/BSIPs/issues/102). | A second client maintainer can describe the same launch and fallback. Record disagreements. Follow [BSIP-1](https://github.com/bitsocialnet/BSIPs/blob/master/BSIPS/bsip-1.md) for submission and numbering. |
| [ ] | 3. Web host maintainer. Test isolation in a disposable harness with no real accounts. Compare an inert link and a self-contained activity. | Pass the release checks below in Chromium, Firefox and WebKit. If containment or accessibility fails, stop at links. |
| [ ] | 4. App author and host maintainer. Build one static puzzle, a plain website fallback, sample files, a validator and minimal SDK helpers. | A second author can publish without our servers or SDK. Two independent readers agree on the draft's examples. |
| [ ] | 5. Seedit. Enable the trial on web for a willing community in both interfaces. Provide an off switch and moderator instructions. | Compare with ordinary link posts for two recurring rounds. Record completion, voluntary discussion, confusion, complaints and support burden. Keep the feature off elsewhere. |
| [ ] | 6. Flagship. Only if the trial succeeds, open the same URL on a profile in an independent web client. | No app changes needed. Both clients pass the examples, preserve the thread and work with the feature disabled. Check profile mirroring rules before adding reposts. |
| [ ] | 7. Host maintainers. Decide separately on 5chan, desktop, Android and iOS. Publish a developer guide, user controls, support contacts and rollback steps for enabled targets. | Each enabled target meets its own release checks. Record exclusions. Keep unsupported targets on links. |
| [ ] | 8. BSIP author. Reconcile deployed behavior with the proposal and document versions and remaining objections. | Seek Review and later Last Call only as [the process](https://github.com/bitsocialnet/BSIPs/blob/master/BSIPS/bsip-1.md#entering-last-call) permits. Withdraw or defer if adoption stalls. |

**Decision after the pilot.** Ask the moderator to choose between repeating with the app or the
ordinary link. Observe consenting participants solving and sharing on each path. Count only
aggregate observations and public replies, without cross-site tracking or linked identities.
Proceed if readers understand the destination and visibility, finish with less friction and the
moderator wants another round. Record the sample and uncertainty. Stop if the link works as well,
the feature distracts from discussion, or any privacy or isolation check fails.

## Release checks

- **Feed and fallback.** With a cold cache, scroll past 100 cards. Compare requests, frame
  creation, memory and scrolling with plain links. Expect zero app fetches or app runtimes before
  a click. Check spoilers, blocked hosts, removed posts, offline mode, unsupported versions,
  timeout, unavailable files and a client with no support. Closing must restore focus and position.
- **Reader control.** Check keyboard-only use, screen readers, zoom, touch, RTL, back and close.
  Keep the site visible outside the app. A draft cannot overwrite existing text, change the target
  or send a reply. Cancel, switch accounts, close during loading and remove the post mid-session.
  Late events must have no effect. Reporting a post and blocking an app are distinct actions.
- **Isolation.** Review the [sandbox rules](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe#sandbox)
  and [channel messaging](https://developer.mozilla.org/en-US/docs/Web/API/Channel_Messaging_API/Using_channel_messaging).
  Inspect actual requests and permissions. Include oversized files, malformed messages, stale
  sessions, unexpected navigation, expensive scripts and repeated open/close. Test that disabling
  execution closes active sessions and leaves posts readable. Never rely on a remote kill switch.
- **Desktop and Android.** Review Electron isolation and [Android native bridge exposure](https://developer.android.com/privacy-and-security/risks/insecure-webview-native-bridges)
  before enabling either. Keep app content away from the node, local files, preload APIs, device
  permissions and any privileged WebView. Test on real supported builds.
- **iOS.** Recheck [App Review Guidelines §4.7](https://developer.apple.com/app-store/review/guidelines/#third-party-software)
  at release. Plan for moderation, reporting, blocking, privacy, per-instance consent, restrictions
  on native APIs, an index with universal links and age controls. Open-ended distribution may be
  impractical on this target. Leave execution disabled unless the distribution model passes review.

## Questions to preserve for later

- Can two independent authors live within a single file? Test a second activity before adding
  networking, persistent storage, live scores or shared state. App-reported scores are claims.
- Would authors use immutable IPFS packages? Explore pinned content and
  [BSIP-21](https://github.com/bitsocialnet/BSIPs/blob/master/BSIPS/bsip-21.md) separately, including
  gateway privacy, origin separation, updates, availability and what the client actually verifies.
- Is there demand for board-selected tools, identity, notifications, tips or wallets? Each needs
  its own use case, permission design and review. None is implied by opening a post.
