import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronRight,
  CircleHelp,
  Feather,
  GitFork,
  Heart,
  House,
  LayoutGrid,
  Link2,
  MessageCircle,
  Moon,
  Plus,
  Search,
  Sun,
  UserRound,
  X,
} from 'lucide-react';
import logo from './bitsocial.png';
import { Avatar, Cover } from './art';
import { About, Composer, Player, ReplyEditor } from './dialogs';
import {
  appSource,
  changes,
  conversation,
  emptyState,
  examples,
  newId,
  people,
  readState,
  relativeTime,
  storageKey,
  templates,
  type Author,
  type MiniApp,
  type Post,
  type Reply,
} from './model';
import './style.css';

type Overlay =
  | { type: 'app'; post: Post }
  | { type: 'reply'; post: Post; initial: string }
  | { type: 'compose'; post?: Post; initial?: MiniApp; pick?: boolean }
  | { type: 'about' };

const tabs = [
  ['home', 'Home', House],
  ['apps', 'Mini Apps', LayoutGrid],
  ['saved', 'Bookmarks', Bookmark],
  ['profile', 'Profile', UserRound],
] as const;
const route = () => location.hash.slice(1) || 'home';

function Account({ id, time }: { id: Author; time?: Post['time'] }) {
  return (
    <div className="account">
      <strong>{people[id].name}</strong>
      <span>@{people[id].handle}</span>
      {time !== undefined && <span>· {relativeTime(time)}</span>}
    </div>
  );
}

// This comparison uses the original five bundled examples only. Never open
// a custom document or content from storage outside the sandbox.
function PlainLink({ example }: { example: Post }) {
  const [href, setHref] = useState('');
  useEffect(() => {
    if (!examples.includes(example) || !example.app || example.app.kind === 'html') return;
    const url = URL.createObjectURL(new Blob([appSource(example.app)], { type: 'text/html;charset=utf-8' }));
    setHref(url);
    return () => URL.revokeObjectURL(url);
  }, [example]);
  return (
    <a className="link" href={href} target="_blank" rel="noopener noreferrer">
      {example.app?.title} <ArrowUpRight />
    </a>
  );
}

