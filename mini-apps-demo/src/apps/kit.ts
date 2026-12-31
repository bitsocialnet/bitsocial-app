export const { settings, title } = JSON.parse(document.getElementById('config')!.textContent!) as {
  settings: Record<string, number>;
  title: string;
};

export function el<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T;
}

export function mount(markup: string, css = '') {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  el('app').innerHTML = markup;
  el('title').textContent = title;
  document.title = title;
  if (parent !== window) el('title').classList.add('embedded-title');
}

// Demo-only channel. A completed quiz signals availability. The answer stays
// in this document until the reader clicks Share result in the host.
let channel: MessagePort | undefined;
let current = '';
let parameters: Record<string, number> | undefined;
export function suggest(text: string, values?: Record<string, number>) {
  const changed = Boolean(text) !== Boolean(current);
  current = text;
  parameters = values;
  if (changed) channel?.postMessage(Boolean(text));
}

if (parent !== window) {
  window.addEventListener('message', (event) => {
    if (event.source !== parent || event.data !== 'local-preview' || !event.ports[0] || channel) return;
    channel = event.ports[0];
    channel.onmessage = ({ data }) => {
      if (data === 'share') channel?.postMessage({ type: 'snapshot', text: current });
      if (data === 'remix') channel?.postMessage({ type: 'snapshot', settings: parameters });
    };
    channel.postMessage(Boolean(current));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') channel?.postMessage('close');
  });
}

export function range(id: string, label: string, min: number, max: number, value: number, step = 1) {
  return `<label class="range" for="${id}">${label}<output id="${id}Value" for="${id}"></output>
    <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
}
