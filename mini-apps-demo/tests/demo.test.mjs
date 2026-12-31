import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';

const engine = process.env.BROWSER || 'chromium';
const url = process.env.DEMO_URL || pathToFileURL(process.cwd() + '/dist/index.html').href;
let browser;
before(async () => {
  browser = await { chromium, firefox, webkit }[engine].launch();
});
after(async () => browser?.close());

const button = (root, name) => root.getByRole('button', { name, exact: true });
const click = (root, name) => button(root, name).click();
const deck = ['Orbit Lab', 'Cloud Hop', 'Atlas Daily', 'Buying Power', 'Civic Compass'];
const frame = (page) => page.frameLocator('iframe');
const state = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('bitsocial.mini-apps.demo.1')));

async function start(t, width = 1280, height = 860, extra = {}) {
  const page = await browser.newPage({ viewport: { width, height }, ...extra });
  page.setDefaultTimeout(5000);
  const errors = [],
    requests = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('request', (req) => {
    if (/^https?:/.test(req.url()) && req.url() !== url) requests.push(req.url());
  });
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
  });
  await page.goto(url);
  await page.locator('article').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function launch(p, name) {
  await click(p, 'Open ' + name);
  await frame(p).getByRole('heading', { name, exact: true }).waitFor();
  return frame(p);
}

test('passive feed, keyboard, app isolation, editable replies and local reload', async (t) => {
  const p = await start(t, 1280, 860, { reducedMotion: 'reduce' });
  assert.equal(await p.locator('iframe').count(), 0);
  assert.equal(await p.locator('article').count(), 5);
  const trigger = button(p, 'Open Orbit Lab');
  await trigger.focus();
  await p.keyboard.press('Enter');
  const app = frame(p);
  assert.equal(await p.locator('iframe').getAttribute('sandbox'), 'allow-scripts');
  assert.equal(await p.locator('iframe').getAttribute('referrerpolicy'), 'no-referrer');
  await button(app, 'Play').waitFor();
  await click(app, 'Circle');
  assert.equal(await app.locator('#state').textContent(), 'Circular');
  await p.keyboard.press('Escape');
  await p.locator('dialog').waitFor({ state: 'detached' });
  assert.equal(await p.locator('iframe').count(), 0);
  assert.ok(await trigger.evaluate((e) => document.activeElement === e));
  await launch(p, deck[0]);
  await click(app, 'Escape');
  await click(p, 'Share result');
  const text = p.getByLabel('Reply text');
  assert.match(await text.inputValue(), /Escape path.*1.55/);
  await click(p, 'Cancel');
  assert.equal((await state(p)).replies.length, 0);
  await launch(p, deck[0]);
  await click(p, 'Share result');
  assert.match(await text.inputValue(), /Elliptical path/);
  await text.fill('A new result, reviewed by me.');
  await click(p, 'Post reply');
  await p.getByText('A new result, reviewed by me.').waitFor();
  await p.reload();
  await p.getByText('A new result, reviewed by me.').waitFor();
  const data = await state(p);
  assert.equal(data.replies.length, 1);
  assert.equal(data.replies[0].post, 'orbit');
});

test('ten daily outlines, score, retry and deterministic first map', async (t) => {
  const p = await start(t, 390, 844);
  const f = await launch(p, deck[2]);
  const seen = new Set();
  let first,
    correct = 0;
  for (let i = 0; i < 10; i++) {
    const path = await f.locator('#shape').getAttribute('d');
    assert.ok(path.startsWith('M'));
    assert.ok(!seen.has(path));
    seen.add(path);
    first ??= path;
    assert.equal(await f.locator('#answers button').count(), 4);
    await f.locator('#answers button').first().click();
    assert.equal(await f.locator('#answers button:disabled').count(), 4);
    if ((await f.locator('#feedback').textContent()) === 'Correct!') correct++;
    await click(f, i === 9 ? 'See score' : 'Next');
  }
  assert.equal(await f.locator('#score').textContent(), correct + ' / 10');
  await button(p, 'Share result').waitFor();
  await click(f, 'Play again');
  assert.equal(await f.locator('#shape').getAttribute('d'), first);
  await button(p, 'Reply').waitFor();
});

test('purchasing power uses January CPI values, draggable and keyboard controls', async (t) => {
  const p = await start(t);
  const f = await launch(p, deck[3]);
  assert.equal(await f.locator('#answer').textContent(), '$137.29');
  await f.locator('#plot').click();
  assert.equal(await f.locator('#to').inputValue(), '2021');
  await f.locator('#dollars').press('ArrowRight');
  const expected = '$' + ((110 * 261.582) / 236.916).toFixed(2);
  assert.equal(await f.locator('#answer').textContent(), expected);
  await f.locator('#from').press('End');
  assert.equal(await f.locator('#to').inputValue(), '2026');
  await click(p, 'Share result');
  assert.match(await p.getByLabel('Reply text').inputValue(), /110.00.*2025.*2026/);
  await click(p, 'Cancel');
  assert.equal((await state(p)).replies.length, 0);
});

