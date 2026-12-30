import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { WifiOff, RefreshCw, FlaskConical, Stethoscope, UserRound, Palette } from 'lucide-react';
import { SKINS } from 'app-skins';
import { getLook, setLook } from '@/lib/look';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { PREVIEW_EDITION } from '@/config';
import { AUDIENCE_KEY, safeLocal } from '@/lib/storage';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2 no-underline hover:no-underline" aria-label="Menopause Compass home">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="#173D40" />
        <circle cx="16" cy="16" r="11.5" fill="none" stroke="#E5EFEB" strokeWidth="1.2" opacity=".7" />
        <path d="M16 6.5 L19 16 L16 25.5 L13 16 Z" fill="#E5EFEB" />
        <path d="M16 6.5 L19 16 L13 16 Z" fill="#B9634D" />
        <circle cx="16" cy="16" r="1.8" fill="#173D40" />
      </svg>
      {!compact && (
        <span className="text-[17px] font-bold tracking-tight text-ink">
          Menopause <span className="text-teal">Compass</span>
        </span>
      )}
    </Link>
  );
}

/** Patient / professional pill switch. Persists preference locally. */
export function AudienceToggle({ current }: { current: 'patient' | 'academy' }) {
  return (
    <nav aria-label="Audience" className="flex shrink-0 rounded-full border border-line-strong bg-surface p-0.5 text-[13px] font-semibold">
      <Link
        to="/"
        onClick={() => safeLocal.set(AUDIENCE_KEY, 'patient')}
        aria-current={current === 'patient' ? 'page' : undefined}
        className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-3 no-underline hover:no-underline ${current === 'patient' ? 'bg-teal text-white' : 'text-ink hover:bg-sage'}`}
      >
        <UserRound size={15} aria-hidden />
        <span>Patients</span>
      </Link>
      <Link
        to="/academy"
        onClick={() => safeLocal.set(AUDIENCE_KEY, 'academy')}
        aria-current={current === 'academy' ? 'page' : undefined}
        className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-3 no-underline hover:no-underline ${current === 'academy' ? 'bg-teal text-white' : 'text-ink hover:bg-sage'}`}
      >
        <Stethoscope size={15} aria-hidden />
        <span>Clinicians</span>
      </Link>
    </nav>
  );
}

export function PreviewBanner() {
  const [hidden, setHidden] = useState(() => safeLocal.get('mc.previewDismissed', false));
  if (!PREVIEW_EDITION || hidden) return null;
  return (
    <div className="no-print border-b border-line bg-lavender text-[13px]">
      <div className="page-pad mx-auto flex max-w-[1480px] items-center gap-2 py-1.5">
        <FlaskConical size={14} className="shrink-0 text-teal" aria-hidden />
        <p className="min-w-0 flex-1">
          <strong>Preview<span className="hidden sm:inline"> edition</span>.</strong>{' '}
          <span className="hidden sm:inline">Sample content drafted from published sources and awaiting clinical review. </span>
          <span className="sm:hidden">Awaiting clinical review. </span>
          <Link to="/about">
            <span className="hidden sm:inline">Learn more</span>
            <span className="sm:hidden">About</span>
          </Link>
        </p>
        <button
          type="button"
          className="min-h-[32px] shrink-0 rounded-md px-2 font-semibold text-teal hover:bg-surface"
          onClick={() => {
            safeLocal.set('mc.previewDismissed', true);
            setHidden(true);
          }}
          aria-label="Dismiss preview notice"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}

export function OfflineNotice() {
  const [offline, setOffline] = useState(typeof navigator !== 'undefined' && !navigator.onLine);
  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  if (!offline) return null;
  return (
    <div role="status" className="no-print bg-ink text-white text-[13px]">
      <div className="page-pad mx-auto flex max-w-[1480px] items-center gap-2 py-1.5">
        <WifiOff size={14} aria-hidden /> You're offline. Saved pages and your local progress still work; external links need a connection.
      </div>
    </div>
  );
}

/**
 * Switch to the waiting version and reload. The reload runs once the new worker takes over,
 * and after 4 seconds regardless, so a stalled browser never leaves the button looking frozen.
 */
let applying = false;
function applyUpdate() {
  if (applying) return;
  applying = true;
  let reloaded = false;
  const reload = () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  };
  navigator.serviceWorker.addEventListener('controllerchange', reload);
  window.setTimeout(reload, 4000);
  navigator.serviceWorker
    .getRegistration()
    .then((r) => (r?.waiting ? r.waiting.postMessage({ type: 'SKIP_WAITING' }) : reload()))
    .catch(reload);
}

