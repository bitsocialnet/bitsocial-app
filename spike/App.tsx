// M0 spike: can pkc-js run peer to peer on a phone with no RPC, gateways or pubsub providers?
// Option 1 runs the flow in Hermes at startup, then option 2 runs it in a WebView. Every line goes to
// the screen, the console, the Mac's log sink (dev) and a file on the device (src/device-log.ts).
// When the app returns from the background, it checks connections and publishes another reply.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { afterPolyfills, nativeApis } from './src/polyfills';
import { appendDeviceLog, startDeviceLog } from './src/device-log';
import { checkAfterBackground, runFlow, type FlowResult, type Level } from './src/flow';
import WebViewEngine from './src/WebViewEngine';

type Line = { t: number; text: string; level: Level; source: string };

export default function App() {
  const [lines, setLines] = useState<Line[]>([]);
  const [webviewRun, setWebviewRun] = useState(false);
  const started = useRef(false);
  const t0 = useRef(Date.now());
  const hermesResult = useRef<FlowResult | undefined>(undefined);

  const logFrom = useCallback(
    (source: string) =>
      (text: string, level: Level = 'info') => {
        const t = Date.now() - t0.current;
        const line = `[spike] ${source} +${(t / 1000).toFixed(1)}s ${level.toUpperCase()} ${text}`;
        console.log(line);
        appendDeviceLog(`${new Date().toISOString()} ${line}`);
        // Dev-only log sink on the Mac (scripts/log-sink.mjs via `adb reverse tcp:8099 tcp:8099`).
        if (__DEV__) fetch('http://localhost:8099/log', { method: 'POST', body: line }).catch(() => {});
        setLines((prev) => [...prev, { t, text, level, source }]);
      },
    [],
  );

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    startDeviceLog(`=== run ${new Date().toISOString()} ${Platform.OS} ${String(Platform.Version)} ${__DEV__ ? 'debug' : 'release'}`);
    const log = logFrom('hermes');
    const hermes = typeof (globalThis as any).HermesInternal === 'object';
    log(`platform ${Platform.OS} ${String(Platform.Version)}, Hermes ${hermes}, ${__DEV__ ? 'debug' : 'release'} build`);
    const missing = Object.entries(nativeApis).filter(([, ok]) => !ok).map(([k]) => k);
    const stillMissing = Object.entries(afterPolyfills).filter(([, ok]) => !ok).map(([k]) => k);
    log(`missing natively: ${missing.join(', ') || 'none'}`);
    log(`missing after polyfills: ${stillMissing.join(', ') || 'none'}`);
    // Option 1 in Hermes, then option 2 in a WebView, one after the other.
    void runFlow(async () => (await import('@pkcprotocol/pkc-js')).default, log, `hermes-${Platform.OS}`).then((result) => {
      hermesResult.current = result;
      setWebviewRun(true);
    });
  }, [logFrom]);

  useEffect(() => {
    let backgroundAt: number | undefined;
    const sub = AppState.addEventListener('change', (state) => {
      const log = logFrom('hermes');
      if (state === 'background') {
        backgroundAt = Date.now();
        log('app went to background');
      } else if (state === 'active' && backgroundAt !== undefined) {
        const away = Date.now() - backgroundAt;
        backgroundAt = undefined;
        if (hermesResult.current) void checkAfterBackground(hermesResult.current, log, away);
      }
    });
    return () => sub.remove();
  }, [logFrom]);

  const webviewLog = useCallback(
    async (text: string, level: Level) => logFrom('webview')(text, level),
    [logFrom],
  );

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <StatusBar style="light" />
      <Text style={styles.title}>bitsocial-app-spike</Text>
      {lines.map((line, i) => (
        <Text key={i} style={[styles.line, line.level === 'ok' && styles.ok, line.level === 'fail' && styles.fail]}>
          [{line.source}] +{(line.t / 1000).toFixed(1)}s {line.text}
        </Text>
      ))}
      {webviewRun && <WebViewEngine onLog={webviewLog} dom={{ style: { height: 60 } }} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0d1117' },
  content: { padding: 16, paddingTop: 56 },
  title: { color: '#e6edf3', fontSize: 18, fontWeight: '600', marginBottom: 12 },
  line: {
    color: '#c9d1d9',
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 11,
    marginBottom: 4,
  },
  ok: { color: '#3fb950' },
  fail: { color: '#f85149' },
});
