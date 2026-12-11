import { ArrowUpRight } from 'lucide-react';
import { VERIFIED_CONTACT } from '../data/interactupData';

interface FooterProps {
  onOpenJoinModal: () => void;
}

const FOOTER_EXPLORE = [
  { label: 'Brand Story', href: '#story' },
  { label: 'Discover Opportunities', href: '#opportunities' },
  { label: 'Initiatives', href: '#initiatives' },
  { label: 'Events & Calendar', href: '#events' },
  { label: 'Impact Dashboard', href: '#impact' },
];

const FOOTER_INTERACTIVE = [
  { label: 'Your Impact Journey', href: '#impact-journey' },
  { label: 'Studio Showcase', href: '#studio' },
  { label: 'Skill Journey (Demo)', href: '#skill-journey' },
  { label: 'Portfolio Builder', href: '#portfolio-builder' },
  { label: 'Community & Profiles', href: '#community' },
  { label: 'Find Your Circle', href: '#find-your-circle' },
];

export function Footer({ onOpenJoinModal }: FooterProps) {
  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const id = href.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="w-full max-w-full overflow-x-clip border-t border-[#F6F4EF]/12 bg-[#0B1220] text-[#F6F4EF]">
      <div className="mx-auto w-full max-w-[1380px] px-6 py-16 sm:px-10 lg:px-14 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="min-w-0 lg:col-span-5">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group inline-flex items-center gap-2.5"
            >
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="shrink-0 transition-transform duration-200 group-hover:rotate-90"
              >
                <rect x="1.5" y="1.5" width="21" height="21" stroke="#C7F36B" strokeWidth="1.75" />
                <rect x="5" y="13" width="6" height="6" fill="#375CFF" />
                <path
                  d="M11 13L18 6M18 6H12.5M18 6V11.5"
                  stroke="#F6F4EF"
                  strokeWidth="1.75"
                  strokeLinecap="square"
                />
              </svg>
              <span className="font-display text-2xl font-extrabold tracking-[-0.045em] text-[#F6F4EF]">
                INTERACT<span className="text-[#C7F36B]">UP</span>
              </span>
            </a>
            <p className="font-mono-tabular mt-2 text-xs tracking-wider text-[#C7F36B]">
              DISCOVER. CONNECT. CREATE IMPACT.
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#F6F4EF]/70">
              A student-driven national leadership community and NGO bridging academic education and applied presence through Connect Circles, public speaking sanctuaries, and strategy sprints.
            </p>
            <button
              type="button"
              onClick={onOpenJoinModal}
              className="mt-6 inline-flex items-center gap-2 border border-[#F6F4EF]/25 px-5 py-2.5 text-xs font-semibold text-[#F6F4EF] transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
            >
              <span>Join Community</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#F6F4EF]/45">
                Explore
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#F6F4EF]/75">
                {FOOTER_EXPLORE.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => handleAnchor(e, item.href)}
                      className="transition-colors hover:text-[#C7F36B]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#F6F4EF]/45">
                Interactive
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#F6F4EF]/75">
                {FOOTER_INTERACTIVE.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => handleAnchor(e, item.href)}
                      className="transition-colors hover:text-[#C7F36B]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#F6F4EF]/45">
                Verified Channels
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#F6F4EF]/75">
                <li>
                  <button
                    type="button"
                    onClick={onOpenJoinModal}
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#C7F36B] cursor-pointer"
                  >
                    <span>Member Registration</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </li>
                <li>
                  <a
                    href={VERIFIED_CONTACT.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#C7F36B]"
                  >
                    <span className="font-mono-tabular text-xs">
                      WhatsApp: {VERIFIED_CONTACT.whatsappDisplay}
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={VERIFIED_CONTACT.unstopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#C7F36B]"
                  >
                    <span>Unstop Competitions</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
                <li>
                  <a
                    href={VERIFIED_CONTACT.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#C7F36B]"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
                <li>
                  <a
                    href={VERIFIED_CONTACT.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#C7F36B]"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Quiet Legal & Transparency Strip */}
        <div className="mt-14 flex flex-col gap-3 border-t border-[#F6F4EF]/12 pt-6 text-xs text-[#F6F4EF]/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} INTERACTUP — Beyond Connections.</p>
          <p>
            Sample schedules and demonstration learner profiles are explicitly labeled throughout.
          </p>
        </div>
      </div>
    </footer>
  );
}
