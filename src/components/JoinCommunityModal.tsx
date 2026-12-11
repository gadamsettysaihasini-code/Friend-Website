import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  GraduationCap,
  Home,
  LayoutDashboard,
  Sparkles,
  X,
} from 'lucide-react';
import {
  storageService,
  type CommunityApplicationRecord,
  type MemberProfile,
} from '../services/storageService';

interface JoinCommunityModalProps {
  isOpen: boolean;
  preselectedTrack: string;
  studentName?: string;
  onClose: () => void;
  onReturnHome?: () => void;
  onExploreJourney?: () => void;
  onEnterDashboard?: (member: MemberProfile) => void;
}

const YEAR_OF_STUDY_OPTIONS = [
  '1st Year Undergraduate',
  '2nd Year Undergraduate',
  '3rd Year Undergraduate',
  '4th / Final Year Undergraduate',
  'Postgraduate / MBA / Masters',
  'Recent Graduate / Early Career',
];

const INTEREST_AREAS = [
  { id: 'Connect Circles', label: 'Connect Circles' },
  { id: 'Public Speaking', label: 'Public Speaking & Debate' },
  { id: 'Strategy & Cases', label: 'Strategy & STRAT-X Cases' },
  { id: 'Tech & Hackathons', label: 'Tech & Hackathons' },
  { id: 'Design & Storytelling', label: 'Design & Storytelling' },
  { id: 'Startups & Product', label: 'Startups & Product' },
  { id: 'Social Impact & NGO', label: 'Social Impact & Leadership' },
  { id: 'Career & Branding', label: 'Career & Branding Labs' },
];

function inferInterestsFromTrack(track: string): string[] {
  const t = track.toLowerCase();
  if (!t) return ['Connect Circles'];
  if (t.includes('speaking') || t.includes('fluency') || t.includes('voice')) {
    return ['Public Speaking'];
  }
  if (t.includes('strat') || t.includes('case') || t.includes('strategy')) {
    return ['Strategy & Cases'];
  }
  if (t.includes('hack') || t.includes('tech') || t.includes('product') || t.includes('code')) {
    return ['Tech & Hackathons'];
  }
  if (t.includes('design') || t.includes('editorial') || t.includes('creative')) {
    return ['Design & Storytelling'];
  }
  if (t.includes('brand') || t.includes('career') || t.includes('intern')) {
    return ['Career & Branding'];
  }
  if (t.includes('campus') || t.includes('impact') || t.includes('ngo') || t.includes('catalyst')) {
    return ['Social Impact & NGO'];
  }
  return ['Connect Circles'];
}

interface RegistrationSnapshot {
  fullName: string;
  email: string;
  college: string;
  course: string;
  yearOfStudy: string;
  areasOfInterest: string[];
  alreadyRegistered: boolean;
}

