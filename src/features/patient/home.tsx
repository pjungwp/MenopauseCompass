import { RotatingArt } from '@/components/ui/RotatingArt';
import { Link } from 'react-router-dom';
import { ArrowRight, Stethoscope, Siren } from 'lucide-react';
import { faqs, topics, topicById } from '@/content';
import { SearchBox, type Suggestion } from '@/components/search/SearchBox';
import { suggestPatient, POPULAR_TOPIC_IDS } from '@/lib/search';
import { TopicArt } from './TopicArt';
import { usePageTitle } from '@/lib/usePageTitle';

export const patientSuggest = (q: string): Suggestion[] =>
  suggestPatient(q, 7).map((d) => ({ id: d.id, label: d.title, href: d.href, kind: d.kind }));

export const commonTopicSuggestions: Suggestion[] = POPULAR_TOPIC_IDS.map((id) => {
  const t = topicById[id];
  return { id: t.id, label: t.title, href: `/learn/topic/${t.slug}`, kind: 'topic' };
});

export function HomePage() {
  usePageTitle('Menopause questions, answered clearly');
  const list = new URLSearchParams(window.location.search).get('layout') === 'list';
  const featured = topics.filter((t) => t.featured).slice(0, 6);
  const popular = faqs.filter((f) => f.popular).slice(0, 3);

  return (
    <div className={`page-pad container-patient compass-home ${list ? 'guide-list' : 'guide-grid'}`}>
      <div className="guide-start">
        <section className="guide-hero" aria-labelledby="home-h">
          <div className="guide-intro">
            <p className="eyebrow">Patient guide</p>
            <h1 id="home-h">Menopause, <em>in plain language.</em></h1>
            <p className="guide-caption">Find answers about symptoms, treatment options and what to ask at your next visit.</p>
          </div>
          <RotatingArt audience="patient" />
          <div className="guide-search">
            <SearchBox label="Ask a menopause question" placeholder="Search a topic or question"
              suggest={patientSuggest} submitPath={(q) => `/learn/search?q=${encodeURIComponent(q)}`}
              emptySuggestions={commonTopicSuggestions} />
            <Link to="/learn/visit-prep" className="visit-link"><TopicArt />Prepare for your visit <ArrowRight size={17} aria-hidden /></Link>
          </div>
        </section>
        <section className="guide-topics" aria-labelledby="topics-h">
          <div className="flex items-center justify-between gap-2">
            <h2 id="topics-h">Explore topics</h2>
            <Link to="/learn" className="all-topics">All topics <ArrowRight size={16} aria-hidden /></Link>
          </div>
          <ul className="topic-choices">
            {featured.map(t => <li key={t.id}>
              <Link to={`/learn/topic/${t.slug}`} className="card-link topic-choice">
                <TopicArt topic={t} />
                <span><strong>{t.title}</strong><span className="topic-blurb">{t.blurb}</span></span>
                <ArrowRight size={17} aria-hidden />
              </Link>
            </li>)}
          </ul>
        </section>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {/* Popular questions */}
        <section aria-labelledby="pop-h" className="min-w-0">
          <h2 id="pop-h" className="text-[20px] font-semibold sm:text-[22px]">Popular questions</h2>
          <ul className="mt-3 space-y-2.5">
            {popular.map((f) => (
              <li key={f.id}>
                <Link to={`/learn/faq/${f.slug}`} className="card-link block p-4">
                  <span className="flex items-start justify-between gap-3">
                    <span className="text-[16px] font-semibold">{f.question}</span>
                    <ArrowRight size={18} className="mt-0.5 shrink-0 text-teal" aria-hidden />
                  </span>
                  <span className="mt-1 line-clamp-2 block text-[14px] text-slate">{f.conciseAnswer}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/learn/search" className="mt-3 inline-block text-[15px] font-semibold">Browse all questions</Link>
        </section>

        <aside className="space-y-3 min-w-0">
          <Link to="/academy" className="card-link flex items-start gap-3 p-4" style={{ background: 'var(--lavender)' }}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface text-teal">
              <Stethoscope size={20} aria-hidden />
            </span>
            <span>
              <span className="block text-[16px] font-semibold">For clinicians: MSCP Academy</span>
              <span className="block text-[14px] text-slate">High-yield review, practice questions and AI study prompts.</span>
            </span>
          </Link>
          <div className="flex gap-3 rounded-xl border p-4 text-[14px]" style={{ borderColor: 'var(--terra-ui)', background: 'var(--terra-soft)' }}>
            <Siren size={18} className="mt-0.5 shrink-0 text-terra" aria-hidden />
            <p>
              <strong className="text-terra">Get care promptly</strong> for any bleeding after menopause, chest pain, sudden shortness of breath, leg swelling, or stroke symptoms. In an emergency call 911.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

