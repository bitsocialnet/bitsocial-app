import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  CodeXml,
  Download,
  GitFork,
  Info,
  MessageCircle,
  Play,
  X,
} from 'lucide-react';
import { Avatar, Cover } from './art';
import {
  appSource,
  changes,
  examples,
  freshApp,
  kinds,
  people,
  starter,
  templates,
  type MiniApp,
  type Post,
} from './model';
import { Preview, type Request } from './preview';

export function Dialog({
  title,
  subtitle,
  close,
  back,
  children,
  wide = false,
}: {
  title: string;
  subtitle?: string;
  close: () => void;
  back?: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const original = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (original instanceof HTMLElement && original.isConnected) original.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      className={wide ? 'wide' : ''}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        (back ?? close)();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="dialog-content">
        <header className="modal-head">
          {back && (
            <button className="icon" aria-label="Back" onClick={back}>
              <ArrowLeft />
            </button>
          )}
          <div className="dialog-label">
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function About({
  close,
  reset,
  compare,
}: {
  close: () => void;
  reset: () => void;
  compare: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  return (
    <Dialog title="About this demo" close={close}>
      <div className="pad flow">
        <p>
          Five working Mini Apps in a simulated Bitsocial feed. The profiles, likes and starting conversations
          are fictional.
        </p>
        <p>
          Play an app and share a result as an editable reply. Choose Remix to change its settings or HTML and
          post a version that credits the original.
        </p>
        <button className="secondary" onClick={compare}>
          Compare with plain links
        </button>
        <p>
          Changes stay in this browser when local storage is available. Nothing goes to the Bitsocial network.
          Private windows and files opened from disk may forget changes.
        </p>
        <p>
          Only run HTML you trust. Apps run in a sandbox, but can still freeze a tab or show misleading
          content. Never type secrets into them.
        </p>
        {confirm ? (
          <>
            <p role="alert">Remove your demo posts, replies, likes and bookmarks from this browser?</p>
            <div className="actions">
              <button className="secondary" onClick={() => setConfirm(false)}>
                Cancel
              </button>
              <button className="primary danger" onClick={reset}>
                Reset demo
              </button>
            </div>
          </>
        ) : (
          <button className="secondary" onClick={() => setConfirm(true)}>
            Reset local changes
          </button>
        )}
      </div>
    </Dialog>
  );
}

export function AuthorLine() {
  return (
    <div className="author-line">
      <Avatar id="me" />
      <div>
        <strong>{people.me.name}</strong>
        <span>@{people.me.handle} · Only in this demo</span>
      </div>
    </div>
  );
}

export function ReplyEditor({
  post,
  initial,
  close,
  send,
}: {
  post: Post;
  initial: string;
  close: () => void;
  send: (text: string) => void;
}) {
  const [text, setText] = useState(initial);
  return (
    <Dialog title={initial ? 'Share result' : 'Reply'} close={close}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim()) send(text.trim());
        }}
      >
        <div className="pad flow">
          <p className="target">
            Replying to <b>@{people[post.author].handle}</b> {post.app ? 'on ' + post.app.title : ''}
          </p>
          <AuthorLine />
          <textarea
            autoFocus
            aria-label="Reply text"
            rows={4}
            maxLength={500}
            placeholder="Write a reply…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <footer className="modal-foot">
          <span>{text.length} / 500</span>
          <div className="actions">
            <button type="button" className="secondary" onClick={close}>
              Cancel
            </button>
            <button disabled={!text.trim()} className="primary">
              Post reply
            </button>
          </div>
        </footer>
      </form>
    </Dialog>
  );
}

export function Player({
  post,
  close,
  reply,
  remix,
}: {
  post: Post;
  close: () => void;
  reply: (text: string) => void;
  remix: (settings?: Record<string, number>) => void;
}) {
  const app = post.app!;
  const [request, setRequest] = useState<Request>();
  const [consent, setConsent] = useState(app.kind !== 'html');
  const subtitle =
    '@' +
    people[post.author].handle +
    ' · ' +
    (app.kind === 'html' ? 'Custom HTML' : 'Bundled Mini App') +
    ' · Local demo';
  return (
    <Dialog title={app.title} subtitle={subtitle} close={close} wide>
      {consent ? (
        <Preview app={app} onReady={(fn) => setRequest(() => fn)} onClose={close} />
      ) : (
        <div className="pad flow">
          <p>
            This post contains custom HTML and JavaScript. Only run code you trust. It could slow your browser
            or display misleading prompts. Never enter private information.
          </p>
          <button className="primary" onClick={() => setConsent(true)}>
            Run local HTML
          </button>
        </div>
      )}
      <footer className="modal-foot">
        <button
          className="secondary"
          onClick={() =>
            request && (app.kind === 'orbit' || app.kind === 'dollar')
              ? request('remix', (_, params) => remix(params))
              : remix()
          }
        >
          <GitFork />
          Remix
        </button>
        <button
          className="primary"
          onClick={() => (request ? request('share', (text) => reply(text)) : reply(''))}
        >
          <MessageCircle />
          {request ? 'Share result' : 'Reply'}
        </button>
      </footer>
    </Dialog>
  );
}

