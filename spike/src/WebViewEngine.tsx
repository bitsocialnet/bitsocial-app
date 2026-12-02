'use dom';

// Option 2: the pkc-js browser build running inside a WebView, reporting back to native.
import { useEffect, useRef, useState } from 'react';
// Static import, so the WebView's "import pkc-js" step measures ~0 (loading is part of the WebView
// start). Note: `expo export` (not `export:embed`, which release builds use) fails on this DOM
// component with "Asset not found: _expo/static/js/web/__common-....js".
import PKC from '@pkcprotocol/pkc-js';

import { installClassFieldShim } from './class-field-shim';
import { runFlow, type Level } from './flow';

installClassFieldShim();

type Props = {
  onLog: (text: string, level: Level) => Promise<void>;
  dom?: import('expo/dom').DOMProps;
};

export default function WebViewEngine({ onLog }: Props) {
  const [lines, setLines] = useState<string[]>([]);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const t0 = Date.now();
    const log = (text: string, level: Level = 'info') => {
      const line = `+${((Date.now() - t0) / 1000).toFixed(1)}s ${text}`;
      setLines((prev) => [...prev, line]);
      void onLog(text, level);
    };
    const ua = navigator.userAgent;
    log(`webview ${ua.slice(0, 80)} secureContext=${window.isSecureContext} subtle=${!!crypto?.subtle} idb=${typeof indexedDB}`);
    void runFlow(async () => PKC, log, 'webview');
  }, [onLog]);

  return (
    <div style={{ fontFamily: 'monospace', fontSize: 10, color: '#8b949e', padding: 4 }}>
      {lines.slice(-3).map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );
}
