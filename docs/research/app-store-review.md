# App Store review for a P2P social app

Researched 2026-11-26. Re-check the guidelines before each submission; Apple revises them several
times a year.

## Decisions

Agreed with Tom on 2026-11-26:

- **iOS is not on the critical path.** Web and Android ship first. Approval is never guaranteed and
  reviewers have discretion.
- **No payments inside the iOS app**: no tipping on posts, no pass purchases, no `.bso` name
  purchases. Link out only where the rules allow it.

## What Apple requires

Guideline 1.2, User-Generated Content (text as of 2026-10-16), applies to any app where users post
content, whatever the transport. It requires:

1. a method for filtering objectionable material from being posted,
2. a mechanism to report offensive content, with timely responses,
3. the ability to block abusive users,
4. published contact information.

It also says the developer is responsible for removing content that violates the guideline, the
terms of service or community standards, and that mature content from a web-based service must be
hidden by default and switchable only from the developer's website.

Other guidelines that touch this app:

| Guideline | Effect |
| --- | --- |
| 3.1.1 In-App Purchase | Unlocking features or content must use in-app purchase; crypto wallets and other own mechanisms are named as not allowed for that. Tips tied to content count. |
| 3.1.5 Cryptocurrencies | Wallet features need a developer account enrolled as an organization. |
| 2.5.6 | Web content must use WebKit. A hidden WebView engine is WebKit, so it complies. |
| 4.7 | Outside the initial scope. Revisit the [Mini Apps release checks](mini-apps.md#release-checks) before offering third-party software on iOS. |

Source: <https://developer.apple.com/app-store/review/guidelines/>

## Precedent: Damus (Nostr)

Damus reads from Nostr relays, which are servers. Being decentralized did not change how it was
reviewed:

- **Late 2022 to February 2023:** rejected repeatedly under the social-network rules until it added
  a way to flag objectionable content and a policy prohibiting abuse. Approved in February 2023.
- **February 2023:** removed from the China store at the demand of the Cyberspace Administration of
  China.
- **June 2023:** Apple announced removal over zaps (Bitcoin tips attached to posts) under the
  in-app purchase rules, on the grounds that tips connected to receiving content must use in-app
  purchase.

Sources:
<https://techcrunch.com/2023/06/26/decentralized-social-networking-app-damus-to-be-removed-from-app-store-will-appeal-decision/>,
<https://9to5mac.com/2023/02/03/apple-pulled-damus-from-the-app-store-in-china-after-ridiculous-government-claim/>

## P2P versus RPC

Apple reviews what the app does, not how its data travels. A P2P build and an RPC build face the
same guideline 1.2 requirements. RPC does not make review easier, and P2P does not make it harder.

## How the iOS build meets 1.2

A client-side moderation layer that works the same over P2P and RPC:

- local block and mute, never published;
- a report action that goes to the community's or profile's own moderators and to a default label
  provider run by Forge;
- that label and blocklist provider on by default in the store build, applied to whatever the
  client fetched (the label provider of `bitsocial-algorithms`);
- changing or disabling the provider, and enabling adult content, done on the website, not in the
  iOS app;
- terms of use with a no-abuse clause shown at onboarding, and a contact address.

The trade-off: the iOS build ships with a default filter Forge controls. It is a client setting,
not protocol state, so web, Android and other clients are unaffected.
