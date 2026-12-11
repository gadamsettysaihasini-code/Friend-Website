import { useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import {
  ACADEMIC_YEAR_OPTIONS,
  PROFILE_INTEREST_OPTIONS,
} from '../../data/dashboardData';
import type { MemberProfile } from '../../services/storageService';
import { ProfileCompletionRing } from './DashboardCharts';

interface DashboardProfileTabProps {
  member: MemberProfile;
  profileCompletion: {
    percent: number;
    missingFields: string[];
  };
  onSaveProfile: (updated: MemberProfile) => void;
}

export function DashboardProfileTab({
  member,
  profileCompletion,
  onSaveProfile,
}: DashboardProfileTabProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(member.fullName);
  const [email, setEmail] = useState(member.email);
  const [college, setCollege] = useState(member.college);
  const [department, setDepartment] = useState(member.department);
  const [academicYear, setAcademicYear] = useState(member.academicYear);
  const [areasOfInterest, setAreasOfInterest] = useState<string[]>(member.areasOfInterest);
  const [bio, setBio] = useState(member.bio);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedNotice, setSavedNotice] = useState(false);

  const startEditing = () => {
    setFullName(member.fullName);
    setEmail(member.email);
    setCollege(member.college);
    setDepartment(member.department);
    setAcademicYear(member.academicYear);
    setAreasOfInterest(member.areasOfInterest);
    setBio(member.bio);
    setErrors({});
    setIsEditing(true);
  };

  const toggleInterest = (item: string) => {
    setErrors((prev) => {
      if (!prev.areasOfInterest) return prev;
      const next = { ...prev };
      delete next.areasOfInterest;
      return next;
    });
    setAreasOfInterest((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (college.trim().length < 2) {
      nextErrors.college = 'Please enter your college or university.';
    }
    if (department.trim().length < 2) {
      nextErrors.department = 'Please enter your course or department.';
    }
    if (!academicYear) {
      nextErrors.academicYear = 'Please select your academic year.';
    }
    if (areasOfInterest.length === 0) {
      nextErrors.areasOfInterest = 'Select at least one area of interest.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSaveProfile({
      ...member,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      college: college.trim(),
      department: department.trim(),
      academicYear,
      areasOfInterest,
      bio: bio.trim(),
    });
    setIsEditing(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3200);
  };

  const initials = member.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'ST';

  return (
    <div className="space-y-6">
      {/* Profile Identity Header */}
      <div className="flex flex-col gap-6 border border-[#F6F4EF]/12 bg-[#111B2E] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="font-display flex h-16 w-16 shrink-0 items-center justify-center bg-[#C7F36B] text-xl font-extrabold text-[#0B1220]">
            {initials}
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold text-[#F6F4EF] truncate">
              {member.fullName}
            </h2>
            <p className="mt-0.5 text-sm text-[#F6F4EF]/72">
              {member.college} · {member.department}
            </p>
            <p className="mt-0.5 text-xs text-[#F6F4EF]/52">
              {member.academicYear} · {member.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <ProfileCompletionRing percent={profileCompletion.percent} size={74} />
          {!isEditing && (
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex items-center gap-2 bg-[#C7F36B] px-4 py-2.5 text-xs font-bold text-[#0B1220] transition-colors hover:bg-[#375CFF] hover:text-[#F6F4EF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2 border border-[#C7F36B]/45 bg-[#C7F36B]/10 px-4 py-3 text-xs font-medium text-[#C7F36B]"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span>Profile updated and saved locally in your browser.</span>
        </div>
      )}

      {/* Read View or Edit Form */}
      {isEditing ? (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 border border-[#F6F4EF]/12 bg-[#111B2E] p-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[#F6F4EF]/10 pb-4">
            <h3 className="font-display text-lg font-bold text-[#F6F4EF]">
              Edit Student Profile
            </h3>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="inline-flex items-center gap-1 text-xs text-[#F6F4EF]/65 hover:text-[#F6F4EF] cursor-pointer"
            >
              <X className="h-4 w-4" />
              <span>Cancel</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold text-[#F6F4EF]/80">
                Student Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] px-3.5 text-sm text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
              />
              {errors.fullName && (
                <p role="alert" className="mt-1 text-xs text-[#FF8066]">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="prof-email" className="block text-xs font-semibold text-[#F6F4EF]/80">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] px-3.5 text-sm text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-xs text-[#FF8066]">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="prof-college" className="block text-xs font-semibold text-[#F6F4EF]/80">
                College / University
              </label>
              <input
                id="prof-college"
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] px-3.5 text-sm text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
              />
              {errors.college && (
                <p role="alert" className="mt-1 text-xs text-[#FF8066]">
                  {errors.college}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="prof-dept" className="block text-xs font-semibold text-[#F6F4EF]/80">
                Course / Department
              </label>
              <input
                id="prof-dept"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] px-3.5 text-sm text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
              />
              {errors.department && (
                <p role="alert" className="mt-1 text-xs text-[#FF8066]">
                  {errors.department}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="prof-year" className="block text-xs font-semibold text-[#F6F4EF]/80">
              Academic Year
            </label>
            <select
              id="prof-year"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="mt-1.5 h-11 w-full border border-[#F6F4EF]/18 bg-[#0B1220] px-3.5 text-sm text-[#F6F4EF] focus:border-[#C7F36B] focus:outline-none"
            >
              {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                <option key={yr} value={yr} className="bg-[#0B1220]">
                  {yr}
                </option>
              ))}
            </select>
            {errors.academicYear && (
              <p role="alert" className="mt-1 text-xs text-[#FF8066]">
                {errors.academicYear}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="prof-bio" className="block text-xs font-semibold text-[#F6F4EF]/80">
              Short Student Bio (Optional — completes 100% profile)
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share what you are learning, building, or exploring this semester..."
              className="mt-1.5 w-full border border-[#F6F4EF]/18 bg-[#0B1220] p-3.5 text-sm text-[#F6F4EF] placeholder-[#F6F4EF]/35 focus:border-[#C7F36B] focus:outline-none"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-[#F6F4EF]/80">Areas of Interest</p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {PROFILE_INTEREST_OPTIONS.map((item) => {
                const active = areasOfInterest.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleInterest(item)}
                    className={`flex items-center justify-between gap-2 border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#C7F36B] bg-[#C7F36B]/14 text-[#F6F4EF]'
                        : 'border-[#F6F4EF]/16 bg-[#0B1220] text-[#F6F4EF]/70 hover:border-[#375CFF]'
                    }`}
                  >
                    <span className="truncate">{item}</span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#C7F36B]" />}
                  </button>
                );
              })}
            </div>
            {errors.areasOfInterest && (
              <p role="alert" className="mt-1.5 text-xs text-[#FF8066]">
                {errors.areasOfInterest}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#F6F4EF]/10 pt-4">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="border border-[#F6F4EF]/20 px-4 py-2.5 text-xs font-semibold text-[#F6F4EF]/80 hover:text-[#F6F4EF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-[#C7F36B] px-5 py-2.5 text-xs font-bold text-[#0B1220] hover:bg-[#375CFF] hover:text-[#F6F4EF] cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      ) : (
        <div className="border border-[#F6F4EF]/12 bg-[#111B2E] p-6">
          <h3 className="font-display border-b border-[#F6F4EF]/10 pb-4 text-lg font-bold text-[#F6F4EF]">
            Academic & Member Details
          </h3>

          <dl className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: 'Student Name', value: member.fullName },
              { label: 'Email Address', value: member.email },
              { label: 'College / University', value: member.college },
              { label: 'Course / Department', value: member.department },
              { label: 'Academic Year', value: member.academicYear },
              {
                label: 'Areas of Interest',
                value: member.areasOfInterest.join(' · '),
              },
            ].map((row) => (
              <div key={row.label}>
                <dt className="text-xs text-[#F6F4EF]/52">{row.label}</dt>
                <dd className="mt-1 text-sm font-medium text-[#F6F4EF]">{row.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 border-t border-[#F6F4EF]/10 pt-5">
            <p className="text-xs text-[#F6F4EF]/52">Student Bio</p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#F6F4EF]/80">
              {member.bio ||
                'No bio added yet. Click "Edit Profile" above to add a short introduction and reach 100% profile completion.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
