import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronRight, Pause, Play } from 'lucide-react';

const sets = {
  patient: ['coast', 'garden', 'hiking', 'duet', 'tennis', 'kite'],
  academy: ['study', 'flashcards', 'listening', 'exam', 'teaching', 'consult']
};
const REDUCED = '(prefers-reduced-motion: reduce)';

/**
 * Hero painting. Opens on a random scene, then fades to the next one every 20 to 30 seconds.
 * Stays still for people who prefer reduced motion, and can be paused or advanced by hand.
 */
export function HeroArt({ audience }: { audience: keyof typeof sets }) {
  const pictures = sets[audience];
  const [scene, setScene] = useState(() => pictures[Math.floor(Math.random() * pictures.length)]);
  const [previous, setPrevious] = useState<string | null>(null);
  const [paused, setPaused] = useState(() => window.matchMedia?.(REDUCED).matches ?? false);
  const loading = useRef(false);

  const next = useCallback(() => {
    if (loading.current) return;
    const name = pictures[(pictures.indexOf(scene) + 1) % pictures.length];
    const img = new Image();
    loading.current = true;
    // swap only once the next painting is ready, so the hero never flashes empty
    img.onload = () => {
      loading.current = false;
      setPrevious(scene);
      setScene(name);
    };
    img.onerror = () => {
      loading.current = false;
    };
    img.src = `/art/${name}.webp`;
  }, [pictures, scene]);

  useEffect(() => {
    if (paused) return;
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(next, 20000 + Math.floor(Math.random() * 10001));
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [paused, next]);

  return (
    <div className="hero-art">
      <div className="hero-frame">
        {previous && <img alt="" src={`/art/${previous}.webp`} data-scene={previous} />}
        <img key={scene} alt="" src={`/art/${scene}.webp`} data-scene={scene} className={previous ? 'hero-fade' : undefined} />
      </div>
      <div className="hero-controls">
        <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play picture slideshow' : 'Pause picture slideshow'}>
          {paused ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}
        </button>
        <button type="button" onClick={next} aria-label="Next picture">
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>
    </div>
  );
}
