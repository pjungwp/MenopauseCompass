import { useEffect, useState } from 'react';

const sets = {
  patient: ['coast', 'swimming', 'cycling', 'dancing', 'pottery', 'kayak'],
  academy: ['study', 'flashcards', 'listening', 'exam', 'teaching', 'consult']
};

export function RotatingArt({ audience }: { audience: keyof typeof sets }) {
  const pictures = sets[audience];
  const [scene, setScene] = useState(pictures[0]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let current = pictures[0];
    let remaining = pictures.slice(1);
    let timer: number | undefined;
    function advance() {
      if (!remaining.length) remaining = pictures.slice();
      const choices = remaining.filter(name => name !== current);
      current = choices[Math.floor(Math.random() * choices.length)];
      remaining = remaining.filter(name => name !== current);
      setScene(current);
      schedule();
    }
    function schedule() {
      window.clearTimeout(timer);
      if (!motion.matches && !document.hidden) {
        timer = window.setTimeout(advance, 20000 + Math.floor(Math.random() * 10001));
      }
    }
    schedule();
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
      motion.removeEventListener('change', schedule);
    };
  }, [pictures]);

  return <img alt="" src={`/art/${scene}.webp`} className={audience === 'patient' ? 'guide-picture' : 'study-picture'}
    width={audience === 'patient' ? 990 : 560} height={audience === 'patient' ? 660 : 560} />;
}
