import { RotatingArt } from '@/components/ui/RotatingArt';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpenCheck, ListChecks, Bot, ArrowRight, Play, Sparkles, AlertTriangle, CalendarClock } from 'lucide-react';
import { modules, moduleById, questions, certification, isCertificationStale, CONTENT_RELEASE } from '@/content';
import { ALLOW_DEMO_MODE } from '@/config';
import { DEFAULT_CONFIG, moduleStats, weakModuleIds } from '@/lib/quiz';
import { safeLocal } from '@/lib/storage';
import { formatDate, relativeDay, plural } from '@/lib/format';
import { usePageTitle } from '@/lib/usePageTitle';
import { useProgress } from './useProgress';
import { createSession, loadActive } from './sessionStore';

export const LAST_MODULE_KEY = 'mc.lastModule';

/* ═════════════ A01 — Dashboard ═════════════ */
export function AcademyDashboard() {
  usePageTitle('MSCP Academy');
  const navigate = useNavigate();
  const { attempts, sessions, loading, error } = useProgress();
  const [starting, setStarting] = useState(false);
  const last = safeLocal.get<{ slug: string; at: string } | null>(LAST_MODULE_KEY, null);
  const lastModule = last ? modules.find((m) => m.slug === last.slug) : null;
  const active = loadActive();
  const verified = questions.filter((q) => q.status === 'verified').length;
  const isNew = !loading && attempts.length === 0 && !lastModule && !active;
  const weak = weakModuleIds(attempts).slice(0, 3);
  const stats = moduleStats(attempts);
  const answered = attempts.length;
  const pct = answered ? Math.round((attempts.filter((a) => a.correct).length / answered) * 100) : null;
  const lastSession = sessions.find((s) => s.completedAt);

  const quickStart = async () => {
    if (loadActive()) return navigate('/academy/practice/session');
    setStarting(true);
    const mode = verified >= 10 ? 'practice' : ALLOW_DEMO_MODE ? 'demo' : 'practice';
    const s = await createSession({ ...DEFAULT_CONFIG, mode, count: 10 }, attempts);
    setStarting(false);
    navigate(s ? '/academy/practice/session' : '/academy/practice/setup');
  };

  const continueHref = active ? '/academy/practice/session' : lastModule ? `/academy/review/${lastModule.slug}` : `/academy/review/${modules[0].slug}`;
  const nextModule = lastModule ?? modules[0];
  const continueTitle = active ? 'Resume practice' : lastModule ? 'Continue reading' : 'Start with Module 1';
  const continueSub = active
    ? `Question ${active.index + 1} of ${active.questionIds.length}${active.scored ? '' : ' · Unscored demo'}`
    : nextModule.title;

  return (
    <div className="page-pad container-academy py-5 sm:py-6">
      <section className="study-intro study-start">
        <div className="min-w-0">
          <p className="eyebrow">MSCP study guide</p>
          <h1>{isNew ? 'MSCP Academy' : 'Welcome back'}</h1>
          <p className="meta">
            {lastSession ? <>Last studied {relativeDay(lastSession.completedAt!)}</> : 'Independent study · Progress stays on this device'}
          </p>
        </div>
        <RotatingArt audience="academy" />
        <div className="study-next">
          <Link to={continueHref} className="card-link study-primary">
            {active ? <Play aria-hidden /> : <BookOpenCheck aria-hidden />}
            <span>{continueTitle}<small>{continueSub}</small></span>
            <ArrowRight size={18} aria-hidden />
          </Link>
          {!active && (verified >= 10 || ALLOW_DEMO_MODE) && (
            <button type="button" onClick={quickStart} disabled={starting || loading}>
              <ListChecks aria-hidden />
              <span>{starting ? 'Starting…' : 'Try 10 questions'}
                <small>{verified >= 10 ? 'Mixed topics · Tutor mode' : 'Unscored demo · Draft questions'}</small>
              </span>
            </button>
          )}
        </div>
      </section>
      <div className="study-columns">
        <div className="study-tools">
          <section aria-labelledby="study-tools-label">
            <h2 id="study-tools-label">Study tools</h2>
            {[
              { to: '/academy/practice/setup', icon: ListChecks, title: 'Set up practice', sub: 'Choose topics and session length' },
              { to: '/academy/certification', icon: CalendarClock, title: 'Certification', sub: isCertificationStale() ? 'Check the official site' : nextWindowText() },
              { to: '/academy/ai-toolkit', icon: Bot, title: 'AI Toolkit', sub: 'Study prompts and examples' }
            ].map(({ to, icon: Icon, title, sub }) => (
              <Link key={to} to={to}><Icon size={20} aria-hidden /><span>{title}<small>{sub}</small></span><ArrowRight size={16} aria-hidden /></Link>
            ))}
          </section>
          {(error || answered > 0) && (
            <section className="card min-w-0 p-4" aria-labelledby="dash-progress">
              <div className="flex items-center justify-between gap-2">
                <h2 id="dash-progress" className="text-[16px] font-semibold">Your progress</h2>
                <Link to="/academy/progress" className="text-[14px] font-semibold">View progress</Link>
              </div>
              {error ? (
                <p className="mt-3 flex gap-2 text-[14px] text-terra"><AlertTriangle size={16} aria-hidden className="mt-0.5" /> {error}</p>
              ) : (
                <>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <Mini label="Answered" value={String(answered)} />
                    <Mini label="Correct" value={`${pct}%`} />
                    <Mini label="Modules" value={`${stats.filter((s) => s.answered).length}/10`} />
                  </div>
                  <h3 className="mt-4 text-[14px] font-semibold">Recent weak topics</h3>
                  {weak.length === 0 ? (
                    <p className="mt-1 text-[14px] text-slate">None yet — weak topics appear after 3+ answers in a module below 70%.</p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {weak.map((id) => {
                        const m = moduleById[id];
                        const st = stats.find((s) => s.moduleId === id)!;
                        return (
                          <li key={id}>
                            <Link to={`/academy/review/${m.slug}`} className="flex items-center justify-between gap-2 rounded-lg bg-terra-soft px-3 py-2 text-[14px] font-medium text-ink no-underline">
                              <span className="truncate">{m.number}. {m.title}</span>
                              <span className="tabular shrink-0 text-terra">{st.pct}%</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
              )}
            </section>
    
          )}
          <details className="study-notes">
            <summary><Sparkles size={17} aria-hidden /> Updated notes</summary>
          <ul className="mt-2 space-y-2.5 text-[14px]">
            <li><strong>FDA HT labeling (Nov 2025 / Feb 2026):</strong> CVD, breast cancer and dementia removed from the boxed warning. <Link to="/academy/review/systemic-hormone-therapy">Module 4</Link></li>
            <li><strong>Fezolinetant:</strong> hepatic boxed warning and monitoring schedule (Dec 2024). <Link to="/academy/review/nonhormone-therapy">Module 5</Link></li>
            <li><strong>Elinzanetant</strong> approved Oct 2025 (NK1/NK3). Not in the 2023 statement.</li>
            <li><strong>Exam format:</strong> 100 three-option items, 2 hours (2027 handbook).</li>
          </ul>
          <p className="meta mt-3">Content release {formatDate(CONTENT_RELEASE)} · {plural(questions.length, 'practice item')}. Independent resource — not affiliated with The Menopause Society.</p>
          </details>
        </div>
        {/* Module strip */}
        <section className="card min-w-0 p-4" aria-labelledby="dash-modules">
          <div className="flex items-center justify-between gap-2">
            <h2 id="dash-modules" className="text-[16px] font-semibold">Review modules</h2>
            <Link to="/academy/review" className="text-[14px] font-semibold">Browse by topic</Link>
          </div>
          <ul className="mt-2 divide-y divide-[var(--line)]">
            {modules.map((m) => {
              const st = stats.find((s) => s.moduleId === m.id);
              return (
                <li key={m.id}>
                  <Link to={`/academy/review/${m.slug}`} className="flex min-h-[48px] items-center gap-3 py-1.5 text-[15px] text-ink no-underline hover:bg-sage hover:no-underline">
                    <span className="tabular grid h-7 w-7 shrink-0 place-items-center rounded-md bg-sage text-[13px] font-bold">{m.number}</span>
                    <span className="min-w-0 flex-1 font-medium">{m.title}</span>
                    {st?.pct != null && <span className="tabular text-[13px] text-slate">{st.pct}%</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

      </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-sage px-2 py-2">
      <p className="tabular text-[18px] font-bold">{value}</p>
      <p className="text-[12px] text-slate">{label}</p>
    </div>
  );
}

export function nextWindowText(now = new Date()): string {
  const w = certification.testingWindows.find((x) => new Date(x.closes + 'T23:59:59') >= now);
  if (!w) return 'Check the official site';
  const deadlinePassed = new Date(w.applicationDeadline + 'T23:59:59') < now;
  return deadlinePassed ? `${w.label} (applications closed)` : `${w.label} · apply by ${formatDate(w.applicationDeadline, { month: 'short', day: 'numeric' })}`;
}
