import { HeroArt } from '@/components/ui/HeroArt';
import { Link } from 'react-router-dom';
import { ArrowRight, Stethoscope, Siren } from 'lucide-react';
import { faqs, topicById } from '@/content';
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

/** Every topic, grouped by the reason someone is looking for it. */
const TOPIC_GROUPS = [
  { title: 'What you’re feeling', ids: ['hot-flashes', 'sleep-mood', 'vaginal-urinary', 'sexual-health'] },
  { title: 'What’s changing', ids: ['perimenopause', 'bleeding', 'early-menopause'] },
  { title: 'Treatment and prevention', ids: ['hormone-therapy', 'nonhormonal', 'bones', 'heart-metabolic'] }
];

export function HomePage() {
  usePageTitle('Menopause questions, answered clearly');
  const popular = faqs.filter((f) => f.popular).slice(0, 4);

  return (
    <div className="compass-landing">
      <section className="hero hero-patient" aria-labelledby="home-h">
        <HeroArt audience="patient" />
        <div className="hero-text">
          <h1 id="home-h">Menopause, in plain language.</h1>
          <p className="hero-lede">Find answers about symptoms, treatment options and what to ask at your next visit.</p>
          <div className="hero-search">
            <SearchBox label="Ask a menopause question" placeholder="Search a topic or question"
              suggest={patientSuggest} submitPath={(q) => `/learn/search?q=${encodeURIComponent(q)}`}
              emptySuggestions={commonTopicSuggestions} />
          </div>
          <Link to="/learn/visit-prep" className="hero-link">Prepare for your visit <ArrowRight size={18} aria-hidden /></Link>
        </div>
      </section>

      <div className="page-pad container-patient">
        <div className="topic-groups">
          {TOPIC_GROUPS.map((g) => (
            <section key={g.title} aria-label={g.title}>
              <h2>{g.title}</h2>
              <ul>
                {g.ids.map((id) => {
                  const t = topicById[id];
                  return (
                    <li key={id}>
                      <Link to={`/learn/topic/${t.slug}`} className="topic-row">
                        <TopicArt topic={t} />
                        <span className="min-w-0">
                          <strong>{t.title}</strong>
                          <span className="topic-blurb">{t.blurb}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <div className="care-now">
          <Siren size={20} className="mt-0.5 shrink-0 text-terra" aria-hidden />
          <p>
            <strong className="text-terra">Get care promptly</strong> for any bleeding after menopause, chest pain, sudden shortness of breath, leg swelling, or stroke symptoms. In an emergency call 911.
          </p>
        </div>

        <div className="landing-split">
          <section aria-labelledby="pop-h" className="min-w-0">
            <h2 id="pop-h">Popular questions</h2>
            <ul className="question-list">
              {popular.map((f) => (
                <li key={f.id}>
                  <Link to={`/learn/faq/${f.slug}`}>
                    <strong>{f.question}</strong>
                    <span className="line-clamp-2">{f.conciseAnswer}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/learn/search" className="text-link">Browse all questions</Link>
          </section>

          <Link to="/learn/visit-prep" className="visit-card">
            <img src="/art/listening.webp" alt="" width={560} height={560} loading="lazy" />
            <span className="visit-card-text">
              <strong>Prepare for your visit</strong>
              <span>Pick what you want to talk about and print a one-page list of questions.</span>
            </span>
          </Link>
        </div>

        <Link to="/academy" className="clinician-link">
          <Stethoscope size={20} className="shrink-0 text-teal" aria-hidden />
          <span><strong>For clinicians: MSCP Academy.</strong> High-yield review, practice questions and AI study prompts.</span>
        </Link>
      </div>
    </div>
  );
}
