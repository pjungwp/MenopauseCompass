import { TopicIcon } from '@/components/ui/Icon';
import type { Topic } from '@/content';

const slots = ['hot-flashes', 'hormone-therapy', 'nonhormonal', 'perimenopause',
  'vaginal-urinary', 'sleep-mood', 'bones', 'heart-metabolic', 'sexual-health',
  'bleeding', 'early-menopause', 'visit'];

export function TopicArt({ topic }: { topic?: Topic }) {
  const slot = slots.indexOf(topic?.id ?? 'visit');
  if (slot < 0 && topic) return <TopicIcon name={topic.icon} />;
  return <span className="topic-art" aria-hidden="true" style={{
    backgroundImage: 'url(/art/' + (slot < 6 ? 'topics' : 'wellbeing') + '.webp)',
    backgroundPosition: (slot % 3) * 50 + '% ' + (slot % 6 < 3 ? 0 : 100) + '%'
  }} />;
}