const APPLY_ON_OPEN_KEY = 'mc.updatedOnOpen';
/** True only while the app is just opening, on a landing page, with nothing typed yet, and once per tab. */
function canUpdateOnOpen() {
  try {
    const field = document.activeElement;
    const typing = field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement;
    return performance.now() < 10000 && ['/', '/academy'].includes(window.location.pathname) && !typing && !sessionStorage.getItem(APPLY_ON_OPEN_KEY);
  } catch {
    return false;
  }
}

/** PWA update: applied by itself when the app has just been opened; otherwise the person chooses when. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady]
  } = useRegisterSW();
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!needRefresh || !canUpdateOnOpen()) return;
    sessionStorage.setItem(APPLY_ON_OPEN_KEY, '1');
    setUpdating(true);
    applyUpdate();
  }, [needRefresh]);

  useEffect(() => {
    if (needRefresh || !offlineReady) return;
    const timer = window.setTimeout(() => setOfflineReady(false), 4500);
    return () => window.clearTimeout(timer);
  }, [needRefresh, offlineReady, setOfflineReady]);
  if (!needRefresh && !offlineReady) return null;
  return (
    <div
      role="status"
      className="no-print fixed left-1/2 z-50 w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-xl border border-line bg-surface p-3 shadow-lg"
      style={{ bottom: 'calc(var(--bottom-nav-h) + var(--safe-bottom) + 12px)' }}
    >
      <div className="flex min-h-[36px] items-center gap-3 text-[14px]">
        <RefreshCw size={18} className={`shrink-0 text-teal ${updating ? 'animate-spin' : ''}`} aria-hidden />
        <p className="flex-1">{updating ? 'Updating. The page will reload in a moment.' : needRefresh ? 'Updated content is available.' : 'Ready to work offline.'}</p>
        {needRefresh && !updating && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setUpdating(true);
              applyUpdate();
            }}
          >
            Update
          </button>
        )}
        {!updating && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setNeedRefresh(false);
              setOfflineReady(false);
            }}
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}

export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView({ block: 'start' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export function Footer({ audience }: { audience: 'patient' | 'academy' }) {
  return (
    <footer className="no-print mt-12 border-t border-line">
      <div className={`page-pad mx-auto ${audience === 'patient' ? 'max-w-[1120px]' : 'max-w-[1440px]'} py-6 text-[13px] text-slate`}>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <NavLink to="/sources">Sources</NavLink>
          <NavLink to="/about">About & independence</NavLink>
          <NavLink to="/privacy">Privacy</NavLink>
          <NavLink to={audience === 'patient' ? '/academy' : '/learn'}>{audience === 'patient' ? 'For clinicians' : 'Patient guide'}</NavLink>
          <LookPicker />
        </div>
        <p className="mt-3 max-w-[90ch]">
          Educational information only — not a diagnosis or a substitute for care from your own clinician. In an emergency call 911.
          MSCP Academy is an independent study resource and is not affiliated with or endorsed by The Menopause Society.
        </p>
      </div>
    </footer>
  );
}

const LOOKS = [{ id: '', name: 'App default', blurb: 'Menopause Compass colours', swatch: ['#F5F1EA', '#176C6B', '#B9634D'] }, ...SKINS];

/** Small "Look" control in the footer: optional shared skins, saved on this device only. */
function LookPicker() {
  const [open, setOpen] = useState(false);
  const [look, setLookState] = useState(getLook);
  const current = LOOKS.find((l) => l.id === look) ?? LOOKS[0];
  return (
    <div className={open ? 'w-full' : ''}>
      <button
        type="button"
        className="inline-flex min-h-[32px] items-center gap-1.5 font-semibold text-teal hover:underline"
        aria-expanded={open}
        aria-controls="look-picker"
        onClick={() => setOpen((o) => !o)}
      >
        <Palette size={14} aria-hidden /> Look: {current.name}
      </button>
      {open && (
        <div id="look-picker" role="group" aria-label="Look (saved on this device)" className="mt-2 grid max-w-[640px] grid-cols-2 gap-2 sm:grid-cols-4">
          {LOOKS.map((l) => {
            const on = l.id === look;
            return (
              <button
                key={l.id || 'default'}
                type="button"
                aria-pressed={on}
                title={l.blurb}
                onClick={() => {
                  setLook(l.id);
                  setLookState(l.id);
                }}
                className={`min-w-0 rounded-[var(--radius-control)] border bg-surface p-1.5 text-left text-ink ${on ? 'border-teal ring-2 ring-teal' : 'border-line-strong hover:border-teal'}`}
              >
                <span className="flex h-5 overflow-hidden rounded border border-line" aria-hidden>
                  {l.swatch.map((c, i) => <span key={i} className="flex-1" style={{ background: c }} />)}
                </span>
                <span className="mt-1 block truncate text-[13px] font-semibold">{l.name}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