function TemplatePicker({ pick }: { pick: (app: MiniApp) => void }) {
  return (
    <div className="templates">
      {kinds.map((kind) => (
        <button type="button" key={kind} onClick={() => pick(freshApp(kind))}>
          <Cover app={freshApp(kind)} small />
          <div>
            <strong>{templates[kind].title}</strong>
            <span>{templates[kind].description}</span>
          </div>
          <ChevronRight size={18} />
        </button>
      ))}
      <button type="button" onClick={() => pick({ kind: 'html', title: 'My Mini App', source: starter })}>
        <div className="code-icon">
          <CodeXml />
        </div>
        <div>
          <strong>Custom HTML</strong>
          <span>Paste a self-contained web page</span>
        </div>
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

function Settings({ app, update }: { app: MiniApp; update: (value: MiniApp) => void }) {
  const [fileError, setFileError] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  if (app.kind === 'html')
    return (
      <>
        <label className="field">
          HTML source
          <textarea
            className="code"
            rows={10}
            value={app.source}
            spellCheck={false}
            onChange={(event) => {
              if (picker.current) picker.current.value = '';
              setFileError('');
              update({ ...app, source: event.target.value });
            }}
          />
        </label>
        <label className="field">
          Replace source with an HTML file
          <input
            ref={picker}
            type="file"
            accept=".htm,.html,text/html"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              if (file.size > 1048576) {
                setFileError('The selected file exceeds 1 MiB. Source unchanged.');
                return;
              }
              try {
                const source = await file.text();
                if (picker.current?.files?.[0] !== file) return;
                update({ ...app, source });
                setFileError('');
              } catch {
                if (picker.current?.files?.[0] === file)
                  setFileError('Could not read the file. Source unchanged.');
              }
            }}
          />
        </label>
        {fileError && <p role="alert">{fileError}</p>}
        <p className="hint">
          <Info size={18} />
          Only preview code you trust. Inline CSS and scripts work. External resources, saving data and result
          sharing are restricted. Limit 1 MiB.
        </p>
      </>
    );
  return (
    <div className="settings">
      {templates[app.kind].controls.map((control) => {
        const value = app.settings[control.key];
        const change = (n: number) => {
          const settings = { ...app.settings, [control.key]: n };
          if (app.kind === 'dollar' && settings.from >= settings.to) {
            if (control.key === 'from') settings.to = n + 1;
            else settings.from = n - 1;
          }
          update({ ...app, settings });
        };
        return (
          <label className="field" key={control.key}>
            {control.label}
            {'options' in control ? (
              <select value={value} onChange={(event) => change(Number(event.target.value))}>
                {control.options.map((text, i) => (
                  <option value={i} key={text}>
                    {text}
                  </option>
                ))}
              </select>
            ) : (
              <>
                <output>
                  {value}
                  {control.unit}
                </output>
                <input
                  type="range"
                  min={control.min}
                  max={control.max}
                  step={control.step}
                  value={value}
                  onChange={(event) => change(event.target.valueAsNumber)}
                />
              </>
            )}
          </label>
        );
      })}
    </div>
  );
}

