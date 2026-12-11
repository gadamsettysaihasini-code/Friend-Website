import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { EditorialCursor } from './components/EditorialCursor';
import { ChapterRail } from './components/ChapterRail';
import { HeroSection } from './components/HeroSection';
import { BrandStorySection } from './components/BrandStorySection';
import {
  ImpactJourneySection,
  type JourneyProfileSync,
} from './components/ImpactJourneySection';
import { OpportunitiesSection } from './components/OpportunitiesSection';
import { InitiativesSection } from './components/InitiativesSection';
import { EventsSection } from './components/EventsSection';
import { StudioShowcaseSection } from './components/StudioShowcaseSection';
import { SkillJourneySection } from './components/SkillJourneySection';
import { PortfolioBuilderSection } from './components/PortfolioBuilderSection';
import { ImpactStorySection } from './components/ImpactStorySection';
import { CommunitySection } from './components/CommunitySection';
import { FindYourCircleSection } from './components/FindYourCircleSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { Footer } from './components/Footer';
import { JoinCommunityModal } from './components/JoinCommunityModal';
import { DemoModeDock } from './components/DemoModeDock';
import { StudentDashboard } from './components/dashboard/StudentDashboard';
import {
  applyDemoPreset,
  resetDemoMode,
  type DemoPersonaPreset,
} from './data/demoPresets';
import {
  storageService,
  type CircleOnboardingState,
  type MemberProfile,
} from './services/storageService';

const OBSERVED_SECTION_IDS = [
  'top',
  'story',
  'impact-journey',
  'opportunities',
  'initiatives',
  'events',
  'studio',
  'skill-journey',
  'portfolio-builder',
  'impact',
  'community',
  'find-your-circle',
];

const DEFAULT_STUDENT_PROFILE: JourneyProfileSync = {
  studentName: '',
  interests: ['strategy', 'speaking'],
  skills: ['research'],
  goalId: 'competitions',
};

function mapMatcherInterestToCanonical(id: string): string {
  switch (id) {
    case 'speaking':
      return 'speaking';
    case 'strategy':
      return 'strategy';
    case 'wellness':
    case 'leadership':
      return 'social-impact';
    case 'branding':
      return 'design';
    default:
      return id;
  }
}

