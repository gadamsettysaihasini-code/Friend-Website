import { useEffect, useState } from 'react';
import { Check, Copy, Eye, PenLine, RefreshCw } from 'lucide-react';

interface PortfolioBuilderSectionProps {
  incomingMilestone: { title: string; track: string } | null;
}

type AchievementType =
  | 'Speaking Milestone'
  | 'Case Competition'
  | 'Connect Circle Reflection'
  | 'Campus Leadership';

type PostTone = 'Reflective & Authentic' | 'Crisp Executive' | 'Story-Led';

const ACHIEVEMENT_TYPES: AchievementType[] = [
  'Speaking Milestone',
  'Case Competition',
  'Connect Circle Reflection',
  'Campus Leadership',
];

const POST_TONES: PostTone[] = [
  'Reflective & Authentic',
  'Crisp Executive',
  'Story-Led',
];

const SCENARIO_PRESETS: Array<{
  label: string;
  type: AchievementType;
  headline: string;
  moment: string;
  takeaway: string;
  shoutout: string;
}> = [
  {
    label: 'First Debate Floor',
    type: 'Speaking Milestone',
    headline: 'Weekend Fluency Arena — First Impromptu Floor',
    moment: 'delivering an unscripted 90-second perspective and receiving structured pacing feedback',
    takeaway: 'slowing down for two seconds before answering makes every argument twice as clear',
    shoutout: 'my InteractUp speaking cohort',
  },
  {
    label: 'STRAT-X Case Sprint',
    type: 'Case Competition',
    headline: 'STRAT-X National Strategy Case Sprint',
    moment: 'synthesizing a 6-slide executive recommendation with a cross-campus team in 48 hours',
    takeaway: 'cutting half your slides forces you to defend the single assumption that actually matters',
    shoutout: 'my STRAT-X teammates and reviewers',
  },
  {
    label: 'Connect Circle Night',
    type: 'Connect Circle Reflection',
    headline: 'InteractUp Connect Circle — Beyond Small Talk',
    moment: 'joining 11 peers from different universities for an honest conversation without titles or pitches',
    takeaway: 'the strongest networks begin when you drop the rehearsed intro and actually listen',
    shoutout: 'our Thursday Connect Circle hosts',
  },
];

function craftLinkedInPost(params: {
  type: AchievementType;
  headline: string;
  moment: string;
  takeaway: string;
  shoutout: string;
  tone: PostTone;
  includeHashtags: boolean;
}): string {
  const { type, headline, moment, takeaway, shoutout, tone, includeHashtags } = params;
  const cleanHeadline = headline.trim() || 'Weekend Fluency Arena with InteractUp';
  const cleanMoment =
    moment.trim() ||
    'stepping onto the floor for a 90-second impromptu prompt without scripted notes';
  const cleanTakeaway =
    takeaway.trim() ||
    'clarity comes from pausing to structure one strong thought instead of rushing to sound polished';
  const shoutoutLine = shoutout.trim()
    ? `\n\nGrateful to ${shoutout.trim()} and the InteractUp peer room for honest, constructive feedback.`
    : '\n\nGrateful to the InteractUp peer room for holding an honest, high-trust space to practice.';

  const hashtagMap: Record<AchievementType, string> = {
    'Speaking Milestone': '\n\n#InteractUp #PublicSpeaking #BeyondConnections #StudentLeadership #Communication',
    'Case Competition': '\n\n#InteractUp #STRATX #Strategy #CaseCompetition #YouthLeadership',
    'Connect Circle Reflection': '\n\n#InteractUp #ConnectCircles #BeyondConnections #PeerLearning #PersonalGrowth',
    'Campus Leadership': '\n\n#InteractUp #CampusLeadership #CommunityBuilding #YouthImpact #BeyondConnections',
  };

  let body = '';

  if (tone === 'Reflective & Authentic') {
    body = `A small move that mattered this week: ${cleanHeadline}.\n\nFor a long time, I used to over-prepare before putting an idea in front of a room. During this session, ${cleanMoment} pushed me to show up differently.\n\nWhat stayed with me afterwards:\n→ ${cleanTakeaway}\n→ Real progress happens faster in small, honest peer rooms than in passive webinars.\n→ Confidence is a byproduct of reps, not perfection.${shoutoutLine}\n\nWhat is one room or conversation that sharpened your perspective recently?`;
  } else if (tone === 'Crisp Executive') {
    body = `${cleanHeadline} — Key reflections from this week’s InteractUp track.\n\nContext:\nParticipated in a structured ${type.toLowerCase()} focused on ${cleanMoment}.\n\nCore Takeaway:\n• ${cleanTakeaway}\n• Structured peer critique accelerates clarity far more effectively than solo preparation.\n• Translating campus curiosity into applied communication and leadership is an ongoing practice.${shoutoutLine}`;
  } else {
    body = `Two minutes before my turn at ${cleanHeadline}, I almost stayed muted.\n\nInstead, I leaned into ${cleanMoment}.\n\nIt was not flawless—and that turned out to be the exact point. When you are surrounded by peers who listen with intention rather than judgment, you realize that ${cleanTakeaway}.\n\nMoments like these are why InteractUp’s "Beyond Connections" ethos resonates with me: it is not about collecting contacts, it is about building real nerve and craft together.${shoutoutLine}`;
  }

  return includeHashtags ? `${body}${hashtagMap[type]}` : body;
}

