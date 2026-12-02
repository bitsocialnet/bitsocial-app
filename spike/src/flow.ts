// The spike's test flow, shared by the Hermes run (option 1) and the WebView run (option 2).
// Plain TypeScript with no React Native imports, so it bundles for both.

export const TEST_COMMUNITY = '12D3KooWKYshDBSaBMk3QYHDiSrJNNC5VCb3pxSEnJBwQ8P4WC24';
// WeTube "Open Movies". Not a BSIP-14 profile (no uiType "author"); loaded as a second community.
export const TEST_PROFILE = '12D3KooWGrpURz4BR1EWChGnwmAavSLkW2ie6YWoj2dZE3XLU7bw';

export const HTTP_ROUTERS = [
  'https://peers.pleb.bot',
  'https://routing.lol',
  'https://peers.forumindex.com',
  'https://peers.plebpubsub.xyz',
  'https://routerofbitsocial.xyz',
  'https://bsotracker.online',
];

export type Level = 'info' | 'ok' | 'fail';
export type Log = (text: string, level?: Level) => void;

const STEP_TIMEOUT_MS = 180_000;

const errorText = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

const withTimeout = <T>(promise: Promise<T>, ms: number, label: string) =>
  Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error(`${label}: timed out after ${ms / 1000}s`)), ms)),
  ]);

export type FlowResult = { pkc: any; signer: any; postCid?: string };

export async function runFlow(loadPkc: () => Promise<any>, log: Log, runtime: string): Promise<FlowResult | undefined> {
  const step = async <T>(label: string, run: () => Promise<T>): Promise<T | undefined> => {
    const start = Date.now();
    log(`${label} ...`);
    try {
      const result = await withTimeout(run(), STEP_TIMEOUT_MS, label);
      log(`${label} done in ${((Date.now() - start) / 1000).toFixed(1)}s`, 'ok');
      return result;
    } catch (e) {
      log(`${label} failed after ${((Date.now() - start) / 1000).toFixed(1)}s: ${errorText(e)}`, 'fail');
      if (e instanceof Error && e.stack) log(`  stack: ${e.stack.split('\n').slice(0, 8).map((l) => l.replace(/https?:\/\/[^ ]*\//g, '')).join(' | ')}`, 'fail');
      return undefined;
    }
  };

  const PKC = await step('import pkc-js', loadPkc);
  if (!PKC) return;

  const pkc: any = await step('create PKC (libp2p-js, no RPC, no gateways, no pubsub providers)', () =>
    PKC({
      libp2pJsClientsOptions: [{ key: 'libp2pjs' }],
      httpRoutersOptions: HTTP_ROUTERS,
      ipfsGatewayUrls: [],
      kuboRpcClientsOptions: undefined,
      pubsubKuboRpcClientsOptions: [],
    }),
  );
  if (!pkc) return;
  pkc.on?.('error', (e: unknown) => log(`pkc error event: ${errorText(e)}`, 'fail'));

  const libp2p = pkc.clients?.libp2pJsClients?.libp2pjs?.heliaNode?.libp2p;
  const reportConnections = () => {
    const conns = libp2p?.getConnections?.() ?? [];
    const kinds = new Map<string, number>();
    for (const c of conns) {
      const addr = String(c.remoteAddr ?? '');
      const kind = addr.includes('/tls/ws') || addr.includes('/wss') ? 'wss' : addr.includes('/webtransport') ? 'webtransport' : addr.includes('/ws') ? 'ws' : addr.includes('/tcp/') ? 'tcp' : 'other';
      kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
    }
    log(`connections: ${conns.length} ${JSON.stringify(Object.fromEntries(kinds))}`);
  };
  const peerTimer = setInterval(reportConnections, 15_000);

  const community: any = await step('load test community', () => pkc.getCommunity({ address: TEST_COMMUNITY }));
  if (community) log(`community "${community.title}" updatedAt ${community.updatedAt}`, 'ok');

  const second: any = await step('load second community (Open Movies)', () => pkc.getCommunity({ address: TEST_PROFILE }));
  if (second) log(`"${second.title}" uiType=${second.suggested?.uiType} pubsubTopic=${second.pubsubTopic ? 'yes' : 'no'}`, 'ok');

  const signer: any = await step('create signer', () => pkc.createSigner());
  if (!signer) return;
  log(`author address ${signer.address}`);

  const publish = (label: string, options: Record<string, unknown>) =>
    step(label, async () => {
      const comment: any = await pkc.createComment({ signer, communityAddress: TEST_COMMUNITY, ...options });
      comment.on('publishingstatechange', (s: string) => log(`  ${label} state: ${s}`));
      comment.on('error', (e: unknown) => log(`  ${label} error: ${errorText(e)}`, 'fail'));
      comment.on('challenge', (msg: any) => {
        log(`  ${label} got a challenge: ${JSON.stringify(msg.challenges).slice(0, 200)}`);
        comment.publishChallengeAnswers({ challengeAnswers: {} });
      });
      const verification = new Promise<any>((resolve) => comment.once('challengeverification', resolve));
      await comment.publish();
      const v = await verification;
      if (!v.challengeSuccess) throw new Error(`challenge failed: ${JSON.stringify(v.challengeErrors ?? v.reason)}`);
      return comment;
    });

  const stamp = new Date().toISOString();
  const post: any = await publish('publish post', {
    title: `spike ${runtime} ${stamp}`,
    content: `bitsocial-app-spike test post from ${runtime}, no RPC.`,
  });
  if (post?.cid) {
    log(`post cid ${post.cid}`, 'ok');
    const reply: any = await publish('publish reply', {
      parentCid: post.cid,
      postCid: post.cid,
      content: `bitsocial-app-spike test reply from ${runtime}.`,
    });
    if (reply?.cid) log(`reply cid ${reply.cid}`, 'ok');
  }

  reportConnections();
  clearInterval(peerTimer);
  log('spike finished');
  return { pkc, signer, postCid: post?.cid };
}