export default function App() {
  const [activeNavSection, setActiveNavSection] = useState<string>('');
  const [activeChapterId, setActiveChapterId] = useState<string>('top');
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [preselectedTrack, setPreselectedTrack] = useState('Connect Circles');
  const [highlightedInitiativeId, setHighlightedInitiativeId] = useState<string | null>(null);
  const [focusedOpportunityId, setFocusedOpportunityId] = useState<string | null>(null);
  const [incomingMilestone, setIncomingMilestone] = useState<{
    title: string;
    track: string;
  } | null>(null);

  // Active internal application view (Homepage vs Student Member Dashboard)
  const [memberProfile, setMemberProfile] = useState<MemberProfile | null>(() =>
    storageService.getMemberProfile()
  );
  const [activeView, setActiveView] = useState<'home' | 'dashboard'>(() => {
    try {
      const savedView = window.sessionStorage.getItem('interactup_active_view');
      if (savedView === 'dashboard' && storageService.getMemberProfile()) {
        return 'dashboard';
      }
    } catch {
      // Ignore storage access failures
    }
    return 'home';
  });

  // Judge Demo Mode state & revision counter for instantaneous section re-hydration
  const [activeDemoPresetId, setActiveDemoPresetId] = useState<string | null>(() =>
    storageService.getActiveDemoPresetId()
  );
  const [demoRevision, setDemoRevision] = useState<number>(0);

  // Shared student profile hydrated via modular storageService
  const [studentProfile, setStudentProfile] = useState<JourneyProfileSync>(() => {
    const saved = storageService.getStudentProfile();
    if (!saved) return DEFAULT_STUDENT_PROFILE;
    return {
      studentName: saved.studentName ?? '',
      interests: saved.interests?.length ? saved.interests : DEFAULT_STUDENT_PROFILE.interests,
      skills: saved.skills?.length ? saved.skills : DEFAULT_STUDENT_PROFILE.skills,
      goalId: saved.goalId || DEFAULT_STUDENT_PROFILE.goalId,
    };
  });

  // Persisted 3-step community circle onboarding state
  const [circleOnboarding, setCircleOnboarding] = useState<CircleOnboardingState | null>(() =>
    storageService.getCircleOnboarding()
  );

  // Persist student profile changes automatically
  useEffect(() => {
    storageService.saveStudentProfile({
      studentName: studentProfile.studentName,
      campus: '',
      interests: studentProfile.interests,
      skills: studentProfile.skills,
      goalId: studentProfile.goalId,
      updatedAt: new Date().toISOString(),
    });
  }, [studentProfile]);

  const handleSelectDemoPreset = useCallback((preset: DemoPersonaPreset) => {
    const { profile, onboarding } = applyDemoPreset(preset);
    setStudentProfile({
      studentName: profile.studentName,
      interests: profile.interests,
      skills: profile.skills,
      goalId: profile.goalId,
    });
    const demoMember: MemberProfile = {
      fullName: preset.name,
      email: preset.eventRegistration.email,
      college: preset.profile.campus,
      department: preset.userDirectoryCard.focusRole,
      academicYear: '3rd Year Undergraduate',
      areasOfInterest: preset.userDirectoryCard.skills,
      bio: preset.userDirectoryCard.currentBuild,
      joinedAt: new Date().toISOString(),
    };
    storageService.saveMemberProfile(demoMember);
    setMemberProfile(demoMember);
    setCircleOnboarding(onboarding);
    setActiveDemoPresetId(preset.id);
    setDemoRevision((rev) => rev + 1);
  }, []);

  const handleResetDemoMode = useCallback(() => {
    resetDemoMode();
    try {
      window.sessionStorage.removeItem('interactup_active_view');
    } catch {
      // Ignore
    }
    setStudentProfile(DEFAULT_STUDENT_PROFILE);
    setMemberProfile(null);
    setActiveView('home');
    setCircleOnboarding(null);
    setActiveDemoPresetId(null);
    setFocusedOpportunityId(null);
    setIncomingMilestone(null);
    setDemoRevision((rev) => rev + 1);
  }, []);

  const handleEnterDashboard = useCallback((member: MemberProfile) => {
    storageService.saveMemberProfile(member);
    try {
      window.sessionStorage.setItem('interactup_active_view', 'dashboard');
    } catch {
      // Ignore
    }
    setMemberProfile(member);
    setStudentProfile((prev) => ({
      ...prev,
      studentName: member.fullName,
    }));
    setActiveView('dashboard');
  }, []);

  const handleUpdateMemberProfile = useCallback((updated: MemberProfile) => {
    storageService.saveMemberProfile(updated);
    setMemberProfile(updated);
    setStudentProfile((prev) => ({
      ...prev,
      studentName: updated.fullName,
    }));
  }, []);

  const handleExitDashboard = useCallback(() => {
    try {
      window.sessionStorage.setItem('interactup_active_view', 'home');
    } catch {
      // Ignore
    }
    setActiveView('home');
    setDemoRevision((rev) => rev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const combinedCommunityInterests = useMemo(() => {
    const set = new Set<string>(studentProfile.interests);
    if (circleOnboarding?.completed && circleOnboarding.interests?.length) {
      for (const rawId of circleOnboarding.interests) {
        set.add(mapMatcherInterestToCanonical(rawId));
      }
    }
    return Array.from(set);
  }, [studentProfile.interests, circleOnboarding]);

  const handleCompleteOnboarding = useCallback((state: CircleOnboardingState) => {
    setCircleOnboarding(state);
  }, []);

  // Track currently visible section for animated navbar indicator & Swiss chapter rail
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length === 0) return;
        const id = visible[0].target.id;
        setActiveChapterId(id);
        if (id === 'top' || id === 'story') {
          setActiveNavSection('');
        } else if (id === 'studio' || id === 'skill-journey' || id === 'portfolio-builder') {
          setActiveNavSection('studio');
        } else if (id === 'impact' || id === 'community' || id === 'find-your-circle') {
          setActiveNavSection('community');
        } else {
          setActiveNavSection(id);
        }
      },
      { rootMargin: '-22% 0px -55% 0px', threshold: [0.08, 0.25, 0.5] }
    );

    OBSERVED_SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [demoRevision]);

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenJoinModal = (track?: string) => {
    setPreselectedTrack(track ?? 'Connect Circles');
    setJoinModalOpen(true);
  };

  const handleSelectHeroInitiative = (initiativeId: string) => {
    setHighlightedInitiativeId(initiativeId);
    scrollToId(`initiative-${initiativeId}`);
    window.setTimeout(() => {
      setHighlightedInitiativeId((current) => (current === initiativeId ? null : current));
    }, 2600);
  };

  const handleSendMilestoneToBuilder = (title: string, track: string) => {
    setIncomingMilestone({ title, track });
    scrollToId('portfolio-builder');
  };

  const handleJumpToOpportunity = (opportunityId: string) => {
    setFocusedOpportunityId(opportunityId);
    scrollToId('opportunities');
  };

  if (activeView === 'dashboard' && memberProfile) {
    return (
      <MotionConfig reducedMotion="user">
        <StudentDashboard
          member={memberProfile}
          onUpdateMember={handleUpdateMemberProfile}
          onExitToHomepage={handleExitDashboard}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#F6F4EF] text-[#0B1220]">
        <EditorialCursor />
        <ChapterRail activeSectionId={activeChapterId} />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-[#0B1220] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#F6F4EF]"
        >
          Skip to main content
        </a>

        <Navbar
          activeSection={activeNavSection}
          onOpenJoinModal={handleOpenJoinModal}
        />

        <main id="main-content" className="w-full max-w-full overflow-x-clip">
          <HeroSection
            onLaunchImpactJourney={() => scrollToId('impact-journey')}
            onExploreInitiatives={() => scrollToId('initiatives')}
            onFindCommunity={() => scrollToId('community')}
            onSelectInitiative={handleSelectHeroInitiative}
          />

          <BrandStorySection
            onJumpToCircle={() => scrollToId('find-your-circle')}
          />

          <ImpactJourneySection
            key={`impact-journey-${demoRevision}`}
            profile={studentProfile}
            onSyncProfile={setStudentProfile}
            onJumpToOpportunity={handleJumpToOpportunity}
            onJumpToSection={scrollToId}
            onOpenJoinModal={(trackName) => handleOpenJoinModal(trackName)}
          />

          <OpportunitiesSection
            key={`opportunities-${demoRevision}`}
            onApplyOpportunity={(roleTitle) => handleOpenJoinModal(roleTitle)}
            journeyProfile={studentProfile}
            onUpdateProfile={setStudentProfile}
            focusedOpportunityId={focusedOpportunityId}
            onJumpToSection={scrollToId}
          />

          <InitiativesSection
            highlightedId={highlightedInitiativeId}
            onApplyTrack={(trackTitle) => handleOpenJoinModal(trackTitle)}
            onJumpToPortfolio={() => scrollToId('portfolio-builder')}
            onNavigateSection={scrollToId}
          />

          <EventsSection
            key={`events-${demoRevision}`}
            studentName={studentProfile.studentName}
          />

          <StudioShowcaseSection
            key={`studio-${demoRevision}`}
            onSendArtifactToBuilder={handleSendMilestoneToBuilder}
            onJoinTrack={(trackTitle) => handleOpenJoinModal(trackTitle)}
            onJumpToSkillJourney={() => scrollToId('skill-journey')}
            onJumpToPortfolioBuilder={() => scrollToId('portfolio-builder')}
          />

          <SkillJourneySection
            key={`skill-journey-${demoRevision}`}
            onSendMilestoneToBuilder={handleSendMilestoneToBuilder}
          />

          <PortfolioBuilderSection incomingMilestone={incomingMilestone} />

          <ImpactStorySection onOpenJoinModal={() => handleOpenJoinModal()} />

          <CommunitySection
            key={`community-${demoRevision}`}
            onOpenJoinModal={handleOpenJoinModal}
            onJumpToMatcher={() => scrollToId('find-your-circle')}
            studentInterests={combinedCommunityInterests}
            studentName={studentProfile.studentName}
            recommendedCircleName={
              circleOnboarding?.completed ? circleOnboarding.recommendedCircle : null
            }
          />

          <FindYourCircleSection
            key={`find-your-circle-${demoRevision}`}
            onApplyRecommendation={(trackName) => handleOpenJoinModal(trackName)}
            onCompleteOnboarding={handleCompleteOnboarding}
            onJumpToCommunity={() => scrollToId('community')}
          />

          <FinalCtaSection
            onOpenJoinModal={() => handleOpenJoinModal()}
            onExploreJourney={() => scrollToId('impact-journey')}
          />
        </main>

        <Footer onOpenJoinModal={() => handleOpenJoinModal()} />

        <DemoModeDock
          activePresetId={activeDemoPresetId}
          hasMemberProfile={Boolean(memberProfile)}
          onOpenDashboard={
            memberProfile
              ? () => {
                  try {
                    window.sessionStorage.setItem('interactup_active_view', 'dashboard');
                  } catch {
                    // Ignore
                  }
                  setActiveView('dashboard');
                }
              : undefined
          }
          onSelectPreset={handleSelectDemoPreset}
          onResetDemo={handleResetDemoMode}
          onJumpToSection={scrollToId}
        />

        <JoinCommunityModal
          isOpen={joinModalOpen}
          preselectedTrack={preselectedTrack}
          studentName={studentProfile.studentName}
          onClose={() => setJoinModalOpen(false)}
          onReturnHome={() => scrollToId('top')}
          onExploreJourney={() => scrollToId('impact-journey')}
          onEnterDashboard={handleEnterDashboard}
        />
      </div>
    </MotionConfig>
  );
}