function App() {
  const [state, setState] = useState(readState);
  const [volatile, setVolatile] = useState(false);
  const [page, setPage] = useState(route);
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState<Overlay>();
  const [toast, setToast] = useState('');
  const [manualLink, setManualLink] = useState('');
  const timeout = useRef<number>(0);
  const search = useRef<HTMLInputElement>(null);
  const mobileSearch = useRef<HTMLInputElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const destination = useRef<'top' | 'reply' | null>(null);
  const latestReply = useRef<HTMLDivElement>(null);
  // A normal close keeps the feed in place. Publishing instead reveals
  // the new post or reply after the modal has restored focus.
  useLayoutEffect(() => {
    if (modal || !destination.current) return;
    if (destination.current === 'reply') latestReply.current?.scrollIntoView({ block: 'center' });
    else window.scrollTo(0, 0);
    destination.current = null;
  });
  const close = () => setModal(undefined);
  const clear = () => {
    setQuery('');
    setSearchOpen(false);
  };
  function focusSearch() {
    if (search.current?.offsetWidth) search.current.focus();
    else {
      setSearchOpen(true);
      requestAnimationFrame(() => mobileSearch.current?.focus());
    }
  }
  const notify = (text: string) => {
    setToast(text);
    window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => setToast(''), 3200);
  };
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      setVolatile(false);
    } catch {
      setVolatile(true);
    }
    document.documentElement.dataset.theme = state.dark ? 'dark' : 'light';
  }, [state]);
  useEffect(() => {
    const onHash = () => {
      setPage(route());
      close();
      clear();
    };
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        !document.querySelector('dialog[open]') &&
        event.target !== search.current &&
        event.target !== mobileSearch.current &&
        !event.metaKey &&
        !event.ctrlKey
      ) {
        event.preventDefault();
        focusSearch();
      }
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('keydown', onKey);
    };
  }, []);
  const go = (next: string) => {
    clear();
    close();
    if (route() !== next) location.hash = next;
    setPage(next);
    window.scrollTo(0, 0);
  };
  const posts = [...state.posts, ...examples];
  const replies = [...conversation, ...state.replies];
  const plain = page === 'links' || page.startsWith('links/');
  const thread = posts.find((p) => page === 'post/' + p.id || page === 'links/' + p.id);
  const lookup = (id: string) => posts.find((p) => p.id === id);
  const toggle = (key: 'likes' | 'bookmarks', id: string) => {
    const has = state[key].includes(id);
    setState({ ...state, [key]: has ? state[key].filter((x) => x !== id) : [id, ...state[key]] });
    if (key === 'bookmarks') notify(has ? 'Removed from bookmarks' : 'Saved to bookmarks');
  };
  const reply = (post: Post, initial = '') => setModal({ type: 'reply', post, initial });
  const play = (post: Post) => setModal({ type: 'app', post });
  const compose = (pick: boolean) => setModal({ type: 'compose', pick });
  const remix = (post: Post, settings?: Record<string, number>) => {
    if (!post.app) return;
    const initial = { ...post.app, title: ('My ' + post.app.title).slice(0, 36) };
    if (settings && initial.kind !== 'html') initial.settings = settings;
    setModal({ type: 'compose', post, initial });
  };
  const showPost = (post: Post) =>
    go((plain && examples.includes(post) && !query ? 'links/' : 'post/') + post.id);
  const copy = async (post: Post) => {
    const url = new URL(location.href);
    url.hash = 'post/' + post.id;
    try {
      await navigator.clipboard.writeText(url.href);
      notify('Copied local post link');
    } catch {
      setManualLink(url.href);
    }
  };

  function postCard(post: Post) {
    const { app, author, id } = post;
    const origin = post.parent ? lookup(post.parent) : undefined;
    const comparison = origin?.app && app && changes(origin.app, app);
    const likes = state.likes.includes(id),
      saved = state.bookmarks.includes(id);
    const count = replies.filter((r) => r.post === id).length;
    const info = app && app.kind !== 'html' ? templates[app.kind] : undefined;
    return (
      <article className="post" key={id} aria-label={app?.title || post.text}>
        <Avatar id={author} />
        <div className="content">
          <button className="byline" onClick={() => showPost(post)}>
            <Account id={author} time={post.time} />
          </button>
          {origin && (
            <button className="origin" onClick={() => showPost(origin)}>
              <GitFork />
              Remixed from {origin.app?.title} by @{people[origin.author].handle}
            </button>
          )}
          {comparison && <div className="comparison-detail">{comparison}</div>}
          {post.text && (
            <button className="caption" onClick={() => showPost(post)}>
              {post.text}
            </button>
          )}
          {plain && !term && examples.includes(post) ? (
            <PlainLink example={post} />
          ) : (
            app && (
              <div className="attachment">
                <button className="launch" onClick={() => play(post)} aria-label={'Open ' + app.title}>
                  <Cover app={app} />
                </button>
                <div className="card-bar">
                  <div className="category">
                    <LayoutGrid />
                    {info?.category ?? 'Custom HTML'}
                  </div>
                  <div className="actions">
                    <button className="secondary remix" onClick={() => remix(post)}>
                      <GitFork />
                      Remix
                    </button>
                    <button className="primary" onClick={() => play(post)}>
                      {info?.action ?? 'Open'}
                      <ArrowUpRight />
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
          <div className="social">
            <button
              aria-label={'Replies, ' + count}
              onClick={() => (thread === post ? reply(post) : showPost(post))}
            >
              <MessageCircle />
              {count}
            </button>
            <button
              aria-label={'Like, ' + (post.likes + Number(likes))}
              className="like"
              aria-pressed={likes}
              onClick={() => toggle('likes', id)}
            >
              <Heart />
              {post.likes + Number(likes)}
            </button>
            <button aria-label="Bookmark" aria-pressed={saved} onClick={() => toggle('bookmarks', id)}>
              <Bookmark />
            </button>
            <button aria-label="Copy local post link" title="Copy local post link" onClick={() => copy(post)}>
              <Link2 />
            </button>
          </div>
        </div>
      </article>
    );
  }

  function response(r: Reply) {
    const original = lookup(r.post);
    return (
      <div ref={r === state.replies.at(-1) ? latestReply : undefined} className="response" key={r.id}>
        <Avatar id={r.author} />
        <div className="content">
          <Account id={r.author} time={r.time} />
          {page === 'profile' && original && (
            <button className="origin" onClick={() => showPost(original)}>
              In reply to {original.app?.title ?? people[original.author].name}
            </button>
          )}
          <p>{r.text}</p>
        </div>
      </div>
    );
  }
  function empty(icon: ReactNode, title: string, action: string, click: () => void) {
    return (
      <div className="empty">
        {icon}
        <h2>{title}</h2>
        <button className="secondary" onClick={click}>
          {action}
        </button>
      </div>
    );
  }
  const term = query.trim().toLowerCase();
  const results = posts.filter((p) =>
    [
      p.text,
      p.app?.title,
      people[p.author].name,
      people[p.author].handle,
      p.app?.kind === 'html' ? 'HTML' : p.app && templates[p.app.kind].category,
    ]
      .join(' ')
      .toLowerCase()
      .includes(term),
  );
  const title = term
    ? 'Search'
    : plain
      ? 'Plain links'
      : page.startsWith('post/')
        ? 'Post'
        : (tabs.find(([path]) => page === path)?.[1] ?? 'Home');
  function mainContent() {
    if (term)
      return results.length
        ? results.map(postCard)
        : empty(<Search />, 'No matching posts', 'Clear search', clear);
    if (page === 'links')
      return (
        <>
          <p className="comparison">
            The same five apps open in new tabs as standalone pages. Return here to reply.{' '}
            <button className="link" onClick={() => go('home')}>
              Show interactive posts
            </button>
          </p>
          {examples.map(postCard)}
        </>
      );
    if (page === 'apps')
      return (
        <>
          <div className="section-title">
            <h2>Explore Mini Apps</h2>
            <button className="primary" onClick={() => compose(true)}>
              <Plus />
              Create
            </button>
          </div>
          <div className="gallery">
            {posts
              .filter((post) => post.app)
              .map((p) => (
                <button key={p.id} onClick={() => showPost(p)}>
                  <Cover app={p.app!} />
                  <div className="gallery-info">
                    <Avatar id={p.author} />
                    <div>
                      <strong>{p.app!.title}</strong>
                      <span>@{people[p.author].handle}</span>
                    </div>
                  </div>
                </button>
              ))}
          </div>
        </>
      );
    if (page === 'saved')
      return state.bookmarks.length
        ? state.bookmarks
            .map(lookup)
            .filter((post): post is Post => !!post)
            .map(postCard)
        : empty(<Bookmark />, 'Your bookmarks will appear here', 'Browse Mini Apps', () => go('apps'));
    if (page === 'profile')
      return (
        <>
          <div className="profile">
            <Avatar id="me" />
            <div>
              <Account id="me" />
              <span>
                {state.posts.length} posts · {state.replies.length} replies · Local demo
              </span>
            </div>
          </div>
          {state.posts.map(postCard)}
          {state.replies.slice().reverse().map(response)}
          {!state.posts.length &&
            !state.replies.length &&
            empty(<Feather />, 'Make your first post', 'Create post', () => compose(false))}
        </>
      );
    if (page.startsWith('post/') || plain) {
      if (!thread) return empty(<Link2 />, 'This post isn’t in your local demo', 'Go home', () => go('home'));
      const children = plain ? [] : posts.filter((p) => p.parent === thread.id);
      return (
        <>
          {postCard(thread)}
          <div className="quick">
            <Avatar id="me" />
            <button className="prompt" onClick={() => reply(thread)}>
              Write a reply…
            </button>
            <button className="primary" onClick={() => reply(thread)}>
              Reply
            </button>
          </div>
          {replies.filter((r) => r.post === thread.id).map(response)}
          {children.length > 0 && (
            <>
              <h2 className="thread-remixes">Remixes</h2>
              {children.map(postCard)}
            </>
          )}
        </>
      );
    }
    return (
      <>
        <div className="quick">
          <Avatar id="me" />
          <button onClick={() => compose(false)} className="prompt">
            What's happening?
          </button>
          <button className="chip" onClick={() => compose(true)}>
            <LayoutGrid />
            Mini App
          </button>
        </div>
        {posts.map(postCard)}
      </>
    );
  }
  const searchField = (mobile = false) => (
    <div className="search">
      <Search size={20} />
      <input
        aria-label="Search posts and Mini Apps"
        type="search"
        ref={mobile ? mobileSearch : search}
        onKeyDown={(event) => {
          if (event.key === 'Escape') clear();
        }}
        placeholder="Search posts and Mini Apps"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          window.scrollTo(0, 0);
        }}
      />
      {query || mobile ? (
        <button aria-label="Clear search" onClick={clear}>
          <X size={18} />
        </button>
      ) : (
        <kbd>/</kbd>
      )}
    </div>
  );
  return (
    <div className="layout">
      <aside className="left">
        <button className="brand" onClick={() => go('home')}>
          <img src={logo} alt="" />
          Bitsocial
        </button>
        <nav aria-label="Main">
          {tabs.map(([path, label, Icon]) => (
            <button
              key={path}
              onClick={() => go(path)}
              aria-label={label}
              aria-current={page === path && !term ? 'page' : undefined}
            >
              <Icon />
              <span>{label}</span>
            </button>
          ))}
          <button className="primary create" aria-label="New post" onClick={() => compose(false)}>
            <Feather />
            <span>New post</span>
          </button>
        </nav>
        <div className="left-foot">
          <button aria-label="About this demo" className="about" onClick={() => setModal({ type: 'about' })}>
            <CircleHelp />
            <span>About this demo</span>
          </button>
          <button
            aria-label={'View profile for ' + people.me.name + ' @' + people.me.handle}
            className="identity"
            onClick={() => go('profile')}
          >
            <Avatar id="me" />
            <Account id="me" />
          </button>
        </div>
      </aside>
      <main>
        <header className="feed-head">
          {term || plain || page.startsWith('post/') ? (
            <button
              aria-label="Back to feed"
              className="icon"
              onClick={() => go(plain && thread ? 'links' : 'home')}
            >
              <ArrowLeft />
            </button>
          ) : (
            <img className="mobile-logo" src={logo} alt="Bitsocial" />
          )}
          <h1>{title}</h1>
          <button className="demo" onClick={() => setModal({ type: 'about' })}>
            Local demo
          </button>
          <button
            className="icon search-btn"
            aria-label="Search"
            onClick={() => (searchOpen ? clear() : focusSearch())}
          >
            <Search />
          </button>
          <button
            className="icon"
            aria-label={state.dark ? 'Light theme' : 'Dark theme'}
            onClick={() => setState({ ...state, dark: !state.dark })}
          >
            {state.dark ? <Sun /> : <Moon />}
          </button>
        </header>
        {(searchOpen || term) && <div className="mobile-search">{searchField(true)}</div>}
        {volatile && (
          <p className="storage-warning" role="alert">
            Storage unavailable or full. New changes may disappear on reload.
          </p>
        )}
        <div className="feed-body">{mainContent()}</div>
      </main>
      <aside className="right">
        {searchField()}
        <section className="shortcuts">
          <div className="side-title">
            <h2>Mini Apps</h2>
            <button className="link" onClick={() => go('apps')}>
              View all
            </button>
          </div>
          {examples.map((p) => (
            <button key={p.id} className="shortcut" onClick={() => play(p)}>
              <Cover app={p.app!} small />
              <div>
                <strong>{p.app!.title}</strong>
                <span>{templates[p.id as keyof typeof templates].category}</span>
              </div>
              <ChevronRight size={18} />
            </button>
          ))}
        </section>
        {state.posts.some((p) => p.parent) ? (
          <section className="shortcuts">
            <div className="side-title">
              <h2>Your remixes</h2>
            </div>
            {state.posts
              .filter((p) => p.parent)
              .slice(0, 3)
              .map((p) => (
                <button className="shortcut" key={p.id} onClick={() => showPost(p)}>
                  <Cover app={p.app!} small />
                  <div>
                    <strong>{p.app!.title}</strong>
                    <span>From {lookup(p.parent!)?.app?.title}</span>
                  </div>
                  <ChevronRight size={18} />
                </button>
              ))}
          </section>
        ) : (
          <section className="tip">
            <div className="tip-icon">
              <GitFork />
            </div>
            <h2>Make it yours</h2>
            <p>Remix a Mini App, change how it works, and share your version.</p>
            <button className="link" onClick={() => remix(examples[1])}>
              Remix Cloud Hop <ArrowUpRight />
            </button>
          </section>
        )}
      </aside>
      {modal?.type === 'about' && (
        <About
          close={close}
          compare={() => go('links')}
          reset={() => {
            setState(emptyState());
            go('home');
            notify('Local demo reset');
          }}
        />
      )}
      {modal?.type === 'app' && (
        <Player
          post={modal.post}
          close={close}
          reply={(initial) => reply(modal.post, initial)}
          remix={(settings) => remix(modal.post, settings)}
        />
      )}
      {modal?.type === 'compose' && (
        <Composer
          base={modal.post}
          initial={modal.initial}
          pick={modal.pick}
          close={close}
          publish={(text, app, parent) => {
            const post: Post = { id: newId(), author: 'me', likes: 0, text, app, parent, time: Date.now() };
            setState({ ...state, posts: [post, ...state.posts] });
            destination.current = 'top';
            go('home');
            notify(parent ? 'Remix posted locally' : 'Posted locally');
          }}
        />
      )}
      {modal?.type === 'reply' && (
        <ReplyEditor
          post={modal.post}
          initial={modal.initial}
          close={close}
          send={(text) => {
            const item: Reply = { id: newId(), author: 'me', text, time: Date.now(), post: modal.post.id };
            setState({ ...state, replies: [...state.replies, item] });
            destination.current = 'reply';
            showPost(modal.post);
            notify('Reply posted locally');
          }}
        />
      )}
      {manualLink && (
        <div className="manual-link">
          <label>
            Copy this local link
            <input autoFocus onFocus={(e) => e.target.select()} readOnly value={manualLink} />
          </label>
          <button className="icon" aria-label="Close link" onClick={() => setManualLink('')}>
            <X />
          </button>
        </div>
      )}
      <div role="status" className="toast">
        {toast && (
          <>
            <Check />
            {toast}
          </>
        )}
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
