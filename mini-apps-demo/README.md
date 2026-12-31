# Bitsocial Mini Apps demo

A standalone, local experiment for the [flagship](../PLAN.md#8-milestones).
Five working HTML apps sit inside a simulated social feed. No account, node, API keys
or external services are needed. See the [research and trial design](../docs/research/mini-apps.md).

## Try it

If you have the built file, open `dist/index.html` in a browser. It works offline.
For a fresh checkout, use Node 24 or newer and Corepack with Yarn 4. From this directory run

```sh
yarn install --immutable
yarn build
```

For a local server, `yarn start` builds once and prints a Portless URL. Use
`PORTLESS=0 yarn start` for direct loopback at `http://127.0.0.1:4178`. Restart after edits.
The build inlines fonts, illustrations, data, scripts and styles in one HTML file.
Generated files are ignored by Git.

1. Choose **Remix Cloud Hop**. Change the name, lower gravity to 70% and choose Moonlight.
   Preview it. Use Space, the jump button or a tap on the game to jump. Post the remix.
   Follow its credit to the original and look for the new version under **Remixes**.
2. Open **Buying Power**, drag across the chart and choose **Share result**. Edit the
   reply before posting, or cancel. Try **Remix** to capture your chosen amount and dates.
3. Try **Orbit Lab**, **Atlas Daily** and **Civic Compass**. The first is a gravity
   simulation, the second is a geography game and the last is a short opinion quiz.
4. Choose **Local demo → Compare with plain links** to open the same examples in separate
   tabs. Compare the effort of getting back to the thread with a result.
5. Choose **Mini App → Custom HTML** in the feed to paste a self-contained HTML page
   or import a file. Try the included counter. **Preview** runs the code. Posting stores
   it locally. A later launch asks before running custom HTML.
6. In a built-in template's editor, **Save HTML** exports a playable page. **Edit HTML**
   opens the source. Editing it creates a custom version with no result channel.

**Local demo → Reset local changes** clears this demo's saved posts, replies, likes,
bookmarks and theme after confirmation. A copy opened from disk and a server URL have
separate storage. Copied links to local posts only work with the same demo state. A file
link includes your local path. Avoid sharing it externally.

## Boundaries

- The web demo is separate from the Expo spike. It uses React, TypeScript and esbuild.
  `build.mjs` compiles each example independently. The feed receives source strings.
- Only a launch or preview creates a sandboxed frame. Built-in apps can signal result
  availability. The host requests text after a click. It owns the final editor and post
  target. The chart and orbit simulator also support copying numeric settings on remix.
- Uploaded and edited HTML never gets the host channel or a standalone link. Its frame
  allows scripts and uses an opaque origin, restrictive content policy and no referrer.
  **Only run code you trust.** An iframe cannot guarantee resource limits or prevent all
  navigation and networking. Never type secrets into the demo or paste private data.
- The demo saves posts including source code in browser storage, without encryption.
  Use disposable examples. One tab at a time is best. Private mode, storage limits and
  browsers' file URL policies can limit persistence.
- There is no live publishing, external app discovery, hosted AI, score validation,
  native integration or BSIP conformance claim. All profiles and starting posts are fixtures.

## Checks

```sh
yarn playwright install --only-shell chromium firefox webkit
yarn test
BROWSER=firefox yarn test
BROWSER=webkit yarn test
```

Tests rebuild the file and use disposable browser contexts. Set `DEMO_URL` to an already
running local preview URL ending in a slash to exercise the served build. The automated
axe check runs in Chromium. It supplements keyboard, layout and interaction tests.

## Data and assets

- **Buying Power** uses the January 2016–2026 [BLS CPI-U series](https://www.bls.gov/regions/mid-atlantic/data/consumerpriceindexhistorical_us_table.htm),
  U.S. city average, all items, unadjusted. Multiply the starting dollar amount by the
  ending index divided by the starting index. These are historical observations.
- **Atlas Daily** uses [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/)
  outlines from [world-atlas](https://github.com/topojson/world-atlas). The build uses
  TopoJSON and D3 to project the shapes locally. The round changes at UTC midnight on
  the next launch.
- **Orbit Lab** uses a fixed central mass, normalized distance and speed, a fixed
  timestep and velocity Verlet integration. The dashed curve projects the initial path.
- **Civic Compass** uses original prompts and a visible scoring rubric. It is an informal
  conversation exercise. It makes no claim to measure a person's political identity.
- The [Bitsocial mark](https://github.com/bitsocialnet/bitsocial-about/blob/master/public/favicon-96.png)
  comes from the Bitsocial site. Avatars, cover illustrations and game art are drawn
  in this demo. The build embeds notices for React, Lucide, Manrope and Exo.