test('political quiz keeps answers transient and only offers the summary', async (t) => {
  const p = await start(t, 375, 740);
  const f = await launch(p, deck[4]);
  assert.ok(await button(f, 'Next').isDisabled());
  for (let i = 0; i < 8; i++) {
    await click(f, i === 0 ? 'Strongly agree' : 'Unsure');
    await click(f, i < 7 ? 'Next' : 'Show result');
  }
  assert.equal(await f.locator('#summary').textContent(), 'Economy -25 · Civil liberties 0');
  await click(f, 'Back');
  await button(p, 'Reply').waitFor();
  await click(f, 'Strongly disagree');
  await click(f, 'Show result');
  await click(p, 'Share result');
  const draft = await p.getByLabel('Reply text').inputValue();
  assert.match(draft, /Economy -25 · Civil liberties \+25/);
  assert.doesNotMatch(draft, /Strongly|government|Unsure/);
  assert.equal((await state(p)).replies.length, 0);
});

test('remix a game, preview and change rules, retain attribution and preserve original', async (t) => {
  const p = await start(t);
  await p.locator('article').last().scrollIntoViewIfNeeded();
  await click(p, 'Remix Cloud Hop');
  await p.getByLabel('App name').fill('Moon Hop');
  await p.getByLabel('Post text').fill('I made the jumps longer.');
  await p.getByRole('slider').first().press('End');
  await p.getByRole('slider').last().press('Home');
  await p.getByRole('combobox').selectOption({ label: 'Moonlight' });
  await click(p, 'Preview');
  await frame(p).getByRole('heading', { name: 'Moon Hop' }).waitFor();
  assert.match(await frame(p).locator('#rules').textContent(), /240 px\/s.*70%/);
  await click(p, 'Back to editor');
  assert.equal(await p.getByLabel('App name').inputValue(), 'Moon Hop');
  await click(p, 'Post remix');
  await button(p, 'Open Moon Hop').waitFor();
  assert.equal(await p.evaluate(() => scrollY), 0);
  const post = (await state(p)).posts[0];
  assert.equal(post.parent, 'hop');
  assert.equal(post.app.settings.scene, 2);
  await p.reload();
  const f = await launch(p, 'Moon Hop');
  await click(f, 'Start run');
  await click(f, 'Pause');
  await click(f, 'Resume');
  await button(f, 'Try again').waitFor();
  await click(p, 'Share result');
  assert.match(await p.getByLabel('Reply text').inputValue(), /0\/12.*Moon Hop.*240.*70%/);
  await click(p, 'Cancel');
  await p
    .locator('article')
    .first()
    .getByRole('button', { name: /Remixed from Cloud Hop/ })
    .click();
  await p.getByRole('heading', { name: 'Remixes', exact: true }).waitFor();
  await launch(p, 'Cloud Hop');
  assert.match(await frame(p).locator('#rules').textContent(), /140 px\/s.*100%/);
});

test('custom HTML needs a click, stays in a separate origin, and can be remixed', async (t) => {
  const p = await start(t);
  await click(p, 'New post');
  await click(p, 'Add Mini App');
  await p.getByText('Custom HTML').click();
  await p.getByLabel('App name').fill('Counter');
  await p.getByLabel('HTML source').fill(`<button onclick="this.textContent='Counted'">Count</button>
    <script>document.body.dataset.origin=self.origin;parent.postMessage('Auto publish','*')</script>`);
  assert.equal(await p.locator('iframe').count(), 0);
  await click(p, 'Post Mini App');
  await click(p, 'Open Counter');
  assert.equal(await p.locator('iframe').count(), 0);
  await click(p, 'Run local HTML');
  await click(frame(p), 'Count');
  await button(frame(p), 'Counted').waitFor();
  assert.equal(await frame(p).locator('body').getAttribute('data-origin'), 'null');
  assert.equal(await button(p, 'Share result').count(), 0);
  assert.equal((await state(p)).replies.length, 0);
  await click(p.getByRole('dialog'), 'Remix');
  const source = p.getByLabel('HTML source');
  assert.match(await source.inputValue(), /Counted/);
  await source.fill('');
  assert.ok(await button(p, 'Post remix').isDisabled());
  await source.fill('<p>My new version.</p>');
  await click(p, 'Post remix');
  await click(p, 'Open My Counter');
  await click(p, 'Run local HTML');
  await frame(p).getByText('My new version.').waitFor();
  const { posts } = await state(p);
  assert.equal(posts[0].parent, posts[1].id);
});