const countConnections = (pkc: any) =>
  pkc?.clients?.libp2pJsClients?.libp2pjs?.heliaNode?.libp2p?.getConnections?.().length ?? 0;

// After the app comes back from the background: how many connections survived, how fast they come
// back, and whether a reply still publishes.
export async function checkAfterBackground(result: FlowResult, log: Log, awayMs: number) {
  log(`back from background after ${(awayMs / 1000).toFixed(0)}s: connections ${countConnections(result.pkc)}`);
  const start = Date.now();
  while (countConnections(result.pkc) === 0 && Date.now() - start < 30_000) {
    await new Promise((r) => setTimeout(r, 500));
  }
  log(`connections after ${((Date.now() - start) / 1000).toFixed(1)}s: ${countConnections(result.pkc)}`);
  if (!result.postCid) return;
  const t = Date.now();
  try {
    const reply: any = await result.pkc.createComment({
      signer: result.signer,
      communityAddress: TEST_COMMUNITY,
      parentCid: result.postCid,
      postCid: result.postCid,
      content: `bitsocial-app-spike reply after ${(awayMs / 1000).toFixed(0)}s in the background.`,
    });
    const verification = new Promise<any>((resolve) => reply.once('challengeverification', resolve));
    reply.on('challenge', () => reply.publishChallengeAnswers({ challengeAnswers: {} }));
    await reply.publish();
    const v = await withTimeout(verification, STEP_TIMEOUT_MS, 'reply after background');
    log(`reply after background: success=${v.challengeSuccess} in ${((Date.now() - t) / 1000).toFixed(1)}s cid ${reply.cid}`, v.challengeSuccess ? 'ok' : 'fail');
  } catch (e) {
    log(`reply after background failed after ${((Date.now() - t) / 1000).toFixed(1)}s: ${errorText(e)}`, 'fail');
  }
}
