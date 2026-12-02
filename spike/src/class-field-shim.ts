// Metro's Babel presets (React Native and Expo web) compile class fields in loose mode, so
// `class X extends Event { type; ... this.type = type }` (progress-events, used by every libp2p dial)
// becomes an assignment that throws on the getter-only Event.prototype.type, in Hermes and in
// WebKit alike. Give such getters a setter that stores an own value, which is what native
// class-field semantics would have done.
export function installClassFieldShim(g: Record<string, any> = globalThis as Record<string, any>) {
  const settable = (proto: object | undefined, key: string) => {
    if (!proto) return;
    const desc = Object.getOwnPropertyDescriptor(proto, key);
    if (!desc?.get || desc.set || !desc.configurable) return;
    const get = desc.get;
    const slot = Symbol(key);
    Object.defineProperty(proto, key, {
      configurable: true,
      enumerable: desc.enumerable,
      get(this: any) {
        return slot in this ? this[slot] : get.call(this);
      },
      set(this: any, value: unknown) {
        this[slot] = value;
      },
    });
  };
  settable(g.Event?.prototype, 'type');
  settable(g.CustomEvent?.prototype, 'detail');

  // libp2p components declare `[Symbol.toStringTag] = '...'` as a class field. Compiled to an
  // assignment, it throws in WebKit, where Symbol.toStringTag on web-API prototypes is read-only.
  // A writable prototype property lets the assignment create the instance's own tag instead.
  for (const name of ['EventTarget', 'Event', 'CustomEvent', 'AbortSignal', 'AbortController']) {
    const proto = g[name]?.prototype;
    if (!proto) continue;
    const desc = Object.getOwnPropertyDescriptor(proto, Symbol.toStringTag);
    if (desc && 'value' in desc && !desc.writable && desc.configurable) {
      Object.defineProperty(proto, Symbol.toStringTag, { ...desc, writable: true });
    }
  }
}
