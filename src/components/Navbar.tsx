import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  onOpenJoinModal: (preselectedTrack?: string) => void;
}

const NAV_ITEMS = [
  { id: 'impact-journey', label: 'Impact Journey', index: '01' },
  { id: 'opportunities', label: 'Discover', index: '02' },
  { id: 'initiatives', label: 'Initiatives', index: '03' },
  { id: 'events', label: 'Events', index: '04' },
  { id: 'studio', label: 'Studio', index: '05' },
  { id: 'community', label: 'Community', index: '06' },
];

export function Navbar({ activeSection, onOpenJoinModal }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [overDarkHero, setOverDarkHero] = useState(true);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      const heroEl = document.getElementById('top');
      if (!heroEl) {
        setOverDarkHero(window.scrollY < 480);
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      setOverDarkHero(rect.bottom > 84);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isDarkSurface = overDarkHero && !mobileOpen;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          isDarkSurface
            ? 'border-b border-[#F6F4EF]/12 bg-[#0B1220]/90 text-[#F6F4EF] backdrop-blur-md'
            : 'border-b border-[#0B1220]/12 bg-[#F6F4EF]/95 text-[#0B1220] backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1380px] items-center justify-between gap-4 px-6 sm:px-10 lg:gap-8 lg:px-14">
          {/* Zone 1: Distinctive geometric monogram + expressive INTERACTUP single-line wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setMobileOpen(false);
            }}
            className="group inline-flex shrink-0 whitespace-nowrap items-center gap-2.5"
            aria-label="INTERACTUP Home"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0 transition-transform duration-200 group-hover:rotate-90"
            >
              <rect
                x="1.5"
                y="1.5"
                width="21"
                height="21"
                stroke={isDarkSurface ? '#C7F36B' : '#0B1220'}
                strokeWidth="1.75"
              />
              <rect x="5" y="13" width="6" height="6" fill="#375CFF" />
              <path
                d="M11 13L18 6M18 6H12.5M18 6V11.5"
                stroke={isDarkSurface ? '#F6F4EF' : '#0B1220'}
                strokeWidth="1.75"
                strokeLinecap="square"
              />
            </svg>
            <span className="font-display text-lg font-extrabold tracking-[-0.045em] sm:text-xl">
              INTERACT
              <span className={isDarkSurface ? 'text-[#C7F36B]' : 'text-[#375CFF]'}>UP</span>
            </span>
          </a>

          {/* Zone 2: 6 clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 xl:gap-7 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium tracking-[-0.01em] transition-colors duration-150 ${
                    isDarkSurface
                      ? isActive
                        ? 'text-[#C7F36B]'
                        : 'text-[#F6F4EF]/75 hover:text-[#F6F4EF]'
                      : isActive
                        ? 'text-[#0B1220] font-semibold'
                        : 'text-[#0B1220]/65 hover:text-[#0B1220]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className={`absolute inset-x-0 -bottom-[21px] h-[2px] ${
                        isDarkSurface ? 'bg-[#C7F36B]' : 'bg-[#375CFF]'
                      }`}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single distinctive primary CTA (+ mobile toggle on smaller screens) */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenJoinModal()}
              data-cursor="JOIN"
              className={`group hidden shrink-0 whitespace-nowrap items-center gap-2 px-5 py-2.5 text-xs font-bold tracking-wide uppercase transition-all duration-150 sm:inline-flex cursor-pointer ${
                isDarkSurface
                  ? 'bg-[#C7F36B] text-[#0B1220] hover:bg-[#375CFF] hover:text-[#F6F4EF]'
                  : 'bg-[#0B1220] text-[#F6F4EF] hover:bg-[#375CFF]'
              }`}
            >
              <span>Join Community</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`inline-flex h-11 w-11 items-center justify-center border transition-colors lg:hidden cursor-pointer ${
                isDarkSurface
                  ? 'border-[#F6F4EF]/20 bg-transparent text-[#F6F4EF] hover:border-[#C7F36B]'
                  : 'border-[#0B1220]/20 bg-[#F6F4EF] text-[#0B1220] hover:border-[#0B1220]'
              }`}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Reading progress hairline */}
        <motion.div
          style={{ scaleX }}
          className={`h-[2px] w-full origin-left ${
            isDarkSurface ? 'bg-[#C7F36B]' : 'bg-[#375CFF]'
          }`}
          aria-hidden="true"
        />
      </header>

      {/* Architectural Full-Screen Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-30 flex flex-col justify-between bg-[#0B1220] px-6 pb-8 pt-24 text-[#F6F4EF] lg:hidden"
          >
            <div className="swiss-grid-dark pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
            <div className="relative z-10">
              <p className="font-mono-tabular text-xs tracking-widest text-[#C7F36B] uppercase">
                INTERACTUP · Navigation
              </p>
              <nav aria-label="Mobile navigation" className="mt-6 divide-y divide-[#F6F4EF]/12 border-y border-[#F6F4EF]/12">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className="group flex items-baseline justify-between py-4 text-[#F6F4EF] transition-colors hover:text-[#C7F36B]"
                  >
                    <span className="font-display text-3xl font-bold tracking-tight">
                      {item.label}
                    </span>
                    <span className="font-editorial italic text-lg text-[#C7F36B]/70 group-hover:text-[#C7F36B]">
                      {item.index}
                    </span>
                  </a>
                ))}
              </nav>
            </div>

            <div className="relative z-10 space-y-4">
              <p className="font-editorial italic text-lg text-[#F6F4EF]/75">
                Discover. Connect. Create Impact.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenJoinModal();
                }}
                className="flex w-full items-center justify-between bg-[#C7F36B] px-6 py-4 text-sm font-bold tracking-wide text-[#0B1220] uppercase transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
              >
                <span>Join Community</span>
                <ArrowUpRight className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
