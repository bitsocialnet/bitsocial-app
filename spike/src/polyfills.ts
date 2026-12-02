// Must be the first import. Records which web APIs the runtime lacks, then fills them.
import { Platform } from 'react-native';

import { installClassFieldShim } from './class-field-shim';

const g = globalThis as Record<string, any>;

const safeJson = (value: unknown) => {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

const probe = (): Record<string, boolean> => ({
  'crypto.subtle': !!g.crypto?.subtle,
  'crypto.getRandomValues': typeof g.crypto?.getRandomValues === 'function',
  indexedDB: typeof g.indexedDB !== 'undefined',
  WebSocket: typeof g.WebSocket === 'function',
  WebTransport: typeof g.WebTransport === 'function',
  WebAssembly: typeof g.WebAssembly === 'object',
  TextEncoder: typeof g.TextEncoder === 'function',
  TextDecoder: typeof g.TextDecoder === 'function',
  EventTarget: typeof g.EventTarget === 'function',
  Event: typeof g.Event === 'function',
  CustomEvent: typeof g.CustomEvent === 'function',
  AbortController: typeof g.AbortController === 'function',
  'AbortSignal.timeout': typeof g.AbortSignal?.timeout === 'function',
  'AbortSignal.any': typeof g.AbortSignal?.any === 'function',
  'Promise.withResolvers': typeof (Promise as any).withResolvers === 'function',
  structuredClone: typeof g.structuredClone === 'function',
  queueMicrotask: typeof g.queueMicrotask === 'function',
  ReadableStream: typeof g.ReadableStream === 'function',
  'Symbol.asyncIterator': typeof Symbol.asyncIterator === 'symbol',
  Buffer: typeof g.Buffer === 'function',
  process: typeof g.process === 'object',
  fetch: typeof g.fetch === 'function',
  URL: typeof g.URL === 'function',
});

export const nativeApis = probe();

if (Platform.OS !== 'web') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('react-native-quick-crypto').install();

  // In-memory IndexedDB: enough to test networking. Persistence needs a real storage adapter.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('fake-indexeddb/auto');

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const shim = require('event-target-shim');
  g.EventTarget ??= shim.EventTarget;
  g.Event ??= shim.Event;
  g.CustomEvent ??= class CustomEvent extends g.Event {
    detail: unknown;
    constructor(type: string, init?: { detail?: unknown }) {
      super(type, init);
      this.detail = init?.detail;
    }
  };

  installClassFieldShim(g);

  // React Native's WebSocket never sets bufferedAmount (it reads undefined). @libp2p/websockets
  // treats `undefined < max` as a full buffer and waits forever for `bufferedAmount === 0`, so the
  // Noise handshake stalls. React Native queues sends natively and reports no buffer, so report 0.
  const RNWebSocket = g.WebSocket;
  g.WebSocket = class WebSocket extends RNWebSocket {
    constructor(...args: any[]) {
      super(...args);
      if (typeof (this as any).bufferedAmount !== 'number') {
        Object.defineProperty(this, 'bufferedAmount', { configurable: true, get: () => 0 });
      }
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const processPolyfill = require('process/browser.js');
  g.process = { ...processPolyfill, ...g.process, env: { ...processPolyfill.env, ...g.process?.env } };
  g.process.version ??= 'v22.0.0';
  g.process.versions ??= {};
  // Debug namespaces for pkc-logger (debug) and libp2p (weald); both read process.env.DEBUG.
  g.process.env.DEBUG =
    'pkc-js:*,-pkc-js:*:trace,libp2p:websockets*,libp2p:webtransport*,libp2p:connection-manager*,libp2p:dialer*,*delegated-routing*,helia:routers*';

  // Dev only: forward console output to the Mac's log sink (scripts/log-sink.mjs), batched.
  if (__DEV__) {
    const queue: string[] = [];
    let sent = 0;
    const flush = () => {
      if (!queue.length) return;
      const body = queue.splice(0, queue.length).join('\n');
      fetch('http://localhost:8099/log', { method: 'POST', body }).catch(() => {});
    };
    setInterval(flush, 500);
    for (const level of ['log', 'info', 'warn', 'error', 'debug'] as const) {
      const original = console[level].bind(console);
      console[level] = (...args: unknown[]) => {
        original(...args);
        if (sent > 5000) return;
        const text = args
          .filter((a) => !(typeof a === 'string' && a.startsWith('color:')))
          .map((a) => (typeof a === 'string' ? a.replace(/%c/g, '') : a instanceof Error ? `${a.name}: ${a.message}` : safeJson(a)))
          .join(' ');
        if (text.startsWith('[spike]')) return; // App.tsx posts these itself
        sent++;
        queue.push(`[console.${level}] ${text.slice(0, 600)}`);
      };
    }
  }

  if (typeof g.AbortSignal?.timeout !== 'function') {
    g.AbortSignal.timeout = (ms: number) => {
      const controller = new AbortController();
      setTimeout(() => controller.abort(new Error('TimeoutError')), ms);
      return controller.signal;
    };
  }
  if (typeof g.AbortSignal?.any !== 'function') {
    g.AbortSignal.any = (signals: AbortSignal[]) => {
      const controller = new AbortController();
      for (const signal of signals) {
        if (signal.aborted) {
          controller.abort(signal.reason);
          break;
        }
        signal.addEventListener('abort', () => controller.abort(signal.reason), { once: true });
      }
      return controller.signal;
    };
  }
  if (typeof g.AbortSignal?.prototype?.throwIfAborted !== 'function') {
    g.AbortSignal.prototype.throwIfAborted = function throwIfAborted(this: AbortSignal) {
      if (this.aborted) throw this.reason ?? new Error('AbortError');
    };
  }
  if (typeof (Promise as any).withResolvers !== 'function') {
    (Promise as any).withResolvers = () => {
      let resolve!: (v: unknown) => void;
      let reject!: (e: unknown) => void;
      const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    };
  }
}

export const afterPolyfills = probe();
