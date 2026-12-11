import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowLeft,
  Calendar,
  Compass,
  Layers,
  LayoutDashboard,
  Menu,
  Sparkles,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  DASHBOARD_OPPORTUNITIES,
  DEFAULT_DASHBOARD_ACTIVITIES,
  DEFAULT_DASHBOARD_SKILLS,
  type DashboardOpportunity,
} from '../../data/dashboardData';
import {
  SEED_COMMUNITY_HUB_POSTS,
  type CommunityStudentProfile,
} from '../../data/communityHubData';
import {
  storageService,
  type CareerIntelligencePlan,
  type CareerSkillAssessment,
  type CollaborationRequestRecord,
  type CommunityPostCategory,
  type DashboardActivityItem,
  type DashboardCommunityPost,
  type DashboardSkillItem,
  type EventRegistrationRecord,
  type MemberProfile,
} from '../../services/storageService';
import { DashboardOverviewTab } from './DashboardOverviewTab';
import {
  DashboardOpportunitiesTab,
  type OpportunityHubSection,
} from './DashboardOpportunitiesTab';
import { DashboardInitiativesTab } from './DashboardInitiativesTab';
import { DashboardEventsTab, type EventsHubView } from './DashboardEventsTab';
import { DashboardProgressTab } from './DashboardProgressTab';
import { DashboardProfileTab } from './DashboardProfileTab';
import { DashboardCommunityTab } from './DashboardCommunityTab';
import { DashboardAICareerTab } from './DashboardAICareerTab';
import { DashboardImpactTab } from './DashboardImpactTab';
import { computeImpactDashboard } from '../../utils/impactMetrics';
import { computeCareerReadiness, syncPlanReadiness } from '../../utils/careerReadiness';

export type DashboardTabId =
  | 'overview'
  | 'impact'
  | 'opportunities'
  | 'initiatives'
  | 'events'
  | 'ai-career'
  | 'progress'
  | 'profile'
  | 'community';

interface StudentDashboardProps {
  member: MemberProfile;
  onUpdateMember: (updated: MemberProfile) => void;
  onExitToHomepage: () => void;
}

const NAV_ITEMS: Array<{
  id: DashboardTabId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'impact', label: 'Impact Dashboard', icon: Activity },
  { id: 'opportunities', label: 'Discover Opportunities', icon: Compass },
  { id: 'initiatives', label: 'Initiatives', icon: Layers },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'ai-career', label: 'AI Skill Intelligence', icon: Sparkles },
  { id: 'progress', label: 'My Progress', icon: TrendingUp },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'community', label: 'Community', icon: Users },
];

