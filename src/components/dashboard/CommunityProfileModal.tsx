import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  BookOpen,
  Building2,
  Check,
  FolderGit2,
  GraduationCap,
  Send,
  UserPlus,
  X,
} from 'lucide-react';
import type { CommunityStudentProfile } from '../../data/communityHubData';
import type { CollaborationRequestRecord, MemberProfile } from '../../services/storageService';

interface CommunityProfileModalProps {
  profile: CommunityStudentProfile | null;
  currentMember: MemberProfile;
  existingRequest?: CollaborationRequestRecord;
  onClose: () => void;
  onSendRequest: (target: CommunityStudentProfile, focusArea: string, note: string) => void;
  onWithdrawRequest: (targetStudentId: string, targetStudentName: string) => void;
}

const COLLAB_FOCUS_OPTIONS = [
  'Hackathon Squad',
  'Side Project Build',
  'Case / Strategy Competition',
  'Design & UX Critique',
  'Research / Policy Brief',
  'Speaking & Campus Event',
];

export function CommunityProfileModal({
  profile,
  currentMember,
  existingRequest,
  onClose,
  onSendRequest,
  onWithdrawRequest,
}: CommunityProfileModalProps) {
  const [focusArea, setFocusArea] = useState(COLLAB_FOCUS_OPTIONS[0]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && profile) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, profile]);

  useEffect(() => {
    if (profile) {
      setFocusArea(COLLAB_FOCUS_OPTIONS[0]);
      setNote('');
      setError('');
    }
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    if (note.trim().length < 10) {
      setError('Add a brief pitch or collaboration note (at least 10 characters).');
      return;
    }
    onSendRequest(profile, focusArea, note.trim());
    setNote('');
    setError('');
  };

  return (
    <AnimatePresence>
      {profile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060A14]/84 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="comm-profile-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]"
          >
            <div
              className="h-[3px] w-full"
              style={{ backgroundColor: profile.accentColor }}
              aria-hidden="true"
            />

            <div className="p-6 sm:p-7">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#F6F4EF]/12 pb-5">
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className="font-display flex h-14 w-14 shrink-0 items-center justify-center text-lg font-extrabold text-[#0B1220]"
                    style={{ backgroundColor: profile.accentColor }}
                    aria-hidden="true"
                  >
                    {profile.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-x-2 text-xs font-semibold">
                      {profile.isDemoData && (
                        <>
                          <span className="font-mono-tabular font-bold text-[#FF8066]">
                            DEMO DATA
                          </span>
                          <span className="text-[#F6F4EF]/30">·</span>
                        </>
                      )}
                      <span className="text-[#C7F36B]">{profile.academicYear}</span>
                      <span className="text-[#F6F4EF]/30">·</span>
                      <span className="text-[#F6F4EF]/65">{profile.city}</span>
                    </p>
                    <h3
                      id="comm-profile-modal-title"
                      className="font-display mt-1 text-xl font-extrabold text-[#F6F4EF] sm:text-2xl"
                    >
                      {profile.fullName}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#F6F4EF]/70">
                      <Building2 className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                      <span className="truncate">{profile.college}</span>
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#F6F4EF]/58">
                      <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#C7F36B]" />
                      <span>{profile.department}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close student profile"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#F6F4EF]/18 text-[#F6F4EF]/80 transition-colors hover:border-[#C7F36B] hover:text-[#C7F36B] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Bio & Open To */}
              <div className="mt-5 space-y-5">
                <p className="text-sm leading-relaxed text-[#F6F4EF]/84">{profile.bio}</p>

                <div className="grid grid-cols-1 gap-4 border-y border-[#F6F4EF]/10 py-4 text-xs sm:grid-cols-2">
                  <div>
                    <p className="font-bold text-[#C7F36B]">Skills</p>
                    <p className="mt-1.5 leading-relaxed text-[#F6F4EF]/85">
                      {profile.skills.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <p className="font-bold text-[#6FA3FF]">Areas of Interest</p>
                    <p className="mt-1.5 leading-relaxed text-[#F6F4EF]/85">
                      {profile.interests.join(' · ')}
                    </p>
                  </div>
                </div>

                {/* Projects */}
                <div>
                  <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#C7F36B]">
                    <FolderGit2 className="h-3.5 w-3.5" />
                    Projects
                  </h4>
                  <div className="mt-2.5 space-y-3">
                    {profile.projects.map((proj) => (
                      <div
                        key={proj.title}
                        className="border border-[#F6F4EF]/10 bg-[#111B2E] p-3.5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="font-display text-sm font-bold text-[#F6F4EF]">
                            {proj.title}
                          </p>
                          <span className="text-[11px] font-medium text-[#6FA3FF]">
                            {proj.role}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#F6F4EF]/72">
                          {proj.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Achievements */}
                <div>
                  <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#6FA3FF]">
                    <Award className="h-3.5 w-3.5" />
                    Achievements
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs text-[#F6F4EF]/82">
                    {profile.achievements.map((ach) => (
                      <li key={ach} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C7F36B]" />
                        <span>{ach}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Collaboration Request Box */}
                <div className="border border-[#F6F4EF]/14 bg-[#111B2E] p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#F6F4EF]">
                        <UserPlus className="h-4 w-4 text-[#C7F36B]" />
                        Collaboration Request
                      </h4>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#F6F4EF]/62">
                        <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                        <span>Open to: {profile.openToCollaborateOn}</span>
                      </p>
                    </div>
                  </div>

                  {existingRequest ? (
                    <div className="mt-4 space-y-3 border-t border-[#F6F4EF]/10 pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <p className="font-semibold text-[#C7F36B]">
                          Request Sent · Status: {existingRequest.status}
                        </p>
                        <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/52">
                          Focus: {existingRequest.focusArea}
                        </span>
                      </div>
                      <p className="border border-[#F6F4EF]/10 bg-[#0B1220] p-3 text-xs leading-relaxed text-[#F6F4EF]/80">
                        "{existingRequest.note}"
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11px] text-[#F6F4EF]/52">
                          Demo request saved locally in this browser for {currentMember.fullName}.
                        </p>
                        <button
                          type="button"
                          onClick={() => onWithdrawRequest(profile.id, profile.fullName)}
                          className="border border-[#FF8066]/55 px-3 py-1.5 text-xs font-semibold text-[#FF8066] transition-colors hover:bg-[#FF8066] hover:text-[#0B1220] cursor-pointer"
                        >
                          Withdraw Request
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3 border-t border-[#F6F4EF]/10 pt-4">
                      <div>
                        <label
                          htmlFor="collab-focus-select"
                          className="block text-xs font-semibold text-[#F6F4EF]/80"
                        >
                          Collaboration Track
                        </label>
                        <select
                          id="collab-focus-select"
                          value={focusArea}
                          onChange={(e) => setFocusArea(e.target.value)}
                          className="mt-1.5 h-10 w-full border border-[#F6F4EF]/18 bg-[#0B1220] px-3 text-xs font-medium text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
                        >
                          {COLLAB_FOCUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt} className="bg-[#0B1220]">
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="collab-pitch-note"
                          className="block text-xs font-semibold text-[#F6F4EF]/80"
                        >
                          Message to {profile.fullName.split(' ')[0]}
                        </label>
                        <textarea
                          id="collab-pitch-note"
                          rows={2}
                          value={note}
                          onChange={(e) => {
                            setNote(e.target.value);
                            setError('');
                          }}
                          placeholder={`Hi ${profile.fullName.split(' ')[0]}, I'm ${currentMember.fullName} from ${currentMember.college} — would love to collaborate on...`}
                          className="mt-1.5 w-full border border-[#F6F4EF]/18 bg-[#0B1220] p-3 text-xs text-[#F6F4EF] placeholder-[#F6F4EF]/38 focus:border-[#C7F36B] focus:outline-none"
                        />
                      </div>

                      {error && (
                        <p role="alert" className="text-xs font-medium text-[#FF8066]">
                          {error}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-[#F6F4EF]/50">
                          Sending as {currentMember.fullName} · {currentMember.college}
                        </span>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 bg-[#C7F36B] px-4 py-2 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Send Collaboration Request</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
