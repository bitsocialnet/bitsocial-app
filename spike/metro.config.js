// Metro config for the pkc-js spike.
// pkc-js publishes a browser build under the "browser" export condition; native platforms do not
// ask for it by default, so it is added here. Node built-ins are mapped to browser polyfills
// (like 5chan's Vite aliases) or to an empty module for code the browser build never runs.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const polyfilled = {
  assert: 'assert',
  buffer: 'buffer',
  events: 'events',
  process: 'process/browser.js',
  stream: 'stream-browserify',
  util: 'util/',
};
const nativeOnly = {
  crypto: 'react-native-quick-crypto',
};
const emptyModule = path.resolve(__dirname, 'src/empty-module.js');
const empty = new Set([
  'child_process',
  'dns',
  'fs',
  'fs/promises',
  'http',
  'https',
  'module',
  'net',
  'os',
  'path',
  'perf_hooks',
  'readline',
  'tls',
  'url',
  'v8',
  'worker_threads',
  'zlib',
]);

config.resolver.unstable_conditionNames = ['browser', 'require', 'import', 'react-native'];
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

const upstreamResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const name = moduleName.startsWith('node:') ? moduleName.slice(5) : moduleName;
  const target = polyfilled[name] ?? (platform !== 'web' ? nativeOnly[name] : undefined);
  if (target) return context.resolveRequest(context, target, platform);
  if (empty.has(name) || (platform === 'web' && name === 'crypto')) {
    return { type: 'sourceFile', filePath: emptyModule };
  }
  return (upstreamResolve ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