export function StudentDashboard({
  member,
  onUpdateMember,
  onExitToHomepage,
}: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTabId>('overview');
  const [opportunitySection, setOpportunitySection] = useState<OpportunityHubSection>('explore');
  const [eventsView, setEventsView] = useState<EventsHubView>('explore');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Shared & Dashboard-persisted localStorage state
  const [opportunities, setOpportunities] = useState<DashboardOpportunity[]>(() => {
    const saved = storageService.getManagedOpportunities();
    return saved && saved.length > 0 ? saved : DASHBOARD_OPPORTUNITIES;
  });
  const [savedOpportunityIds, setSavedOpportunityIds] = useState<string[]>(() =>
    storageService.getSavedOpportunityIds()
  );
  const [savedEventIds, setSavedEventIds] = useState<string[]>(() =>
    storageService.getSavedEventIds()
  );
  const [eventRegistrations, setEventRegistrations] = useState<EventRegistrationRecord[]>(() =>
    storageService.getEventRegistrations()
  );
  const [joinedInitiativeIds, setJoinedInitiativeIds] = useState<string[]>(() =>
    storageService.getDashboardJoinedInitiatives()
  );
  const [skills, setSkills] = useState<DashboardSkillItem[]>(() => {
    const saved = storageService.getDashboardSkills();
    return saved && saved.length > 0 ? saved : DEFAULT_DASHBOARD_SKILLS;
  });
  const [posts, setPosts] = useState<DashboardCommunityPost[]>(() => {
    const saved = storageService.getDashboardCommunityPosts();
    return saved && saved.length > 0 ? saved : SEED_COMMUNITY_HUB_POSTS;
  });
  const [savedCommunityPostIds, setSavedCommunityPostIds] = useState<string[]>(() =>
    storageService.getSavedCommunityPostIds()
  );
  const [collaborationRequests, setCollaborationRequests] = useState<
    CollaborationRequestRecord[]
  >(() => storageService.getCollaborationRequests());
  const [activities, setActivities] = useState<DashboardActivityItem[]>(() => {
    const saved = storageService.getDashboardActivities();
    return saved && saved.length > 0 ? saved : DEFAULT_DASHBOARD_ACTIVITIES;
  });
  const [aiAssessment, setAiAssessment] = useState<CareerSkillAssessment | null>(() =>
    storageService.getAICareerAssessment()
  );
  const [aiCareerPlan, setAiCareerPlan] = useState<CareerIntelligencePlan | null>(() => {
    const savedPlan = storageService.getAICareerPlan();
    if (!savedPlan) return null;
    const savedAssessment = storageService.getAICareerAssessment();
    return syncPlanReadiness(savedPlan, savedAssessment);
  });
  const [aiBookmarkedProjectIds, setAiBookmarkedProjectIds] = useState<string[]>(() =>
    storageService.getAIBookmarkedProjectIds()
  );
  const [impactBadgeHistory, setImpactBadgeHistory] = useState<Record<string, string>>(() =>
    storageService.getImpactBadgeHistory()
  );

  // Persist updates automatically
  useEffect(() => {
    storageService.saveManagedOpportunities(opportunities);
  }, [opportunities]);

  useEffect(() => {
    storageService.saveOpportunityIds(savedOpportunityIds);
  }, [savedOpportunityIds]);

  useEffect(() => {
    storageService.saveEventIds(savedEventIds);
  }, [savedEventIds]);

  useEffect(() => {
    storageService.saveEventRegistrations(eventRegistrations);
  }, [eventRegistrations]);

  useEffect(() => {
    storageService.saveDashboardJoinedInitiatives(joinedInitiativeIds);
  }, [joinedInitiativeIds]);

  useEffect(() => {
    storageService.saveDashboardSkills(skills);
  }, [skills]);

  useEffect(() => {
    storageService.saveDashboardCommunityPosts(posts);
  }, [posts]);

  useEffect(() => {
    storageService.saveCommunityPostIds(savedCommunityPostIds);
  }, [savedCommunityPostIds]);

  useEffect(() => {
    storageService.saveCollaborationRequests(collaborationRequests);
  }, [collaborationRequests]);

  useEffect(() => {
    storageService.saveDashboardActivities(activities);
  }, [activities]);

  useEffect(() => {
    if (aiAssessment) {
      storageService.saveAICareerAssessment(aiAssessment);
    }
  }, [aiAssessment]);

  useEffect(() => {
    storageService.saveAICareerPlan(aiCareerPlan);
  }, [aiCareerPlan]);

  useEffect(() => {
    storageService.saveAIBookmarkedProjectIds(aiBookmarkedProjectIds);
  }, [aiBookmarkedProjectIds]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 3000);
  };

  const logActivity = (
    action: string,
    target: string,
    category: DashboardActivityItem['category']
  ) => {
    const entry: DashboardActivityItem = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      target,
      category,
      timestamp: 'Just now',
      isoTimestamp: new Date().toISOString(),
    };
    setActivities((prev) => [entry, ...prev].slice(0, 20));
  };

  const computedImpact = useMemo(() => {
    return computeImpactDashboard({
      member,
      savedOpportunityIds,
      savedEventIds,
      eventRegistrations,
      joinedInitiativeIds,
      skills,
      posts,
      savedCommunityPostIds,
      collaborationRequests,
      activities,
      aiCareerPlan,
      aiBookmarkedProjectIds,
      studioSubmissions: storageService.getStudioSubmissions(),
      savedRoadmap: storageService.getSavedRoadmap(),
      badgeHistory: impactBadgeHistory,
    });
  }, [
    activities,
    aiBookmarkedProjectIds,
    aiCareerPlan,
    collaborationRequests,
    eventRegistrations,
    impactBadgeHistory,
    joinedInitiativeIds,
    member,
    posts,
    savedCommunityPostIds,
    savedEventIds,
    savedOpportunityIds,
    skills,
  ]);

  // Persist badge unlock timestamps cleanly whenever new badges unlock
  useEffect(() => {
    let changed = false;
    const nextHistory = { ...impactBadgeHistory };
    for (const badge of computedImpact.badges) {
      if (badge.unlocked && !nextHistory[badge.id]) {
        nextHistory[badge.id] = badge.unlockedAt ?? new Date().toISOString();
        changed = true;
      }
    }
    if (changed) {
      setImpactBadgeHistory(nextHistory);
      storageService.saveImpactBadgeHistory(nextHistory);
    }
  }, [computedImpact.badges, impactBadgeHistory]);

  const profileCompletion = useMemo(() => {
    const checks = [
      { label: 'Full Name', ok: member.fullName.trim().length >= 2 },
      { label: 'Email', ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(member.email.trim()) },
      { label: 'College', ok: member.college.trim().length >= 2 },
      { label: 'Department', ok: member.department.trim().length >= 2 },
      { label: 'Academic Year', ok: Boolean(member.academicYear) },
      { label: 'Areas of Interest', ok: member.areasOfInterest.length > 0 },
      { label: 'Short Bio', ok: member.bio.trim().length >= 10 },
    ];
    const completed = checks.filter((c) => c.ok).length;
    return {
      percent: Math.round((completed / checks.length) * 100),
      missingFields: checks.filter((c) => !c.ok).map((c) => c.label),
    };
  }, [member]);

  const handleToggleSaveOpportunity = (oppId: string, oppTitle: string) => {
    const exists = savedOpportunityIds.includes(oppId);
    setSavedOpportunityIds((prev) =>
      exists ? prev.filter((id) => id !== oppId) : [oppId, ...prev]
    );
    logActivity(
      exists ? 'Removed saved opportunity' : 'Saved opportunity',
      oppTitle,
      'opportunity'
    );
    showToast(exists ? 'Removed from saved opportunities.' : `Saved "${oppTitle}".`);
  };

  const handleClearSavedOpportunities = () => {
    setSavedOpportunityIds([]);
    logActivity('Cleared saved shortlist', 'Saved Opportunities', 'opportunity');
    showToast('Cleared all saved opportunities.');
  };

  const handleLogInterestApplication = (oppTitle: string) => {
    logActivity('Opened external application portal', oppTitle, 'opportunity');
    showToast(`Opened external application portal for "${oppTitle}" in a new tab.`);
  };

  const handleAddOpportunity = (opp: DashboardOpportunity) => {
    setOpportunities((prev) => [opp, ...prev]);
    logActivity('Added opportunity listing', opp.title, 'opportunity');
    showToast(`Added "${opp.title}" to Opportunity Discovery Hub.`);
  };

  const handleUpdateOpportunity = (updated: DashboardOpportunity) => {
    setOpportunities((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    logActivity('Updated opportunity listing', updated.title, 'opportunity');
    showToast(`Updated "${updated.title}".`);
  };

  const handleDeleteOpportunity = (oppId: string, oppTitle: string) => {
    setOpportunities((prev) => prev.filter((item) => item.id !== oppId));
    setSavedOpportunityIds((prev) => prev.filter((id) => id !== oppId));
    logActivity('Removed opportunity listing', oppTitle, 'opportunity');
    showToast(`Removed "${oppTitle}" from Opportunity Discovery Hub.`);
  };

  const handleResetOpportunities = () => {
    storageService.resetManagedOpportunities();
    setOpportunities(DASHBOARD_OPPORTUNITIES);
    logActivity('Reset opportunity catalog', 'Verified Default Directory', 'opportunity');
    showToast('Opportunity catalog reset to verified default listings.');
  };

  const handleToggleJoinInitiative = (initId: string, initTitle: string) => {
    const joined = joinedInitiativeIds.includes(initId);
    setJoinedInitiativeIds((prev) =>
      joined ? prev.filter((id) => id !== initId) : [initId, ...prev]
    );
    logActivity(
      joined ? 'Left initiative' : 'Joined initiative',
      initTitle,
      'initiative'
    );
    showToast(joined ? `Left ${initTitle}.` : `Joined ${initTitle}!`);
  };

  const handleRegisterEvent = (
    eventId: string,
    eventTitle: string
  ): 'registered' | 'duplicate' => {
    const exists = eventRegistrations.some((r) => r.eventId === eventId);
    if (exists) {
      showToast(`Already registered for "${eventTitle}".`);
      return 'duplicate';
    }
    const record: EventRegistrationRecord = {
      eventId,
      eventTitle,
      name: member.fullName,
      email: member.email,
      registeredAt: new Date().toISOString(),
    };
    setEventRegistrations((prev) => [record, ...prev]);
    logActivity('Registered for event', eventTitle, 'event');
    showToast(`Registered for "${eventTitle}"!`);
    return 'registered';
  };

  const handleCancelEventRegistration = (eventId: string, eventTitle: string) => {
    const exists = eventRegistrations.some((r) => r.eventId === eventId);
    if (!exists) return;
    setEventRegistrations((prev) => prev.filter((r) => r.eventId !== eventId));
    logActivity('Cancelled event registration', eventTitle, 'event');
    showToast(`Cancelled registration for "${eventTitle}".`);
  };

  const handleToggleRegisterEvent = (eventId: string, eventTitle: string) => {
    const exists = eventRegistrations.some((r) => r.eventId === eventId);
    if (exists) {
      handleCancelEventRegistration(eventId, eventTitle);
    } else {
      handleRegisterEvent(eventId, eventTitle);
    }
  };

  const handleToggleSaveEvent = (eventId: string, eventTitle: string) => {
    const exists = savedEventIds.includes(eventId);
    setSavedEventIds((prev) =>
      exists ? prev.filter((id) => id !== eventId) : [eventId, ...prev]
    );
    logActivity(
      exists ? 'Removed saved event' : 'Saved event',
      eventTitle,
      'event'
    );
    showToast(exists ? 'Removed from saved events.' : `Saved "${eventTitle}".`);
  };

  const handleUpdateSkillSessions = (skillId: string, delta: number) => {
    let targetName = '';
    setSkills((prev) =>
      prev.map((sk) => {
        if (sk.id !== skillId) return sk;
        targetName = sk.name;
        const nextCount = Math.max(0, Math.min(sk.targetSessions, sk.sessionsCompleted + delta));
        return {
          ...sk,
          sessionsCompleted: nextCount,
          lastPracticed: delta > 0 ? 'Just now' : sk.lastPracticed,
        };
      })
    );
    if (delta > 0 && targetName) {
      logActivity('Logged skill practice session', targetName, 'skill');
      showToast(`Logged practice session in ${targetName}.`);
    }
  };

  const handleSaveProfile = (updated: MemberProfile) => {
    onUpdateMember(updated);
    logActivity('Updated student profile', `${updated.fullName} · ${updated.college}`, 'profile');
    showToast('Profile details updated.');
  };

  const handleToggleLikePost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.likedByMe;
        return {
          ...p,
          likedByMe: nextLiked,
          likesCount: Math.max(0, p.likesCount + (nextLiked ? 1 : -1)),
        };
      })
    );
  };

  const handleToggleSavePost = (postId: string, postTitle: string) => {
    const exists = savedCommunityPostIds.includes(postId);
    setSavedCommunityPostIds((prev) =>
      exists ? prev.filter((id) => id !== postId) : [postId, ...prev]
    );
    logActivity(
      exists ? 'Removed saved post' : 'Saved community post',
      postTitle,
      'community'
    );
    showToast(exists ? 'Removed from saved posts.' : `Saved "${postTitle}".`);
  };

  const handleAddComment = (postId: string, body: string) => {
    const targetPost = posts.find((p) => p.id === postId);
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: [
            ...p.comments,
            {
              id: `cmt-${Date.now()}`,
              authorName: member.fullName,
              authorMeta: `${member.department} · ${member.college}`,
              body,
              createdAt: 'Just now',
              replies: [],
            },
          ],
        };
      })
    );
    if (targetPost) {
      logActivity('Commented in Community', targetPost.title, 'community');
    }
    showToast('Comment posted.');
  };

  const handleAddCommentReply = (postId: string, commentId: string, body: string) => {
    const targetPost = posts.find((p) => p.id === postId);
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: p.comments.map((cmt) => {
            if (cmt.id !== commentId) return cmt;
            return {
              ...cmt,
              replies: [
                ...(cmt.replies ?? []),
                {
                  id: `rep-${Date.now()}`,
                  authorName: member.fullName,
                  authorMeta: `${member.department} · ${member.college}`,
                  body,
                  createdAt: 'Just now',
                },
              ],
            };
          }),
        };
      })
    );
    if (targetPost) {
      logActivity('Replied to comment', targetPost.title, 'community');
    }
    showToast('Reply added.');
  };

  const handleCreatePost = (payload: {
    title: string;
    body: string;
    category: CommunityPostCategory;
    resourceLink?: string;
    resourceLabel?: string;
  }) => {
    const newPost: DashboardCommunityPost = {
      id: `post-${Date.now()}`,
      authorName: member.fullName,
      authorCollege: `${member.department} · ${member.college}`,
      authorRole: member.academicYear,
      kind:
        payload.category === 'Event Announcement' || payload.category === 'Achievement'
          ? 'Announcement'
          : 'Discussion',
      category: payload.category,
      title: payload.title,
      body: payload.body,
      resourceLink: payload.resourceLink,
      resourceLabel: payload.resourceLabel,
      createdAt: 'Just now',
      likedByMe: true,
      likesCount: 1,
      comments: [],
      isOwnPost: true,
      isDemoData: false,
    };
    setPosts((prev) => [newPost, ...prev]);
    logActivity('Published community post', payload.title, 'community');
    showToast('Published to Student Community feed.');
  };

  const handleEditPost = (
    postId: string,
    payload: {
      title: string;
      body: string;
      category: CommunityPostCategory;
      resourceLink?: string;
      resourceLabel?: string;
    }
  ) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          title: payload.title,
          body: payload.body,
          category: payload.category,
          kind:
            payload.category === 'Event Announcement' || payload.category === 'Achievement'
              ? 'Announcement'
              : 'Discussion',
          resourceLink: payload.resourceLink,
          resourceLabel: payload.resourceLabel ?? p.resourceLabel,
          editedAt: 'Just now',
        };
      })
    );
    logActivity('Edited community post', payload.title, 'community');
    showToast('Post updated.');
  };

  const handleDeletePost = (postId: string, postTitle: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setSavedCommunityPostIds((prev) => prev.filter((id) => id !== postId));
    logActivity('Deleted community post', postTitle, 'community');
    showToast('Post deleted.');
  };

  const handleSendCollaborationRequest = (
    target: CommunityStudentProfile,
    focusArea: string,
    note: string
  ) => {
    const exists = collaborationRequests.some((r) => r.targetStudentId === target.id);
    if (exists) {
      showToast(`Collaboration request already pending with ${target.fullName}.`);
      return;
    }
    const record: CollaborationRequestRecord = {
      id: `collab-${Date.now()}`,
      targetStudentId: target.id,
      targetStudentName: target.fullName,
      targetCollege: target.college,
      focusArea,
      note,
      status: 'Pending',
      sentAt: new Date().toISOString(),
    };
    setCollaborationRequests((prev) => [record, ...prev]);
    logActivity('Sent collaboration request', `${target.fullName} · ${focusArea}`, 'community');
    showToast(`Collaboration request sent to ${target.fullName}!`);
  };

  const handleWithdrawCollaborationRequest = (
    targetStudentId: string,
    targetStudentName: string
  ) => {
    setCollaborationRequests((prev) =>
      prev.filter((r) => r.targetStudentId !== targetStudentId)
    );
    logActivity('Withdrew collaboration request', targetStudentName, 'community');
    showToast(`Withdrew collaboration request to ${targetStudentName}.`);
  };

  const handleSaveAICareerAssessmentAndPlan = (
    nextAssessment: CareerSkillAssessment,
    nextPlan: CareerIntelligencePlan
  ) => {
    const syncedPlan = syncPlanReadiness(nextPlan, nextAssessment);
    setAiAssessment(nextAssessment);
    setAiCareerPlan(syncedPlan);
    logActivity(
      syncedPlan.source === 'gemini'
        ? 'Generated Gemini AI career roadmap'
        : 'Generated rule-based career roadmap',
      syncedPlan.careerGoalTitle,
      'skill'
    );
  };

  const handleUpdateAICareerPlan = (updatedPlan: CareerIntelligencePlan) => {
    setAiCareerPlan(syncPlanReadiness(updatedPlan, aiAssessment));
  };

  const liveCareerReadiness = useMemo(
    () => (aiCareerPlan ? computeCareerReadiness(aiCareerPlan, aiAssessment) : null),
    [aiCareerPlan, aiAssessment]
  );

  const handleToggleBookmarkAIProject = (projectId: string, projectTitle: string) => {
    const exists = aiBookmarkedProjectIds.includes(projectId);
    setAiBookmarkedProjectIds((prev) =>
      exists ? prev.filter((id) => id !== projectId) : [projectId, ...prev]
    );
    logActivity(
      exists ? 'Removed tracked portfolio project' : 'Tracked portfolio project',
      projectTitle,
      'skill'
    );
    showToast(exists ? 'Removed from tracked builds.' : `Tracking "${projectTitle}".`);
  };

  const selectTab = (
    tab: DashboardTabId,
    oppSection: OpportunityHubSection = 'explore',
    evtView: EventsHubView = 'explore'
  ) => {
    if (tab === 'opportunities') {
      setOpportunitySection(oppSection);
    }
    if (tab === 'events') {
      setEventsView(evtView);
    }
    setActiveTab(tab);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeNavMeta = NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];
  const communityInteractionsCount = posts.filter(
    (p) => p.likedByMe || p.authorName === member.fullName || p.comments.some((c) => c.authorName === member.fullName)
  ).length;

  const firstName = member.fullName.trim() || 'Student';
  const initials =
    member.fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'ST';

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#080E1A] text-[#F6F4EF]">
      <div>
        {/* Brand Zone */}
        <div className="flex h-16 items-center justify-between border-b border-[#F6F4EF]/10 px-5">
          <button
            type="button"
            onClick={() => selectTab('overview')}
            className="font-display text-lg font-extrabold tracking-tight text-[#F6F4EF] whitespace-nowrap cursor-pointer"
          >
            INTERACT<span className="text-[#C7F36B]">UP</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center text-[#F6F4EF]/70 hover:text-[#F6F4EF] lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Dashboard sections" className="space-y-1 px-3 py-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#C7F36B] font-semibold text-[#0B1220]'
                    : 'text-[#F6F4EF]/72 hover:bg-[#111B2E] hover:text-[#F6F4EF]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 truncate">{item.label}</span>
                {item.id === 'impact' && computedImpact.unlockedBadgesCount > 0 && (
                  <span
                    className={`font-mono-tabular text-[11px] font-bold ${
                      active ? 'text-[#0B1220]' : 'text-[#C7F36B]'
                    }`}
                  >
                    {computedImpact.unlockedBadgesCount}/{computedImpact.badges.length}
                  </span>
                )}
                {item.id === 'opportunities' && savedOpportunityIds.length > 0 && (
                  <span
                    className={`font-mono-tabular text-[11px] font-bold ${
                      active ? 'text-[#0B1220]' : 'text-[#C7F36B]'
                    }`}
                  >
                    {savedOpportunityIds.length}
                  </span>
                )}
                {item.id === 'events' && eventRegistrations.length > 0 && (
                  <span
                    className={`font-mono-tabular text-[11px] font-bold ${
                      active ? 'text-[#0B1220]' : 'text-[#C7F36B]'
                    }`}
                  >
                    {eventRegistrations.length}
                  </span>
                )}
                {item.id === 'ai-career' && liveCareerReadiness && (
                  <span
                    data-testid="sidebar-ai-readiness"
                    className={`font-mono-tabular text-[11px] font-bold ${
                      active ? 'text-[#0B1220]' : 'text-[#C7F36B]'
                    }`}
                  >
                    {liveCareerReadiness.overallScore}%
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Bottom Member Info & Exit */}
      <div className="border-t border-[#F6F4EF]/10 p-4 space-y-3">
        <button
          type="button"
          onClick={() => selectTab('profile')}
          className="flex w-full items-center gap-3 p-1.5 text-left transition-colors hover:bg-[#111B2E] cursor-pointer"
        >
          <div className="font-display flex h-9 w-9 shrink-0 items-center justify-center bg-[#375CFF] text-xs font-bold text-[#F6F4EF]">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#F6F4EF]">{member.fullName}</p>
            <p className="truncate text-[11px] text-[#F6F4EF]/52">{member.college}</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onExitToHomepage}
          className="flex w-full items-center justify-center gap-2 border border-[#F6F4EF]/16 px-3 py-2 text-xs font-semibold text-[#F6F4EF]/80 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Homepage</span>
        </button>

        <p className="text-[11px] leading-snug text-[#F6F4EF]/42">
          Demo Workspace · Data saved locally in this browser.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#0B1220] text-[#F6F4EF]">
      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] border-r border-[#F6F4EF]/10 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-Over Sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 z-50 bg-[#060A14]/75 backdrop-blur-sm lg:hidden"
          >
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-[272px] max-w-[82vw] border-r border-[#F6F4EF]/12"
            >
              {sidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex min-h-screen flex-col lg:pl-[260px]">
        {/* Clean SaaS Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#F6F4EF]/10 bg-[#0B1220]/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open dashboard navigation"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#F6F4EF]/16 text-[#F6F4EF] hover:border-[#C7F36B] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-xs text-[#F6F4EF]/55">
              <span className="hidden sm:inline">Student Dashboard</span>
              <span className="hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate font-semibold text-[#F6F4EF]">
                {activeNavMeta.label}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={onExitToHomepage}
              className="inline-flex items-center gap-1.5 border border-[#F6F4EF]/18 px-3.5 py-2 text-xs font-semibold text-[#F6F4EF]/85 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Homepage</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="mx-auto w-full max-w-[1220px] flex-1 px-4 py-7 sm:px-8 sm:py-9">
          {/* Personalized Dashboard Header */}
          <div className="mb-8 flex flex-col gap-3 border-b border-[#F6F4EF]/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-3xl">
                Welcome back, {firstName}!
              </h1>
              <p className="mt-1.5 text-sm text-[#C7F36B]">
                Your next opportunity starts here.
              </p>
            </div>

            <p className="text-xs text-[#F6F4EF]/52">
              {member.college} · {member.academicYear}
            </p>
          </div>

          {/* Live Feedback Toast */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div
                role="status"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-6 border border-[#C7F36B]/45 bg-[#C7F36B]/12 px-4 py-2.5 text-xs font-medium text-[#C7F36B]"
              >
                {toastMessage}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Animated Active Section View */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'overview' && (
                <DashboardOverviewTab
                  member={member}
                  opportunities={opportunities}
                  profileCompletion={profileCompletion}
                  savedOpportunityIds={savedOpportunityIds}
                  eventRegistrations={eventRegistrations}
                  joinedInitiativeIds={joinedInitiativeIds}
                  activities={activities}
                  onNavigateTab={selectTab}
                  onToggleSaveOpportunity={handleToggleSaveOpportunity}
                  onToggleRegisterEvent={handleToggleRegisterEvent}
                />
              )}

              {activeTab === 'impact' && (
                <DashboardImpactTab
                  studentName={member.fullName}
                  impact={computedImpact}
                  onNavigateTab={selectTab}
                />
              )}

              {activeTab === 'opportunities' && (
                <DashboardOpportunitiesTab
                  member={member}
                  opportunities={opportunities}
                  savedOpportunityIds={savedOpportunityIds}
                  initialSection={opportunitySection}
                  onToggleSaveOpportunity={handleToggleSaveOpportunity}
                  onClearSavedOpportunities={handleClearSavedOpportunities}
                  onLogInterestApplication={handleLogInterestApplication}
                  onAddOpportunity={handleAddOpportunity}
                  onUpdateOpportunity={handleUpdateOpportunity}
                  onDeleteOpportunity={handleDeleteOpportunity}
                  onResetOpportunities={handleResetOpportunities}
                />
              )}

              {activeTab === 'initiatives' && (
                <DashboardInitiativesTab
                  joinedInitiativeIds={joinedInitiativeIds}
                  onToggleJoinInitiative={handleToggleJoinInitiative}
                />
              )}

              {activeTab === 'events' && (
                <DashboardEventsTab
                  member={member}
                  eventRegistrations={eventRegistrations}
                  savedEventIds={savedEventIds}
                  initialView={eventsView}
                  onRegisterEvent={handleRegisterEvent}
                  onCancelEventRegistration={handleCancelEventRegistration}
                  onToggleSaveEvent={handleToggleSaveEvent}
                  onNotify={showToast}
                />
              )}

              {activeTab === 'ai-career' && (
                <DashboardAICareerTab
                  member={member}
                  assessment={aiAssessment}
                  plan={aiCareerPlan}
                  bookmarkedProjectIds={aiBookmarkedProjectIds}
                  onSaveAssessmentAndPlan={handleSaveAICareerAssessmentAndPlan}
                  onUpdatePlan={handleUpdateAICareerPlan}
                  onToggleBookmarkProject={handleToggleBookmarkAIProject}
                  onNotify={showToast}
                />
              )}

              {activeTab === 'progress' && (
                <DashboardProgressTab
                  skills={skills}
                  activities={activities}
                  savedOpportunitiesCount={savedOpportunityIds.length}
                  registeredEventsCount={eventRegistrations.length}
                  joinedInitiativesCount={joinedInitiativeIds.length}
                  communityPostsLikedOrCreated={communityInteractionsCount}
                  onUpdateSkillSessions={handleUpdateSkillSessions}
                />
              )}

              {activeTab === 'profile' && (
                <DashboardProfileTab
                  member={member}
                  profileCompletion={profileCompletion}
                  onSaveProfile={handleSaveProfile}
                />
              )}

              {activeTab === 'community' && (
                <DashboardCommunityTab
                  member={member}
                  skills={skills}
                  posts={posts}
                  savedPostIds={savedCommunityPostIds}
                  collaborationRequests={collaborationRequests}
                  registeredEventsCount={eventRegistrations.length}
                  joinedInitiativesCount={joinedInitiativeIds.length}
                  onToggleLikePost={handleToggleLikePost}
                  onToggleSavePost={handleToggleSavePost}
                  onAddComment={handleAddComment}
                  onAddCommentReply={handleAddCommentReply}
                  onCreatePost={handleCreatePost}
                  onEditPost={handleEditPost}
                  onDeletePost={handleDeletePost}
                  onSendCollaborationRequest={handleSendCollaborationRequest}
                  onWithdrawCollaborationRequest={handleWithdrawCollaborationRequest}
                  onNotify={showToast}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