type Stage = 'post' | 'pick' | 'edit' | 'code';
export function Composer({
  base,
  initial,
  pick = false,
  close,
  publish,
}: {
  base?: Post;
  initial?: MiniApp;
  pick?: boolean;
  close: () => void;
  publish: (text: string, app?: MiniApp, parent?: string) => void;
}) {
  const [stage, setStage] = useState<Stage>(initial ? 'edit' : pick ? 'pick' : 'post');
  const [app, setApp] = useState(initial);
  const [caption, setCaption] = useState('');
  const origin = base ?? examples.find((post) => post.app?.kind === app?.kind);

  const [code, setCode] = useState('');
  const [preview, setPreview] = useState<MiniApp>();
  const current = app && stage === 'code' ? { kind: 'html' as const, title: app.title, source: code } : app;
  const goBack =
    stage === 'code'
      ? () => setStage('edit')
      : stage === 'pick'
        ? () => setStage('post')
        : stage === 'edit' && !base
          ? () => setStage('pick')
          : undefined;
  const heading =
    stage === 'post'
      ? 'New post'
      : stage === 'pick'
        ? 'Create a Mini App'
        : stage === 'code'
          ? 'Edit HTML'
          : base
            ? 'Remix ' + base.app!.title
            : 'Create a Mini App';
  const invalid =
    current?.kind === 'html' && (!current.source.trim() || new Blob([current.source]).size > 1048576);
  const ready = current && current.title.trim() && !invalid;
  const publishApp = () => {
    if (!current || !ready) return;
    publish(caption.trim(), { ...current, title: current.title.trim() }, origin?.id);
  };
  return (
    <Dialog title={heading} close={close} back={goBack}>
      {stage === 'pick' ? (
        <TemplatePicker
          pick={(value) => {
            setApp(value);
            setCode('');
            setStage('edit');
          }}
        />
      ) : (
        <>
          <div className="pad flow">
            <AuthorLine />
            {stage !== 'post' && origin && current && (
              <div>
                <p className="target">
                  <GitFork size={16} /> Based on {origin.app!.title} by @{people[origin.author].handle}
                </p>
                <div className="comparison-detail">{changes(origin.app!, current)}</div>
              </div>
            )}
            <textarea
              aria-label="Post text"
              autoFocus={stage === 'post'}
              rows={stage === 'post' ? 4 : 2}
              maxLength={500}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={base ? 'What did you change?' : "What's happening?"}
            />
            {stage !== 'post' && current && (
              <>
                <label className="field">
                  App name
                  <input
                    value={current.title}
                    maxLength={36}
                    placeholder="Give your Mini App a name"
                    onChange={(e) => setApp({ ...app!, title: e.target.value })}
                  />
                </label>
                <Settings
                  app={current}
                  update={(value) => {
                    if (stage === 'code' && value.kind === 'html') setCode(value.source);
                    else setApp((previous) => ({ ...value, title: previous?.title ?? value.title }));
                  }}
                />
                {invalid && <p role="alert">Provide a nonempty HTML file up to 1 MiB.</p>}
                {current.kind !== 'html' && (
                  <div className="actions code-actions">
                    <button
                      type="button"
                      className="link"
                      onClick={() => {
                        setCode(appSource(current));
                        setStage('code');
                      }}
                    >
                      <CodeXml />
                      Edit HTML
                    </button>
                    <button
                      type="button"
                      className="link"
                      onClick={() => {
                        const url = URL.createObjectURL(
                          new Blob([appSource(current)], { type: 'text/html' }),
                        );
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = current.kind + '.html';
                        a.click();
                        setTimeout(() => URL.revokeObjectURL(url), 2000);
                      }}
                    >
                      <Download />
                      Save HTML
                    </button>
                  </div>
                )}
                {stage === 'code' && (
                  <p className="subtle">
                    Posting saves a custom HTML version. Going back returns to the template and discards code
                    edits.
                  </p>
                )}
              </>
            )}
          </div>
          <footer className="modal-foot">
            {stage === 'post' ? (
              <>
                <button className="secondary" onClick={() => setStage('pick')}>
                  <CodeXml />
                  Add Mini App
                </button>
                <button
                  className="primary"
                  disabled={!caption.trim()}
                  onClick={() => publish(caption.trim())}
                >
                  Post
                </button>
              </>
            ) : (
              <>
                <button className="secondary" disabled={!ready} onClick={() => setPreview(current)}>
                  <Play />
                  Preview
                </button>
                <button className="primary" disabled={!ready} onClick={publishApp}>
                  {base ? 'Post remix' : 'Post Mini App'}
                </button>
              </>
            )}
          </footer>
        </>
      )}
      {preview && (
        <Dialog title={'Preview · ' + preview.title} close={() => setPreview(undefined)} wide>
          <Preview app={preview} onClose={() => setPreview(undefined)} />
          <footer className="modal-foot">
            <button className="secondary" onClick={() => setPreview(undefined)}>
              <ArrowLeft />
              Back to editor
            </button>
          </footer>
        </Dialog>
      )}
    </Dialog>
  );
}
