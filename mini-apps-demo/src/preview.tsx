import { useLayoutEffect, useRef, useState } from 'react';
import { appSource, templates, type MiniApp } from './model';

const policy = `<!doctype html><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'">
<meta name="referrer" content="no-referrer">`;

// Only a host click can request a snapshot. Close or replacement invalidates
// the port. No window message or unsolicited reply can open the composer.
export type Request = (
  action: 'share' | 'remix',
  accept: (text: string, settings?: Record<string, number>) => void,
) => void;

function parameters(app: MiniApp, values: unknown) {
  if ((app.kind !== 'orbit' && app.kind !== 'dollar') || !values || typeof values !== 'object') return;
  const snapshot: Record<string, number> = {};
  for (const { key, min, max, step } of templates[app.kind].controls) {
    const n = (values as Record<string, unknown>)[key];
    if (typeof n !== 'number' || !Number.isInteger(n) || n < min || n > max || (n - min) % step !== 0) return;
    snapshot[key] = n;
  }
  if (app.kind === 'dollar' && snapshot.from >= snapshot.to) return;
  return snapshot;
}

// Only built-in examples receive a port. Imported HTML stays disconnected.
export function Preview({
  app,
  onReady,
  onClose,
}: {
  app: MiniApp;
  onReady?: (request?: Request) => void;
  onClose: () => void;
}) {
  const port = useRef<MessagePort | null>(null);
  const loaded = useRef(false);
  const [blocked, setBlocked] = useState(false);
  useLayoutEffect(
    () => () => {
      port.current?.close();
      port.current = null;
    },
    [],
  );
  const source = policy + appSource(app).replace(/^\s*<!doctype html>/i, '');
  if (blocked) return <p role="alert">This app tried to navigate away. The demo closed it.</p>;
  return (
    <iframe
      title={app.title}
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
      srcDoc={source}
      onLoad={(event) => {
        if (loaded.current) {
          port.current?.close();
          port.current = null;
          onReady?.();
          setBlocked(true);
          return;
        }
        loaded.current = true;
        if (app.kind === 'html') return;
        const { port1, port2 } = new MessageChannel();
        port.current = port1;
        let pending: Parameters<Request>[1] | undefined;
        const request: Request = (action, accept) => {
          if (port.current !== port1 || pending) return;
          pending = accept;
          port1.postMessage(action);
        };
        port1.onmessage = ({ data }) => {
          if (port.current !== port1) return;
          if (data === 'close') onClose();
          if (typeof data === 'boolean') onReady?.(data ? request : undefined);
          if (pending && data?.type === 'snapshot') {
            const accept = pending;
            pending = undefined;
            accept(
              typeof data.text === 'string' && data.text.length <= 500 ? data.text : '',
              parameters(app, data.settings),
            );
          }
        };
        event.currentTarget.contentWindow?.postMessage('local-preview', '*', [port2]);
      }}
    />
  );
}