test('narrow screen, text posts, bookmarks, theme, search and reset', async (t) => {
  const p = await start(t, 320, 568);
  await click(p, 'Dark theme');
  await p.locator('article').first().getByRole('button', { name: /Like,/ }).click();
  await p.locator('article').first().getByRole('button', { name: 'Bookmark' }).click();
  await click(p, 'Bookmarks');
  assert.equal(await p.locator('article').count(), 1);
  await click(p, 'Search');
  await p.getByRole('searchbox').fill('Economics');
  await button(p, 'Open Buying Power').waitFor();
  await click(p, 'Clear search');
  await click(p, 'New post');
  await p.getByLabel('Post text').fill('A local thought.');
  await click(p, 'Post');
  await p.getByText('A local thought.').waitFor();
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 320);
  await p.reload();
  await button(p, 'Light theme').waitFor();
  assert.deepEqual((await state(p)).likes, ['orbit']);
  await click(p, 'Local demo');
  await click(p, 'Reset local changes');
  await click(p, 'Reset demo');
  await button(p, 'Dark theme').waitFor();
  assert.deepEqual(await state(p), { posts: [], replies: [], likes: [], bookmarks: [], dark: false });
});

test('each plain link opens a true standalone copy with no host or account', async (t) => {
  const p = await start(t);
  await click(p, 'Local demo');
  await click(p, 'Compare with plain links');
  const links = p.getByRole('main').getByRole('link');
  await links.first().waitFor();
  assert.equal(await links.count(), 5);
  for (const name of deck) {
    const waiting = p.waitForEvent('popup');
    await p.getByRole('link', { name, exact: true }).click();
    const standalone = await waiting;
    await standalone.getByRole('heading', { name, exact: true }).waitFor();
    assert.equal(await standalone.evaluate(() => window.opener), null);
    assert.equal(await standalone.locator('iframe').count(), 0);
    if (name === 'Orbit Lab') {
      await click(standalone, 'Circle');
      assert.equal(await standalone.locator('#state').textContent(), 'Circular');
    }
    await standalone.close();
  }
  await click(p, 'Show interactive posts');
  await button(p, 'Open Orbit Lab').waitFor();
});

test('remix uses current simulation and chart settings, cancellation preserves the originals', async (t) => {
  const p = await start(t);
  const orbit = await launch(p, 'Orbit Lab');
  await click(orbit, 'Escape');
  await click(p.getByRole('dialog'), 'Remix');
  assert.equal(await p.getByRole('slider').last().inputValue(), '155');
  await click(p, 'Close');
  const chart = await launch(p, 'Buying Power');
  await chart.locator('#plot').click();
  await chart.locator('#dollars').press('ArrowRight');
  await click(p.getByRole('dialog'), 'Remix');
  await p.getByRole('slider').nth(2).waitFor();
  assert.deepEqual(await p.getByRole('slider').evaluateAll((nodes) => nodes.map((n) => n.value)), [
    '110',
    '2016',
    '2021',
  ]);
  await click(p, 'Preview');
  assert.equal(await frame(p).locator('#to').inputValue(), '2021');
  await click(p, 'Back to editor');
  await click(p, 'Close');
  assert.deepEqual((await state(p)).posts, []);
});

test('edited source previews only on demand and a title is always text', async (t) => {
  const p = await start(t);
  await p.locator('article').first().getByText('Remix').click();
  const title = 'A </script> & <b> tag';
  await p.getByLabel('App name').fill(title);
  await click(p, 'Preview');
  await frame(p).getByRole('heading', { name: title, exact: true }).waitFor();
  await click(p, 'Back to editor');
  await click(p, 'Edit HTML');
  const editor = p.getByLabel('HTML source');
  const html = await editor.inputValue();
  assert.ok(html.includes('Orbit Lab') || html.includes('Sun mass'));
  await editor.fill(html.replace('Sun mass', 'Star mass'));
  assert.equal(await p.locator('iframe').count(), 0);
  await click(p, 'Preview');
  await frame(p).getByText('Star mass', { exact: false }).first().waitFor();
  await click(p, 'Back to editor');
  await click(p, 'Post remix');
  await click(p, 'Open ' + title);
  await click(p, 'Run local HTML');
  await frame(p).getByText('Star mass', { exact: false }).first().waitFor();
});

test('all twelve gems are reachable even at maximum speed and minimum gravity', async (t) => {
  const p = await start(t);
  await click(p, 'Remix Cloud Hop');
  await p.getByRole('slider').first().press('End');
  await p.getByRole('slider').last().press('Home');
  await click(p, 'Preview');
  const result = await frame(p)
    .locator('#jump')
    .evaluate((button) => {
      // Replay a keyboard run, advancing only the frame clock. The game still
      // computes every jump, landing, hit and collectible itself.
      const timings = [150, 1575, 3000, 4300, 5725, 7150, 8450, 9875, 11300, 12600, 14025, 15450];
      let frame;
      window.requestAnimationFrame = (callback) => {
        frame = callback;
        return 1;
      };
      button.click();
      const start = performance.now();
      for (let ms = 25; ms <= 17000; ms += 25) {
        const step = frame;
        if (!step) break;
        frame = undefined;
        step(start + ms);
        if (timings.includes(ms)) document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
      }
      return document.getElementById('notice').textContent;
    });
  assert.equal(result, 'Finished! 12 / 12');
});