export function JoinCommunityModal({
  isOpen,
  preselectedTrack,
  studentName = '',
  onClose,
  onReturnHome,
  onEnterDashboard,
}: JoinCommunityModalProps) {
  const [applications, setApplications] = useState<CommunityApplicationRecord[]>(() =>
    storageService.getCommunityApplications()
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Connect Circles']);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedRecord, setSubmittedRecord] = useState<RegistrationSnapshot | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSubmittedRecord(null);
      setErrors({});
      setSelectedInterests(inferInterestsFromTrack(preselectedTrack));
      if (!fullName && studentName) {
        setFullName(studentName);
      }
    }
  }, [isOpen, preselectedTrack, studentName]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const clearFieldError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const toggleInterest = (interestId: string) => {
    clearFieldError('areasOfInterest');
    setSelectedInterests((prev) =>
      prev.includes(interestId)
        ? prev.filter((item) => item !== interestId)
        : [...prev, interestId]
    );
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (college.trim().length < 2) {
      nextErrors.college = 'Please enter your college or university name.';
    }

    if (course.trim().length < 2) {
      nextErrors.course = 'Please enter your course or department (e.g., B.Tech CS, Economics).';
    }

    if (!yearOfStudy) {
      nextErrors.yearOfStudy = 'Please select your current year of study.';
    }

    if (selectedInterests.length === 0) {
      nextErrors.areasOfInterest = 'Please choose at least one area of interest.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanCollege = college.trim();
    const cleanCourse = course.trim();
    const primaryTrack = selectedInterests[0] || preselectedTrack || 'Connect Circles';

    const alreadyExists = applications.some(
      (app) => app.email.toLowerCase() === cleanEmail
    );

    if (!alreadyExists) {
      const newRecord: CommunityApplicationRecord = {
        id: `member-${Date.now()}`,
        fullName: cleanName,
        email: cleanEmail,
        institution: cleanCollege,
        course: cleanCourse,
        yearOfStudy,
        areasOfInterest: selectedInterests,
        track: primaryTrack,
        goalNote: `${cleanCourse} · ${yearOfStudy}`,
        submittedAt: new Date().toISOString(),
      };
      const nextApps = [newRecord, ...applications];
      setApplications(nextApps);
      storageService.saveCommunityApplications(nextApps);
    }

    const memberProfile: MemberProfile = {
      fullName: cleanName,
      email: cleanEmail,
      college: cleanCollege,
      department: cleanCourse,
      academicYear: yearOfStudy,
      areasOfInterest: [...selectedInterests],
      bio: '',
      joinedAt: new Date().toISOString(),
    };
    storageService.saveMemberProfile(memberProfile);

    setSubmittedRecord({
      fullName: cleanName,
      email: cleanEmail,
      college: cleanCollege,
      course: cleanCourse,
      yearOfStudy,
      areasOfInterest: [...selectedInterests],
      alreadyRegistered: alreadyExists,
    });
  };

  const handleReturnHomepage = () => {
    onClose();
    if (onReturnHome) {
      onReturnHome();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleEnterMemberDashboard = () => {
    if (!submittedRecord) return;
    const saved = storageService.getMemberProfile();
    const memberProfile: MemberProfile = saved ?? {
      fullName: submittedRecord.fullName,
      email: submittedRecord.email,
      college: submittedRecord.college,
      department: submittedRecord.course,
      academicYear: submittedRecord.yearOfStudy,
      areasOfInterest: submittedRecord.areasOfInterest,
      bio: '',
      joinedAt: new Date().toISOString(),
    };
    onClose();
    if (onEnterDashboard) {
      onEnterDashboard(memberProfile);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060A14]/82 p-3 backdrop-blur-md sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="join-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF] shadow-[0_32px_90px_rgba(0,0,0,0.72)]"
          >
            {/* Architectural Lime + Electric Blue Top Accent Bar */}
            <div className="flex h-1.5 w-full" aria-hidden="true">
              <div className="w-2/3 bg-[#C7F36B]" />
              <div className="w-1/3 bg-[#375CFF]" />
            </div>

            {/* Subtle Swiss Grid Texture */}
            <div
              className="swiss-grid-dark pointer-events-none absolute inset-0 opacity-25"
              aria-hidden="true"
            />

            <div className="relative z-10 p-5 sm:p-8">
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#F6F4EF]/14 pb-5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-mono-tabular text-[11px] font-semibold tracking-[0.18em] text-[#C7F36B] uppercase">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    <span>INTERACTUP · MEMBER REGISTRATION</span>
                  </div>
                  <h2
                    id="join-modal-title"
                    className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-3xl"
                  >
                    {submittedRecord ? (
                      <>
                        Registration{' '}
                        <span className="font-editorial italic font-semibold text-[#C7F36B]">
                          confirmed.
                        </span>
                      </>
                    ) : (
                      <>
                        Join the{' '}
                        <span className="font-editorial italic font-semibold text-[#C7F36B]">
                          Community.
                        </span>
                      </>
                    )}
                  </h2>
                  {!submittedRecord && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F6F4EF]/68 sm:text-sm">
                      Step into peer circles, national sprints, and live speaking rooms across Indian campuses.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close join community modal"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#F6F4EF]/18 bg-[#121D33]/80 text-[#F6F4EF]/80 transition-all duration-200 hover:border-[#C7F36B] hover:bg-[#C7F36B] hover:text-[#0B1220] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                {submittedRecord ? (
                  <motion.div
                    key="registration-success"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-6 space-y-6"
                  >
                    {/* Animated Celebration Hero Card */}
                    <div className="relative overflow-hidden border border-[#C7F36B]/40 bg-gradient-to-br from-[#121F38] via-[#0E182C] to-[#0B1220] p-6 text-center sm:p-8">
                      {/* Ambient subtle electric/lime corner glow */}
                      <div
                        className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-[#375CFF]/20 blur-3xl"
                        aria-hidden="true"
                      />
                      <div
                        className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-[#C7F36B]/15 blur-3xl"
                        aria-hidden="true"
                      />

                      {/* Animated Concentric Success Emblem */}
                      <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
                        <motion.span
                          initial={{ scale: 0.5, opacity: 0.9 }}
                          animate={{ scale: 1.55, opacity: 0 }}
                          transition={{ duration: 1.1, ease: 'easeOut' }}
                          className="absolute inset-0 border border-[#C7F36B]"
                          aria-hidden="true"
                        />
                        <motion.span
                          initial={{ scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1.18, opacity: 0.35 }}
                          transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                          className="absolute inset-0 border border-[#375CFF]"
                          aria-hidden="true"
                        />
                        <motion.div
                          initial={{ scale: 0, rotate: -20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{
                            type: 'spring',
                            stiffness: 260,
                            damping: 18,
                            delay: 0.08,
                          }}
                          className="relative flex h-16 w-16 items-center justify-center bg-[#C7F36B] text-[#0B1220] shadow-[0_12px_36px_rgba(199,243,107,0.35)]"
                        >
                          <Check className="h-8 w-8 stroke-[3]" />
                        </motion.div>
                      </div>

                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: 0.18 }}
                        className="relative z-10 mt-6"
                      >
                        <span className="inline-block border border-[#C7F36B]/35 bg-[#C7F36B]/10 px-3 py-1 font-mono-tabular text-[10px] font-bold tracking-[0.2em] text-[#C7F36B] uppercase">
                          INTERACTUP — BEYOND CONNECTIONS
                        </span>

                        <h3 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-[#F6F4EF] sm:text-4xl">
                          Welcome to INTERACTUP!
                        </h3>

                        <p className="mt-3 text-base font-medium leading-relaxed text-[#C7F36B] sm:text-lg">
                          Your journey starts here. Discover, Connect, Create Impact.
                        </p>

                        {submittedRecord.alreadyRegistered && (
                          <p className="mt-2 font-mono-tabular text-xs text-[#F6F4EF]/65">
                            Existing registration found in local session for {submittedRecord.email}.
                          </p>
                        )}
                      </motion.div>
                    </div>

                    {/* Member Pass Local Summary */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.26 }}
                      className="border border-[#F6F4EF]/14 bg-[#121D33]/75 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F6F4EF]/12 pb-3">
                        <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.14em] text-[#F6F4EF]/60 uppercase">
                          Member Profile Snapshot
                        </span>
                        <span className="font-mono-tabular text-[10px] tracking-[0.12em] text-[#375CFF] uppercase">
                          Local Demo Session
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                        <div>
                          <p className="font-mono-tabular text-[10px] tracking-wider text-[#F6F4EF]/50 uppercase">
                            Member
                          </p>
                          <p className="mt-0.5 font-semibold text-[#F6F4EF]">
                            {submittedRecord.fullName}
                          </p>
                          <p className="text-xs text-[#F6F4EF]/65">{submittedRecord.email}</p>
                        </div>

                        <div>
                          <p className="font-mono-tabular text-[10px] tracking-wider text-[#F6F4EF]/50 uppercase">
                            Campus & Program
                          </p>
                          <p className="mt-0.5 font-semibold text-[#F6F4EF]">
                            {submittedRecord.college}
                          </p>
                          <p className="text-xs text-[#F6F4EF]/65">
                            {submittedRecord.course} · {submittedRecord.yearOfStudy}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 border-t border-[#F6F4EF]/10 pt-3.5">
                        <p className="font-mono-tabular text-[10px] tracking-wider text-[#F6F4EF]/50 uppercase">
                          Selected Areas of Interest
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {submittedRecord.areasOfInterest.map((interest) => (
                            <span
                              key={interest}
                              className="border border-[#C7F36B]/35 bg-[#C7F36B]/10 px-2.5 py-1 font-mono-tabular text-[11px] font-medium text-[#C7F36B]"
                            >
                              {interest}
                            </span>
                          ))}
                        </div>
                      </div>

                      <p className="mt-4 border-t border-[#F6F4EF]/10 pt-3 text-[11px] leading-relaxed text-[#F6F4EF]/52">
                        Hackathon demo note: Registration details are kept in local browser state for this demonstration and are not sent to an external server.
                      </p>
                    </motion.div>

                    {/* In-App Navigation Actions (Zero External Redirects) */}
                    <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        type="button"
                        onClick={handleReturnHomepage}
                        className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-[#F6F4EF]/22 bg-transparent px-5 py-3 text-xs font-bold tracking-[0.12em] text-[#F6F4EF] uppercase transition-all duration-200 hover:border-[#375CFF] hover:bg-[#375CFF]/15 hover:text-[#F6F4EF] cursor-pointer"
                      >
                        <Home className="h-4 w-4 text-[#C7F36B]" />
                        <span>Return to Homepage</span>
                      </button>

                      {onEnterDashboard && (
                        <button
                          type="button"
                          onClick={handleEnterMemberDashboard}
                          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2.5 bg-[#C7F36B] px-6 py-3 text-xs font-extrabold tracking-[0.14em] text-[#0B1220] uppercase transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d8fa8c] sm:flex-initial cursor-pointer"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          <span>Enter My Dashboard</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="registration-form"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="mt-6 space-y-5"
                  >
                    {/* Row 1: Full Name + Email */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="join-name"
                          className="block font-mono-tabular text-[11px] font-semibold tracking-[0.12em] text-[#F6F4EF]/80 uppercase"
                        >
                          Full Name <span className="text-[#C7F36B]">*</span>
                        </label>
                        <input
                          id="join-name"
                          type="text"
                          required
                          autoComplete="name"
                          aria-invalid={Boolean(errors.fullName)}
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            clearFieldError('fullName');
                          }}
                          placeholder="e.g., Ananya Verma"
                          className={`mt-2 h-11 w-full border bg-[#121D33] px-3.5 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/35 transition-all duration-200 hover:border-[#F6F4EF]/40 focus:bg-[#16233D] focus:outline-none ${
                            errors.fullName
                              ? 'border-[#FF8066] focus:border-[#FF8066]'
                              : 'border-[#F6F4EF]/18 focus:border-[#C7F36B]'
                          }`}
                        />
                        {errors.fullName && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-[#FF8066]">
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="join-email"
                          className="block font-mono-tabular text-[11px] font-semibold tracking-[0.12em] text-[#F6F4EF]/80 uppercase"
                        >
                          Email Address <span className="text-[#C7F36B]">*</span>
                        </label>
                        <input
                          id="join-email"
                          type="email"
                          required
                          autoComplete="email"
                          aria-invalid={Boolean(errors.email)}
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            clearFieldError('email');
                          }}
                          placeholder="you@university.edu"
                          className={`mt-2 h-11 w-full border bg-[#121D33] px-3.5 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/35 transition-all duration-200 hover:border-[#F6F4EF]/40 focus:bg-[#16233D] focus:outline-none ${
                            errors.email
                              ? 'border-[#FF8066] focus:border-[#FF8066]'
                              : 'border-[#F6F4EF]/18 focus:border-[#C7F36B]'
                          }`}
                        />
                        {errors.email && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-[#FF8066]">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Row 2: College / University + Course / Department */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="join-college"
                          className="block font-mono-tabular text-[11px] font-semibold tracking-[0.12em] text-[#F6F4EF]/80 uppercase"
                        >
                          College / University <span className="text-[#C7F36B]">*</span>
                        </label>
                        <input
                          id="join-college"
                          type="text"
                          required
                          aria-invalid={Boolean(errors.college)}
                          value={college}
                          onChange={(e) => {
                            setCollege(e.target.value);
                            clearFieldError('college');
                          }}
                          placeholder="e.g., Delhi University, IIT Roorkee"
                          className={`mt-2 h-11 w-full border bg-[#121D33] px-3.5 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/35 transition-all duration-200 hover:border-[#F6F4EF]/40 focus:bg-[#16233D] focus:outline-none ${
                            errors.college
                              ? 'border-[#FF8066] focus:border-[#FF8066]'
                              : 'border-[#F6F4EF]/18 focus:border-[#C7F36B]'
                          }`}
                        />
                        {errors.college && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-[#FF8066]">
                            {errors.college}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="join-course"
                          className="block font-mono-tabular text-[11px] font-semibold tracking-[0.12em] text-[#F6F4EF]/80 uppercase"
                        >
                          Course / Department <span className="text-[#C7F36B]">*</span>
                        </label>
                        <input
                          id="join-course"
                          type="text"
                          required
                          aria-invalid={Boolean(errors.course)}
                          value={course}
                          onChange={(e) => {
                            setCourse(e.target.value);
                            clearFieldError('course');
                          }}
                          placeholder="e.g., B.Tech CS, Economics, MBA"
                          className={`mt-2 h-11 w-full border bg-[#121D33] px-3.5 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/35 transition-all duration-200 hover:border-[#F6F4EF]/40 focus:bg-[#16233D] focus:outline-none ${
                            errors.course
                              ? 'border-[#FF8066] focus:border-[#FF8066]'
                              : 'border-[#F6F4EF]/18 focus:border-[#C7F36B]'
                          }`}
                        />
                        {errors.course && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-[#FF8066]">
                            {errors.course}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Row 3: Current Year of Study */}
                    <div>
                      <label
                        htmlFor="join-year"
                        className="flex items-center gap-1.5 font-mono-tabular text-[11px] font-semibold tracking-[0.12em] text-[#F6F4EF]/80 uppercase"
                      >
                        <GraduationCap className="h-3.5 w-3.5 text-[#375CFF]" />
                        <span>
                          Current Year of Study <span className="text-[#C7F36B]">*</span>
                        </span>
                      </label>
                      <select
                        id="join-year"
                        required
                        aria-invalid={Boolean(errors.yearOfStudy)}
                        value={yearOfStudy}
                        onChange={(e) => {
                          setYearOfStudy(e.target.value);
                          clearFieldError('yearOfStudy');
                        }}
                        className={`mt-2 h-11 w-full border bg-[#121D33] px-3.5 text-sm text-[#F6F4EF] transition-all duration-200 hover:border-[#F6F4EF]/40 focus:bg-[#16233D] focus:outline-none ${
                          errors.yearOfStudy
                            ? 'border-[#FF8066] focus:border-[#FF8066]'
                            : 'border-[#F6F4EF]/18 focus:border-[#C7F36B]'
                        }`}
                      >
                        <option value="" className="bg-[#0B1220] text-[#F6F4EF]/60">
                          Select your current year of study
                        </option>
                        {YEAR_OF_STUDY_OPTIONS.map((option) => (
                          <option
                            key={option}
                            value={option}
                            className="bg-[#0B1220] text-[#F6F4EF]"
                          >
                            {option}
                          </option>
                        ))}
                      </select>
                      {errors.yearOfStudy && (
                        <p role="alert" className="mt-1.5 text-xs font-medium text-[#FF8066]">
                          {errors.yearOfStudy}
                        </p>
                      )}
                    </div>

                    {/* Row 4: Areas of Interest (Multi-select) */}
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.12em] text-[#F6F4EF]/80 uppercase">
                          Areas of Interest <span className="text-[#C7F36B]">*</span>
                        </span>
                        <span className="font-mono-tabular text-[10px] tracking-[0.12em] text-[#F6F4EF]/50 uppercase">
                          Select one or more ({selectedInterests.length} selected)
                        </span>
                      </div>

                      <div
                        className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2"
                        role="group"
                        aria-label="Areas of Interest"
                      >
                        {INTEREST_AREAS.map((area) => {
                          const active = selectedInterests.includes(area.id);
                          return (
                            <button
                              key={area.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleInterest(area.id)}
                              className={`group flex items-center justify-between gap-2.5 border px-3.5 py-2.5 text-left text-xs font-semibold transition-all duration-200 cursor-pointer ${
                                active
                                  ? 'border-[#C7F36B] bg-[#C7F36B]/14 text-[#F6F4EF] shadow-[inset_0_0_0_1px_rgba(199,243,107,0.2)]'
                                  : 'border-[#F6F4EF]/16 bg-[#121D33]/75 text-[#F6F4EF]/75 hover:border-[#375CFF] hover:bg-[#162440] hover:text-[#F6F4EF]'
                              }`}
                            >
                              <span>{area.label}</span>
                              <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                                  active
                                    ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                                    : 'border-[#F6F4EF]/30 bg-transparent text-transparent group-hover:border-[#375CFF]'
                                }`}
                              >
                                <Check className="h-3 w-3 stroke-[3]" />
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {errors.areasOfInterest && (
                        <p role="alert" className="mt-1.5 text-xs font-medium text-[#FF8066]">
                          {errors.areasOfInterest}
                        </p>
                      )}
                    </div>

                    {/* Submit Footer */}
                    <div className="flex flex-col gap-3 border-t border-[#F6F4EF]/14 pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[11px] leading-relaxed text-[#F6F4EF]/52">
                        Demo registration runs locally inside INTERACTUP — no external redirects.
                      </p>

                      <button
                        type="submit"
                        className="group inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2.5 bg-[#C7F36B] px-6 py-3 text-xs font-extrabold tracking-[0.14em] text-[#0B1220] uppercase transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#375CFF] hover:text-[#F6F4EF] sm:w-auto cursor-pointer"
                      >
                        <span>Complete Registration</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
