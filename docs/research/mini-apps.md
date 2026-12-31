# Bitsocial Mini Apps

**Planned experiment · 2026-12-31.** A reader can play a game, test a claim or change the
rules of someone else's game without losing the conversation. Start with the flagship web
experience. The [roadmap](../../PLAN.md#8-milestones) keeps ordinary links sufficient for beta.

[Run the five examples](../../mini-apps-demo/README.md) ·
[Cross-client tracker](https://github.com/bitsocialnet/bitsocial-app/issues/4) ·
[BSIP discussion](https://github.com/bitsocialnet/BSIPs/issues/102) ·
[Unnumbered draft](https://github.com/bitsocialnet/BSIPs/blob/868956c03abb8191b256ba703f2cd422c3b1064e/BSIPS/bsip-draft_mini-apps.md)

## Three decisions

| What we are testing | Example | Reason to proceed | Cheaper alternative |
| --- | --- | --- | --- |
| Opening a developer's Mini App | Play Atlas Daily and bring a result back to its thread. | Readers finish and return for another round with fewer lost conversations. | Open the author's website. |
| Interactive media in a post | Replace a static inflation chart with a chart whose dates readers can change. | Readers can check the author's assumptions and cite their own comparison. | A chart image with sources and a link. |
| Creating a new version | Change Cloud Hop's gravity, preview it and post a playable variant that credits its parent. | A reader becomes a creator and another reader actually plays the variant. | Share a template and let people post their own links. |

A success in one row does not establish a case for the others. A useful chart may never get
remixed. A game may get many first plays and produce little conversation. Keep the primary
feed focused on text. The demo's Mini Apps gallery makes the fixtures easy to find. A permanent
tab, directory or ranking boost would need separate evidence.

## What the demo proves

The [standalone web demo](../../mini-apps-demo/README.md) uses fictional profiles and local
storage. It packages each example as a self-contained HTML page. The artwork is bundled with
the demo. Scrolling starts no app sessions. Opening an example creates a fresh sandbox. Closing
it discards the session. A result becomes an editable reply only on request.

For a direct comparison, choose **Local demo → Compare with plain links**. The same five
programs open in separate tabs. This isolates the cost of switching context and bringing a
result back by hand. Both paths use local data, so the comparison says nothing about network
latency, availability, consent to contact a third party or browser tracking.

| Example | Try this | What to watch |
| --- | --- | --- |
| Orbit Lab | Compare a circular orbit with an escape path, then share the parameters. | Can someone reproduce the result from the reply? |
| Cloud Hop | Play, remix the speed, gravity and sky, and open the new post. | Can another player tell which rules changed and get back to the original? |
| Atlas Daily | Guess the country outlines and share a score without spoilers. | Do friends get the same questions on the same UTC day and edition? |
| Buying Power | Change the amount and the years. Compare January 2016 with January 2026. | Can a reader distinguish a change in the U.S. price index from a personal cost estimate? |
| Civic Compass | Inspect the scoring rules, answer the questions and cancel the suggested reply. | Does the participant know what remains private? |

Posting, likes and bookmarks affect only the current browser. There is no node, signing,
challenge, remote manifest, wallet, agent service or app store. The local message channel and
fixture settings are demo details. They do not establish interoperability with the draft.
Editable source allows experiments with externally generated HTML. Custom HTML gets no result
channel. Use trusted code only. Passing a local browser test cannot establish safe execution
of arbitrary third-party software.

### What changed after building it

The [draft's session exchange](https://github.com/bitsocialnet/BSIPs/blob/868956c03abb8191b256ba703f2cd422c3b1064e/BSIPS/bsip-draft_mini-apps.md#session-messages)
allows one reply suggestion. That fits a completed puzzle. A chart has a new answer after
every slider movement. Sending each one would violate the draft and could disclose inputs
the reader never meant to share. For a draft-compatible trial, put a **Use this result**
action inside the activity that sends one final suggestion, then let the host review it.

The demo tries a different interaction. The activity tells the host when a result is available.
**Share result** requests the latest text and opens the host's editor. Only **Post reply**
saves it. **Remix** can request a few numeric settings from the chart or simulation. The
political quiz never includes individual answers in either response. Test whether the extra
convenience warrants changing the draft. Keep both experiments out of the protocol until then.

We also found that a remix needs a readable description of its changes. A reply saying
“12 out of 12” means less if the gravity and speed have changed. The demo shows the settings
that differ from the parent and keeps replies on the version played. Custom HTML is labelled
as such because the client cannot infer what a code edit does.

### Local checks on 2026-12-31

The [browser tests](../../mini-apps-demo/tests/demo.test.mjs) cover all five examples,
the separate-tab comparison, host review, cancellation, reloading, import, export and remix
credit in Chromium, Firefox and WebKit. A 100-post fixture produced no app frames or external
preview requests during scrolling. Sharing static cover art avoids drawing a new full-size
canvas for each copy. A keyboard replay completed Cloud Hop with all 12 gems at maximum
speed and minimum gravity after we adjusted obstacle spacing to account for airtime.

These are functional checks on desktop engines, including narrow windows. They provide no
evidence of user demand, native WebView containment, store acceptance or long-term retention.

## What a reader would see

A moderator posts a daily logic puzzle on Seedit. The title, host and discussion look like an
ordinary link post. The reader chooses **Open app**, solves it without creating an account,
then chooses **Draft reply**. Seedit opens its own editor with "Solved in 4 moves". The reader
can change the text or discard it. Closing the puzzle returns to the same post and scroll position.
Anyone using a client without Mini Apps can follow the link and join the same discussion.

The community trial asks one question. Does keeping the activity next to its discussion lead to a conversation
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
| Seedit | A moderator posts a weekly or daily puzzle in a community accepting web links. Try an explicit button on the modern link card and a user-opened expando in the classic UI. | The post title opens the thread. Comments, votes, spoiler controls and moderation remain native. | Run a portability trial when a community and an app author commit. |
| Bitsocial flagship | A profile shares a game or an interactive chart. Try a compact link card on web. A reply stays attached to the original conversation. | Text and replies take priority. No new tab, feed ranking signal, account requirement or launch dependency. | Start now with the standalone demo, then test original posts on web. Leave reposts as ordinary links until attribution and moderation are clear. |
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

The [compose action](https://miniapps.farcaster.xyz/docs/sdk/actions/compose-cast) is the
most useful precedent for the first social action. Keep the result editable in the host.
[Authentication](https://miniapps.farcaster.xyz/docs/guides/auth) involves an identity and
a verifier. [Notifications](https://miniapps.farcaster.xyz/docs/guides/notifications)
involve opt-in, server delivery and revocation. A single-player game needs neither. For a
return visit, first try a new post from a followed profile. For a leaderboard, first try
voluntary replies and label scores as self-reported. A competitive prize would require an
independent way to validate scores.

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

## What a remix must preserve

A repost distributes the same work. A remix is a new post, with a new author responsible for
its changes. The demo keeps the original intact and records the immediate parent's local ID.
Follow the credit back to the parent or open that thread to find its children. The mock ID
is meaningful only inside this copy of the demo.

For a real example, suppose Alice shares an inflation chart and Bob changes the date range.
There are three separate questions.

1. **Who said what?** Bob signs his own post and links to his version. A
   [BSIP-12 crosspost](https://github.com/bitsocialnet/BSIPs/blob/master/BSIPS/bsip-12.md)
   can carry the original comment and Bob's own link. Test whether that is enough for credit.
   Apply the crosspost's verification and moderation states and
   [BSIP-14 profile rules](https://github.com/bitsocialnet/BSIPs/blob/master/BSIPS/bsip-14.md).
   Never turn the embedded link into a launch instruction or infer the person behind an alias.
   If a parent disappears, say so and keep Bob's authorship distinct.
2. **Which bytes changed?** Alice's comment CID identifies her post. Her HTTPS site might
   serve a different chart tomorrow. For a reproducible remix, pin the exact source, data and
   entry point in a versioned package and identify that package separately. Record the version
   Bob used. Keep the original openable without applying Bob's changes.
3. **Was reuse allowed?** Require explicit terms from the author covering code, artwork and
   data. Show the credit and permitted use before editing. A link, a signature or access to
   the source says nothing about permission to republish. Leave ordinary links and discussion
   available when rights are missing. Review each new version independently.

### Availability experiment

Compare a static HTTPS directory with an immutable IPFS directory for the same chart.
Follow the [IPFS persistence guidance](https://docs.ipfs.tech/concepts/persistence/) and pin
the directory on two independent nodes. Stop the author's server, then remove one test pin.
From a client with a cold cache, measure time to first interaction and check which exact
version loads. Also test no available provider and a gateway returning the wrong file. Fail
closed on a mismatch. A CID identifies content but does not keep it online.

Test direct retrieval and a [subdomain gateway](https://docs.ipfs.tech/concepts/ipfs-gateway/)
separately. Record which party sees the request and whether the client verifies the content
itself. Keep the document sandboxed in either case. A mutable
[BSIP-21 website name](https://github.com/bitsocialnet/BSIPs/blob/master/BSIPS/bsip-21.md)
could lead to the latest version. It cannot replace a reference to the version actually used.
The current Mini Apps draft only recognizes specific HTTPS links. Native CID launch would
require further discussion.

### Creation with and without AI

Give one creator the template controls. Give another the same task and the editable page.
Allow them to use an external coding assistant with public sample code if they choose.
Ask both to change one rule, explain what changed and let someone else try it. Record time,
broken previews, unrequested changes, whether credit survives and whether a second person
can improve it again. A template may be sufficient for most edits.

Only consider a built-in generator if creators repeatedly get stuck. Keep providers replaceable,
show exactly what leaves the device and never attach private drafts, keys or other posts by
default. Treat generated code like any other third-party code. The author reviews and publishes.
An agent index of reusable code and prompts would need separate consent and evidence of demand.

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

## Private alpha trials

The [original tracker](https://github.com/bitsocialnet/bitsocial-app/issues/4) lists the
cross-client work under the earlier Seedit-first plan. This revision starts the flagship
experiment independently. It leaves [feedback](#feedback-independently) on its own schedule.

**Reader trial.** On the private web preview, offer comparable challenges in two rounds.
Half the volunteers start with the link, the others with the embedded version. Reverse the
order for the next round and use fresh questions. Keep the author, instructions and difficulty
comparable. For a second task compare a chart image and link with an interactive chart.
Ask each reader to explain the result and get back to the original conversation.

**Creator trial.** Ask a willing author to supply a reusable game. Observe whether a reader
who has played it can make a variant, preview it, credit the parent and invite a second player.
Ask that player to find the original. Repeat without step-by-step coaching. Record abandoned
attempts as well as successful ones.

**Portability trial.** When a Seedit community wants a recurring activity, test the same URL
in both web clients, with no change to the app. Repeat with the feature disabled. Check both
Seedit interfaces. Community moderators should be able to stop the trial without breaking old
posts. Leave 5chan optional.

| Decision | Evidence to record for each path | Stop or narrow the trial when |
| --- | --- | --- |
| Launch | Invitations, starts, completions, returns to the same thread, voluntary replies and second-round participation. | Ordinary links work as well, or participants lose track of the destination or who runs the app. |
| Interactive media | Correct comparisons, errors and whether replies explain the chosen inputs. | Readers obtain the same answers as easily from the image and link. |
| Remixing | Distinct willing creators, independent second plays, parent lookup, mistaken attribution, moderation effort and reports. | Only the original author makes variants, rights are unclear or players confuse versions. |

Use an observer's tally and public replies with consent. Report raw counts and denominators
per task, order and platform. Do not equate clicks with people, link identities across sites
or count a user's pseudonyms as extra participants. A small pilot can expose confusion and
justify another round. It cannot establish network-wide demand. Any privacy or containment
failure stops that launch path regardless of engagement.

Before external apps enter the trial, build a disposable harness with no real accounts and
a static website fallback. Have a second author publish from the draft with no Bitsocial
servers or SDK. Reconcile differences through the [discussion](https://github.com/bitsocialnet/BSIPs/issues/102)
and follow [BSIP-1](https://github.com/bitsocialnet/BSIPs/blob/master/BSIPS/bsip-1.md) for
numbering and review. Publish an author guide, support path and rollback steps for each
enabled client before a public launch.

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

- Can two independent authors fit useful activities in a single file without a framework?
  Which specific use case first requires networking, persistent storage or shared state?
- Is there demand for board-selected tools, identity, notifications, tips or wallets? Each needs
  its own use case, permission design and review. None is implied by opening a post.