test('exported version reopens outside the host without any network requests', async (t) => {
  const p = await start(t);
  await click(p, 'Remix Cloud Hop');
  await p.getByLabel('App name').fill('Orbiting kitten');
  await p.getByRole('slider').first().press('Home');
  const waiting = p.waitForEvent('download');
  await click(p, 'Save HTML');
  const download = await waiting;
  assert.equal(download.suggestedFilename(), 'hop.html');
  assert.equal(await download.failure(), null);
  const bytes = await (await download.createReadStream()).toArray();
  const raw = Buffer.concat(bytes);
  assert.ok(raw.length < 1048576);
  // Load the saved bytes in a fresh document. No access to parent code.
  await p.goto('data:text/html;charset=utf-8;base64,' + raw.toString('base64'));
  await p.getByRole('heading', { name: 'Orbiting kitten' }).waitFor();
  assert.match(await p.locator('#rules').textContent(), /100 px\/s/);
  await click(p, 'Start run');
  await button(p, 'Try again').waitFor();
});

test('feed and editor pass automated accessibility checks', { skip: engine !== 'chromium' }, async (t) => {
  const p = await start(t);
  await p.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  async function check(root) {
    const findings = await root.evaluate(async () => {
      const results = await window.axe.run({
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      });
      return results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]);
    });
    assert.deepEqual(findings, []);
  }
  await check(p);
  for (const name of deck) {
    await launch(p, name);
    const child = p.frames().find((f) => f.url() === 'about:srcdoc');
    await child.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
    await check(child);
    await click(p, 'Close');
  }
  await click(p, 'Remix Cloud Hop');
  await check(p);
});

test('scrolling 100 posts never launches an app or fetches a preview', async (t) => {
  const p = await start(t);
  await p.evaluate(() => {
    const key = 'bitsocial.mini-apps.demo.1';
    const data = JSON.parse(localStorage.getItem(key));
    data.posts = Array.from({ length: 95 }, (_, i) => ({
      id: 'test-' + i,
      author: 'me',
      likes: 0,
      text: 'Post ' + i,
      time: '2m',
      app: {
        kind: ['orbit', 'hop', 'atlas', 'compass', 'dollar'][i % 5],
        title: 'Fixture ' + i,
        settings: { scene: 0 },
      },
    }));
    localStorage.setItem(key, JSON.stringify(data));
  });
  await p.reload();
  await p.locator('article').nth(99).waitFor({ state: 'attached' });
  const seen = await p.evaluate(async () => {
    let started = false;
    const observer = new MutationObserver((records) => {
      for (const r of records) for (const e of r.addedNodes) if (e.nodeName === 'IFRAME') started = true;
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const rows = document.querySelectorAll('article');
    for (let i = 0; i < rows.length; i += 2) {
      rows[i].scrollIntoView();
      await new Promise((resolve) => requestAnimationFrame(resolve));
      if (document.querySelector('iframe')) started = true;
    }
    observer.disconnect();
    return {
      started,
      count: rows.length,
      pictures: new Set([...document.querySelectorAll('.cover img')].map((img) => img.src)).size,
    };
  });
  assert.deepEqual(seen, { started: false, count: 100, pictures: 2 });
});

test('file import stays inert until preview and rejects oversize files', async (t) => {
  const p = await start(t);
  await click(p, 'Mini App');
  await p.getByText('Custom HTML').click();
  const upload = p.locator('input[type=file]');
  const source = p.getByLabel('HTML source');
  const html = '<h1>A local diagram</h1>';
  await upload.setInputFiles({ name: 'diagram.html', mimeType: 'text/html', buffer: Buffer.from(html) });
  await p.waitForFunction((text) => document.querySelector('.code').value === text, html);
  assert.equal(await p.locator('iframe').count(), 0);
  await upload.setInputFiles({ name: 'oversize.html', mimeType: 'text/html', buffer: Buffer.alloc(1048577) });
  await p.getByText(/exceeds 1 MiB/).waitFor();
  assert.equal(await source.inputValue(), html);
  await click(p, 'Preview');
  await frame(p).getByRole('heading', { name: 'A local diagram' }).waitFor();
  await click(p, 'Back to editor');
  await click(p, 'Close');
  assert.equal((await state(p)).posts.length, 0);
});
