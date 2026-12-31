<h1 align="center">
  <picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="docs/readme/planet.webp">
    <img src="docs/readme/planet-still.webp" alt="" width="72" align="middle">
  </picture>
  <img src="docs/readme/bitsocial.svg" alt="Bitsocial" width="198" align="middle">
</h1>

<p align="center">
  <strong>A peer-to-peer alternative to Twitter/X.</strong><br>
  In development for web, iOS and Android.
</p>

<p align="center">
  <a href="#try-the-demo">Try the demo</a> ·
  <a href="PLAN.md#8-milestones">Roadmap</a> ·
  <a href="docs/research/spike-results.md">Mobile tests</a> ·
  <a href="https://docs.bitsocial.net/flagship-bitsocial-app/">Vision</a>
</p>

<p align="center">
<a href="#try-the-demo">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/readme/mobile-dark.webp">
    <source media="(max-width: 600px)" srcset="docs/readme/mobile-light.webp">
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/thread-dark.webp">
    <img src="docs/readme/thread-light.webp" width="100%" alt="In the local demo, Luna shares Orbit Lab. Ken replies with the settings for a circular orbit.">
  </picture>
</a>
</p>

Bitsocial is an open-source app for short posts and public conversations. We’re building it so you can move your profile from a hosting service to your own computer without asking anyone to follow you again.

## How it will work

- **Keep your profile.** Your device signs your posts. People follow an address that stays yours when you change hosts.
- **Choose your feed.** Read posts in chronological order or choose who ranks your recommendations.
- **Set reply rules.** Try a new spam filter under your posts while everyone else keeps theirs.
- **Share communities.** Reply from Bitsocial to a thread someone started in [Seedit](https://seedit.app/) or [5chan](https://5chan.app/).

The [build plan](PLAN.md#5-feature-to-protocol-map) explains how profiles, replies and follows use the [Bitsocial protocol](https://bitsocial.net/).

## Try the demo

The thread above comes from the [Mini Apps demo](mini-apps-demo/README.md). It has five interactive posts in a simulated feed. Everything you post stays on your device.

With Node.js 24 or newer and Yarn 4 via Corepack, run these commands from the repository root.

```sh
cd mini-apps-demo
yarn install --immutable
yarn build
```

Open `dist/index.html` inside the demo folder. It works offline.

**Test a claim.** Ken says he got a circular orbit with both sliders at 1×. Open **Orbit Lab**, try his settings and see for yourself. Choose **Share result** to draft a reply.

**Make Moon Hop.** Choose **Remix Cloud Hop**, rename the game, lower gravity to 70% and switch the sky to **Moonlight**. Preview your version, then post it. The new post credits the original and shows what changed.

[![Cloud Hop by day and its Moon Hop remix by night](docs/readme/remix.png)](docs/research/mini-apps.md)

## Can a phone publish directly?

In the [mobile experiment](spike/README.md), an iPhone and an Android emulator each loaded a community, published a post and sent a reply without an RPC provider. They used HTTP routers to find peers. Testing with a real profile remains on the [checklist](docs/research/spike-results.md#still-to-run).

## License

[GPL-3.0-or-later](LICENSE). The planet illustration, animation and social preview adapt [artwork by Bitsocial](https://github.com/bitsocialnet/assets) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