export function PortfolioBuilderSection({ incomingMilestone }: PortfolioBuilderSectionProps) {
  const [achievementType, setAchievementType] = useState<AchievementType>('Speaking Milestone');
  const [headline, setHeadline] = useState('Weekend Fluency Arena — First Impromptu Floor');
  const [moment, setMoment] = useState(
    'delivering an unscripted 90-second perspective and receiving structured pacing feedback'
  );
  const [takeaway, setTakeaway] = useState(
    'slowing down for two seconds before answering makes every argument twice as clear'
  );
  const [shoutout, setShoutout] = useState('my InteractUp speaking cohort');
  const [tone, setTone] = useState<PostTone>('Reflective & Authentic');
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [copied, setCopied] = useState(false);

  const [draft, setDraft] = useState<string>(() =>
    craftLinkedInPost({
      type: 'Speaking Milestone',
      headline: 'Weekend Fluency Arena — First Impromptu Floor',
      moment: 'delivering an unscripted 90-second perspective and receiving structured pacing feedback',
      takeaway: 'slowing down for two seconds before answering makes every argument twice as clear',
      shoutout: 'my InteractUp speaking cohort',
      tone: 'Reflective & Authentic',
      includeHashtags: true,
    })
  );

  const applyPreset = (preset: (typeof SCENARIO_PRESETS)[number]) => {
    setAchievementType(preset.type);
    setHeadline(preset.headline);
    setMoment(preset.moment);
    setTakeaway(preset.takeaway);
    setShoutout(preset.shoutout);
    setDraft(
      craftLinkedInPost({
        type: preset.type,
        headline: preset.headline,
        moment: preset.moment,
        takeaway: preset.takeaway,
        shoutout: preset.shoutout,
        tone,
        includeHashtags,
      })
    );
    setCopied(false);
  };

  // Sync when user sends a milestone from Skill Journey
  useEffect(() => {
    if (!incomingMilestone) return;
    const mappedType: AchievementType = incomingMilestone.track.includes('Strategy')
      ? 'Case Competition'
      : incomingMilestone.track.includes('Circle')
        ? 'Connect Circle Reflection'
        : 'Speaking Milestone';
    setAchievementType(mappedType);
    setHeadline(`${incomingMilestone.title} (${incomingMilestone.track})`);
    const nextDraft = craftLinkedInPost({
      type: mappedType,
      headline: `${incomingMilestone.title} — ${incomingMilestone.track}`,
      moment: `completing "${incomingMilestone.title}" alongside peers in InteractUp`,
      takeaway,
      shoutout,
      tone,
      includeHashtags,
    });
    setDraft(nextDraft);
    setViewMode('edit');
  }, [incomingMilestone]);

  const handleGenerate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setDraft(
      craftLinkedInPost({
        type: achievementType,
        headline,
        moment,
        takeaway,
        shoutout,
        tone,
        includeHashtags,
      })
    );
    setCopied(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Graceful fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = draft;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const charCount = draft.length;
  const wordCount = draft.trim() ? draft.trim().split(/\s+/).length : 0;
  const isOptimalLength = charCount >= 220 && charCount <= 1400;

  return (
    <section
      id="portfolio-builder"
      className="w-full max-w-full overflow-x-clip border-b border-[#0B1220]/12 bg-[#EAE6DC]/50 py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* Header */}
        <div className="grid grid-cols-1 gap-6 border-b border-[#0B1220]/14 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="font-editorial italic text-2xl font-semibold text-[#375CFF]">08</span>
              <span className="h-px w-8 bg-[#0B1220]/25" aria-hidden="true" />
              <p className="font-mono-tabular text-xs font-semibold tracking-widest text-[#0B1220]/65 uppercase">
                Portfolio Builder
              </p>
            </div>
            <h2 className="font-display mt-4 text-balance text-3xl font-extrabold leading-[1.02] tracking-[-0.035em] text-[#0B1220] sm:text-5xl lg:text-[3.5rem]">
              Turn real milestones into sharp{' '}
              <span className="font-editorial italic font-semibold text-[#375CFF]">
                LinkedIn stories.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="text-sm leading-relaxed text-[#0B1220]/70 lg:ml-auto lg:max-w-sm">
              Skip the generic humblebrag template. Plug in a speaking breakthrough, case sprint, or peer circle reflection—refine the draft live and copy in one click.
            </p>
          </div>
        </div>

        {/* 1-Click Sample Scenarios Bar */}
        <div className="mt-7 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono-tabular mr-1 text-[11px] font-semibold uppercase tracking-wider text-[#0B1220]/55">
            Sample Presets:
          </span>
          {SCENARIO_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="shrink-0 whitespace-nowrap border border-[#0B1220]/20 bg-[#F6F4EF] px-3 py-1.5 font-medium text-[#0B1220] transition-colors hover:border-[#375CFF] hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Two-column Builder Workspace */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left 5 columns: Structured Inputs */}
          <form
            onSubmit={handleGenerate}
            className="flex min-w-0 flex-col justify-between border border-[#0B1220]/15 bg-[#F6F4EF] p-6 sm:p-8 lg:col-span-5"
          >
            <div className="space-y-5">
              <div>
                <span className="font-mono-tabular block text-[11px] font-semibold uppercase tracking-wider text-[#0B1220]/60">
                  Achievement Type
                </span>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {ACHIEVEMENT_TYPES.map((type) => {
                    const active = achievementType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setAchievementType(type)}
                        className={`px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0B1220] text-[#F6F4EF]'
                            : 'border border-[#0B1220]/15 bg-white text-[#0B1220]/75 hover:border-[#0B1220]'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="pb-headline"
                  className="font-mono-tabular block text-[11px] font-semibold uppercase tracking-wider text-[#0B1220]/60"
                >
                  Session, Competition, or Role
                </label>
                <input
                  id="pb-headline"
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g., STRAT-X Strategy Case Sprint"
                  className="mt-1.5 w-full border border-[#0B1220]/20 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="pb-moment"
                  className="font-mono-tabular block text-[11px] font-semibold uppercase tracking-wider text-[#0B1220]/60"
                >
                  Specific Moment or Challenge
                </label>
                <input
                  id="pb-moment"
                  type="text"
                  value={moment}
                  onChange={(e) => setMoment(e.target.value)}
                  placeholder="What did you actually do or overcome?"
                  className="mt-1.5 w-full border border-[#0B1220]/20 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="pb-takeaway"
                  className="font-mono-tabular block text-[11px] font-semibold uppercase tracking-wider text-[#0B1220]/60"
                >
                  Your Honest Takeaway
                </label>
                <textarea
                  id="pb-takeaway"
                  rows={2}
                  value={takeaway}
                  onChange={(e) => setTakeaway(e.target.value)}
                  placeholder="One concrete insight others can learn from..."
                  className="mt-1.5 w-full border border-[#0B1220]/20 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="pb-shoutout"
                  className="font-mono-tabular block text-[11px] font-semibold uppercase tracking-wider text-[#0B1220]/60"
                >
                  Peers or Mentors to Credit (Optional)
                </label>
                <input
                  id="pb-shoutout"
                  type="text"
                  value={shoutout}
                  onChange={(e) => setShoutout(e.target.value)}
                  placeholder="e.g., my Connect Circle peers"
                  className="mt-1.5 w-full border border-[#0B1220]/20 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] focus:border-[#375CFF]"
                />
              </div>

              <div>
                <span className="font-mono-tabular block text-[11px] font-semibold uppercase tracking-wider text-[#0B1220]/60">
                  Editorial Tone
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {POST_TONES.map((t) => {
                    const active = tone === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTone(t)}
                        className={`shrink-0 whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#375CFF] text-[#F6F4EF]'
                            : 'border border-[#0B1220]/15 bg-white text-[#0B1220]/75 hover:border-[#0B1220]'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs font-medium text-[#0B1220]/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeHashtags}
                  onChange={(e) => setIncludeHashtags(e.target.checked)}
                  className="h-4 w-4 accent-[#375CFF]"
                />
                <span>Include relevant InteractUp & track hashtags</span>
              </label>
            </div>

            <button
              type="submit"
              className="mt-7 inline-flex w-full items-center justify-center gap-2 bg-[#0B1220] px-5 py-3.5 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#375CFF] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Generate LinkedIn Draft</span>
            </button>
          </form>

          {/* Right 7 columns: Editable Composer + Preview + Copy to Clipboard */}
          <div className="flex min-w-0 flex-col justify-between border border-[#0B1220]/15 bg-white lg:col-span-7">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0B1220]/12 px-6 py-4">
              <div className="flex items-center gap-1 border border-[#0B1220]/15 bg-[#F6F4EF] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('edit')}
                  className={`inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    viewMode === 'edit'
                      ? 'bg-[#0B1220] text-[#F6F4EF]'
                      : 'text-[#0B1220]/70 hover:text-[#0B1220]'
                  }`}
                >
                  <PenLine className="h-3.5 w-3.5" />
                  <span>Edit Draft</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('preview')}
                  className={`inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    viewMode === 'preview'
                      ? 'bg-[#0B1220] text-[#F6F4EF]'
                      : 'text-[#0B1220]/70 hover:text-[#0B1220]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Feed Preview</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono-tabular text-xs text-[#0B1220]/60">
                  {wordCount} words · {charCount} chars · {isOptimalLength ? 'Sweet spot' : 'Custom length'}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    copied
                      ? 'bg-[#C7F36B] text-[#0B1220]'
                      : 'bg-[#375CFF] text-[#F6F4EF] hover:bg-[#0B1220]'
                  }`}
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied to Clipboard' : 'Copy Post'}</span>
                </button>
              </div>
            </div>

            {/* Editor or Realistic Preview Canvas */}
            <div className="flex-1 p-6 sm:p-8">
              {viewMode === 'edit' ? (
                <div className="flex h-full flex-col">
                  <label htmlFor="linkedin-draft-editor" className="sr-only">
                    Editable LinkedIn post draft
                  </label>
                  <textarea
                    id="linkedin-draft-editor"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    rows={14}
                    className="h-full min-h-[340px] w-full resize-y border border-[#0B1220]/15 bg-[#F6F4EF]/55 p-5 text-sm leading-relaxed text-[#0B1220] focus:border-[#375CFF]"
                  />
                  <p className="mt-3 text-xs text-[#0B1220]/55">
                    Edit any sentence directly above before copying. Add your own specific metrics or colleague mentions for maximum credibility.
                  </p>
                </div>
              ) : (
                <div className="mx-auto max-w-xl border border-[#0B1220]/15 bg-[#F6F4EF]/50 p-6">
                  <div className="flex items-center gap-3 border-b border-[#0B1220]/10 pb-4">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#0B1220] font-display text-sm font-bold text-[#C7F36B]"
                      aria-hidden="true"
                    >
                      IU
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0B1220]">Your Name</p>
                      <p className="text-xs text-[#0B1220]/60">
                        Student Builder · InteractUp Community Member
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#0B1220]/90">
                    {draft}
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-[#0B1220]/10 pt-3 text-xs text-[#0B1220]/50">
                    <span>LinkedIn Feed Preview</span>
                    <span className="font-mono-tabular">Ready to publish</span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom status bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#0B1220]/12 bg-[#F6F4EF]/60 px-6 py-3.5 text-xs text-[#0B1220]/65">
              <span>Tip: Strong first two lines hook readers before LinkedIn’s “see more” fold.</span>
              <span className="font-mono-tabular text-[#375CFF]">INTERACTUP STUDIO</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
