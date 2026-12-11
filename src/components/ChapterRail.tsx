import { motion } from 'motion/react';

interface ChapterRailProps {
  activeSectionId: string;
}

const CHAPTERS = [
  { id: 'top', num: '00', label: 'Hero' },
  { id: 'story', num: '01', label: 'Story' },
  { id: 'impact-journey', num: '02', label: 'Impact Journey' },
  { id: 'opportunities', num: '03', label: 'Discover' },
  { id: 'initiatives', num: '04', label: 'Initiatives' },
  { id: 'events', num: '05', label: 'Events' },
  { id: 'studio', num: '06', label: 'Studio' },
  { id: 'skill-journey', num: '07', label: 'Skill Journey' },
  { id: 'portfolio-builder', num: '08', label: 'Portfolio' },
  { id: 'impact', num: '09', label: 'Impact' },
  { id: 'community', num: '10', label: 'Community' },
  { id: 'find-your-circle', num: '11', label: 'Circle Matcher' },
];

const DARK_SECTION_IDS = new Set([
  'top',
  'impact-journey',
  'initiatives',
  'studio',
  'impact',
  'find-your-circle',
]);

export function ChapterRail({ activeSectionId }: ChapterRailProps) {
  const isDark = DARK_SECTION_IDS.has(activeSectionId);

  const scrollTo = (id: string) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="Chapter quick navigation"
      className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-end gap-1.5 2xl:flex"
    >
      {CHAPTERS.map((chapter) => {
        const isActive = activeSectionId === chapter.id;
        return (
          <button
            key={chapter.id}
            type="button"
            onClick={() => scrollTo(chapter.id)}
            aria-label={`Jump to ${chapter.label}`}
            aria-current={isActive ? 'location' : undefined}
            className="group flex items-center gap-2 py-0.5 text-right cursor-pointer"
          >
            <span
              className={`font-mono-tabular text-[10px] tracking-wider uppercase transition-all duration-150 ${
                isActive
                  ? isDark
                    ? 'translate-x-0 opacity-100 text-[#C7F36B] font-semibold'
                    : 'translate-x-0 opacity-100 text-[#375CFF] font-semibold'
                  : isDark
                    ? 'translate-x-1 opacity-0 text-[#F6F4EF]/80 group-hover:translate-x-0 group-hover:opacity-100'
                    : 'translate-x-1 opacity-0 text-[#0B1220]/75 group-hover:translate-x-0 group-hover:opacity-100'
              }`}
            >
              {chapter.label}
            </span>
            <span className="relative flex h-5 w-5 items-center justify-center">
              {isActive && (
                <motion.span
                  layoutId="chapter-rail-indicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className={`absolute inset-0 border ${
                    isDark
                      ? 'border-[#C7F36B] bg-[#C7F36B]/15'
                      : 'border-[#375CFF] bg-[#375CFF]/15'
                  }`}
                />
              )}
              <span
                className={`font-mono-tabular text-[10px] transition-colors ${
                  isActive
                    ? isDark
                      ? 'font-bold text-[#C7F36B]'
                      : 'font-bold text-[#375CFF]'
                    : isDark
                      ? 'text-[#F6F4EF]/45 group-hover:text-[#F6F4EF]'
                      : 'text-[#0B1220]/45 group-hover:text-[#0B1220]'
                }`}
              >
                {chapter.num}
              </span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}
