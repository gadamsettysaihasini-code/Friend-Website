import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Building2,
  Check,
  FolderGit2,
  GraduationCap,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { CommunityStudentProfile } from '../../data/communityHubData';
import type { CollaborationRequestRecord } from '../../services/storageService';

interface CollaboratorsDirectoryProps {
  profiles: CommunityStudentProfile[];
  collaborationRequests: CollaborationRequestRecord[];
  onOpenProfile: (profile: CommunityStudentProfile) => void;
  onQuickSendRequest: (profile: CommunityStudentProfile) => void;
  onWithdrawRequest: (targetStudentId: string, targetStudentName: string) => void;
}

export function CollaboratorsDirectory({
  profiles,
  collaborationRequests,
  onOpenProfile,
  onQuickSendRequest,
  onWithdrawRequest,
}: CollaboratorsDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [selectedCollege, setSelectedCollege] = useState('All');
  const [selectedInterest, setSelectedInterest] = useState('All');
  const [requestsOnly, setRequestsOnly] = useState(false);

  const requestByTargetId = useMemo(() => {
    const map = new Map<string, CollaborationRequestRecord>();
    for (const req of collaborationRequests) {
      map.set(req.targetStudentId, req);
    }
    return map;
  }, [collaborationRequests]);

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(profiles.map((p) => p.department))).sort()],
    [profiles]
  );

  const colleges = useMemo(
    () => ['All', ...Array.from(new Set(profiles.map((p) => p.college))).sort()],
    [profiles]
  );

  const interests = useMemo(() => {
    const set = new Set<string>();
    for (const p of profiles) {
      for (const i of p.interests) set.add(i);
    }
    return ['All', ...Array.from(set).sort()];
  }, [profiles]);

  const filteredProfiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return profiles.filter((p) => {
      if (selectedDepartment !== 'All' && p.department !== selectedDepartment) return false;
      if (selectedCollege !== 'All' && p.college !== selectedCollege) return false;
      if (selectedInterest !== 'All' && !p.interests.includes(selectedInterest)) return false;
      if (requestsOnly && !requestByTargetId.has(p.id)) return false;
      if (!q) return true;
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.college.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.skills.some((s) => s.toLowerCase().includes(q)) ||
        p.interests.some((i) => i.toLowerCase().includes(q)) ||
        p.projects.some((pr) => pr.title.toLowerCase().includes(q))
      );
    });
  }, [
    profiles,
    requestByTargetId,
    requestsOnly,
    searchQuery,
    selectedCollege,
    selectedDepartment,
    selectedInterest,
  ]);

  const hasFilters =
    searchQuery.trim().length > 0 ||
    selectedDepartment !== 'All' ||
    selectedCollege !== 'All' ||
    selectedInterest !== 'All' ||
    requestsOnly;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedDepartment('All');
    setSelectedCollege('All');
    setSelectedInterest('All');
    setRequestsOnly(false);
  };

  return (
    <div className="space-y-6">
      {/* Discovery Search & Multi-Attribute Filters */}
      <section className="border border-[#F6F4EF]/12 bg-[#111B2E] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#FF8066]">
              DEMO DATA · Cross-Campus Student Discovery
            </p>
            <h3 className="font-display mt-0.5 text-lg font-extrabold text-[#F6F4EF]">
              Find Collaborators
            </h3>
            <p className="mt-1 text-xs text-[#F6F4EF]/65">
              Search Indian college students by skills, department, college, or areas of interest and send collaboration requests.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setRequestsOnly((prev) => !prev)}
            aria-pressed={requestsOnly}
            className={`inline-flex h-10 shrink-0 items-center gap-2 border px-3.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              requestsOnly
                ? 'border-[#C7F36B] bg-[#C7F36B] text-[#0B1220]'
                : 'border-[#F6F4EF]/18 bg-[#0B1220] text-[#F6F4EF]/85 hover:border-[#C7F36B] hover:text-[#C7F36B]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Sent Requests ({collaborationRequests.length})</span>
          </button>
        </div>

        {/* Search Input + Department & College Selects */}
        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F6F4EF]/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill (React, Figma, Python), name, city..."
              aria-label="Search student collaborators"
              className="h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] pr-9 pl-10 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/42 transition-colors focus:border-[#C7F36B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear collaborator search"
                className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#F6F4EF]/55 hover:text-[#C7F36B] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="lg:col-span-4">
            <select
              aria-label="Filter collaborators by department"
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] px-3 text-xs font-semibold text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none cursor-pointer"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept} className="bg-[#0B1220] text-[#F6F4EF]">
                  {dept === 'All' ? 'Department: All' : dept}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter collaborators by college"
              value={selectedCollege}
              onChange={(e) => setSelectedCollege(e.target.value)}
              className="h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] px-3 text-xs font-semibold text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none cursor-pointer"
            >
              {colleges.map((col) => (
                <option key={col} value={col} className="bg-[#0B1220] text-[#F6F4EF]">
                  {col === 'All' ? 'College: All' : col}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Areas of Interest Filter Strip */}
        <div
          className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#F6F4EF]/10 pt-3.5"
          role="tablist"
          aria-label="Filter collaborators by area of interest"
        >
          {interests.map((interest) => {
            const active = selectedInterest === interest;
            return (
              <button
                key={interest}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedInterest(interest)}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#375CFF] text-[#F6F4EF]'
                    : 'border border-[#F6F4EF]/14 bg-[#0B1220]/80 text-[#F6F4EF]/75 hover:border-[#C7F36B]/60 hover:text-[#F6F4EF]'
                }`}
              >
                {interest === 'All' ? 'All Interests' : interest}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#F6F4EF]/58">
          <p>
            Showing{' '}
            <span className="font-mono-tabular font-semibold text-[#F6F4EF]">
              {filteredProfiles.length}
            </span>{' '}
            of{' '}
            <span className="font-mono-tabular text-[#F6F4EF]">{profiles.length}</span> demo
            student profiles · DEMO DATA
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[#C7F36B] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Profile Cards Grid or Empty State */}
      {filteredProfiles.length === 0 ? (
        <div className="border border-[#F6F4EF]/12 bg-[#111B2E] px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#F6F4EF]/16 bg-[#0B1220] text-[#C7F36B]">
            <Users className="h-5 w-5" />
          </div>
          <h4 className="font-display mt-4 text-lg font-bold text-[#F6F4EF]">
            No matching student collaborators found
          </h4>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#F6F4EF]/65">
            {requestsOnly
              ? 'You have not sent any collaboration requests yet. Explore student builders below to send your first invite.'
              : 'Try broadening your skill keyword, department, college, or interest selection.'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center justify-center bg-[#C7F36B] px-5 py-2.5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
          >
            Reset Collaborator Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredProfiles.map((student) => {
            const sentReq = requestByTargetId.get(student.id);
            return (
              <motion.article
                layout
                key={student.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                role="button"
                tabIndex={0}
                onClick={() => onOpenProfile(student)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenProfile(student);
                  }
                }}
                aria-label={`View profile for ${student.fullName}`}
                className="group flex flex-col justify-between border border-[#F6F4EF]/12 bg-[#111B2E] text-left transition-colors hover:border-[#C7F36B]/55 hover:bg-[#142038] focus-visible:border-[#C7F36B] focus-visible:outline-none cursor-pointer"
              >
                <div
                  className="h-[2px] w-full opacity-80 group-hover:opacity-100"
                  style={{ backgroundColor: student.accentColor }}
                  aria-hidden="true"
                />

                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    {/* Top Row: Monogram + Identity */}
                    <div className="flex items-start gap-3.5">
                      <div
                        className="font-display flex h-12 w-12 shrink-0 items-center justify-center text-sm font-extrabold text-[#0B1220]"
                        style={{ backgroundColor: student.accentColor }}
                        aria-hidden="true"
                      >
                        {student.initials}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-x-2 text-[11px] font-semibold">
                          <span className="font-mono-tabular font-bold text-[#FF8066]">
                            DEMO DATA
                          </span>
                          <span className="text-[#F6F4EF]/30">·</span>
                          <span className="text-[#C7F36B]">{student.academicYear}</span>
                        </p>
                        <h4 className="font-display mt-0.5 text-lg font-bold text-[#F6F4EF] transition-colors group-hover:text-[#C7F36B]">
                          {student.fullName}
                        </h4>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#F6F4EF]/68">
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                          <span className="truncate">{student.college}</span>
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#F6F4EF]/56">
                          <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#C7F36B]" />
                          <span className="truncate">{student.department}</span>
                        </p>
                      </div>
                    </div>

                    {/* Skills & Interests */}
                    <div className="mt-4 space-y-2 border-t border-[#F6F4EF]/10 pt-3.5 text-xs">
                      <p className="text-[#F6F4EF]/85">
                        <span className="font-semibold text-[#C7F36B]">Skills: </span>
                        {student.skills.join(' · ')}
                      </p>
                      <p className="text-[#F6F4EF]/75">
                        <span className="font-semibold text-[#6FA3FF]">Interests: </span>
                        {student.interests.join(' · ')}
                      </p>
                    </div>

                    {/* Featured Project & Achievement */}
                    <div className="mt-3.5 space-y-1.5 border-t border-[#F6F4EF]/10 pt-3 text-xs text-[#F6F4EF]/72">
                      {student.projects[0] && (
                        <p className="flex items-start gap-1.5">
                          <FolderGit2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#375CFF]" />
                          <span>
                            <strong className="text-[#F6F4EF]">{student.projects[0].title}</strong>{' '}
                            — {student.projects[0].role}
                          </span>
                        </p>
                      )}
                      {student.achievements[0] && (
                        <p className="flex items-start gap-1.5">
                          <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C7F36B]" />
                          <span>{student.achievements[0]}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#F6F4EF]/10 pt-4">
                    <span className="text-xs font-semibold text-[#F6F4EF]/80 underline decoration-[#375CFF] underline-offset-4 transition-colors group-hover:text-[#C7F36B]">
                      View Profile
                    </span>

                    {sentReq ? (
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C7F36B]">
                          <Check className="h-3.5 w-3.5" />
                          Request Pending
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onWithdrawRequest(student.id, student.fullName);
                          }}
                          className="border border-[#FF8066]/50 px-2.5 py-1.5 text-xs font-semibold text-[#FF8066] transition-colors hover:bg-[#FF8066] hover:text-[#0B1220] whitespace-nowrap cursor-pointer"
                        >
                          Withdraw
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickSendRequest(student);
                        }}
                        className="inline-flex items-center gap-1.5 bg-[#C7F36B] px-3.5 py-2 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Request Collaboration</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
