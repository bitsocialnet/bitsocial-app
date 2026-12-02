// Control run: the spike's flow in Node with pkc-js's libp2p-js client and no RPC, gateways or
// pubsub providers. Tells apart "the network or targets are down" from "React Native is the problem".
// Run with `node --conditions=browser` to load the same browser build the phone runs.
import 'fake-indexeddb/auto';

globalThis.window ??= globalThis;
const { default: PKC } = await import('@pkcprotocol/pkc-js');

const TEST_COMMUNITY = '12D3KooWKYshDBSaBMk3QYHDiSrJNNC5VCb3pxSEnJBwQ8P4WC24';
const TEST_PROFILE = '12D3KooWGrpURz4BR1EWChGnwmAavSLkW2ie6YWoj2dZE3XLU7bw';
const publishToo = process.argv.includes('--publish');

const t0 = Date.now();
const log = (s) => console.log(`+${((Date.now() - t0) / 1000).toFixed(1)}s ${s}`);
const timeout = (p, ms, label) =>
  Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`${label} timed out`)), ms))]);

const pkc = await PKC({
  libp2pJsClientsOptions: [{ key: 'libp2pjs' }],
  httpRoutersOptions: [
    'https://peers.pleb.bot',
    'https://routing.lol',
    'https://peers.forumindex.com',
    'https://peers.plebpubsub.xyz',
    'https://routerofbitsocial.xyz',
    'https://bsotracker.online',
  ],
  ipfsGatewayUrls: [],
  pubsubKuboRpcClientsOptions: [],
});
log('pkc created');

try {
  const c = await timeout(pkc.getCommunity({ address: TEST_COMMUNITY }), 180_000, 'community');
  log(`community "${c.title}" updatedAt ${c.updatedAt}`);
  const libp2p = pkc.clients.libp2pJsClients.libp2pjs.heliaNode.libp2p;
  for (const conn of libp2p.getConnections()) log(`  connected ${conn.remoteAddr.toString()}`);
} catch (e) {
  log(`community FAILED: ${e.message}`);
}
try {
  const p = await timeout(pkc.getCommunity({ address: TEST_PROFILE }), 180_000, 'profile');
  log(`profile "${p.title}" uiType=${p.suggested?.uiType} pubsubTopic=${p.pubsubTopic ? 'yes' : 'no'}`);
} catch (e) {
  log(`profile FAILED: ${e.message}`);
}
if (publishToo) {
  try {
    const signer = await pkc.createSigner();
    const comment = await pkc.createComment({
      signer,
      communityAddress: TEST_COMMUNITY,
      title: `spike node-control ${new Date().toISOString()}`,
      content: 'bitsocial-app-spike control post from Node, no RPC.',
    });
    comment.on('publishingstatechange', (s) => log(`  publishing state: ${s}`));
    comment.on('challenge', () => comment.publishChallengeAnswers({ challengeAnswers: {} }));
    const v = new Promise((res) => comment.once('challengeverification', res));
    await comment.publish();
    const result = await timeout(v, 180_000, 'challengeverification');
    log(`published: success=${result.challengeSuccess} cid=${comment.cid} errors=${JSON.stringify(result.challengeErrors ?? result.reason)}`);
  } catch (e) {
    log(`publish FAILED: ${e.message}`);
  }
}
await pkc.destroy().catch(() => {});
process.exit(0);
