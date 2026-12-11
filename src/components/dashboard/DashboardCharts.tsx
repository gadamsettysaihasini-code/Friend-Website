import { motion } from 'motion/react';
import type { DashboardSkillItem } from '../../services/storageService';

interface ProfileRingProps {
  percent: number;
  size?: number;
}

export function ProfileCompletionRing({ percent, size = 84 }: ProfileRingProps) {
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={`Profile completion ${clamped} percent`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(246,244,239,0.12)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={clamped === 100 ? '#C7F36B' : '#375CFF'}
          strokeWidth={strokeWidth}
          strokeLinecap="butt"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <span className="font-mono-tabular absolute text-base font-bold text-[#F6F4EF]">
        {clamped}%
      </span>
    </div>
  );
}

interface WeeklyVelocityChartProps {
  totalSkillSessions: number;
  eventsCount: number;
  initiativesCount: number;
}

export function LearningVelocityChart({
  totalSkillSessions,
  eventsCount,
  initiativesCount,
}: WeeklyVelocityChartProps) {
  const currentWeekScore = Math.min(
    100,
    Math.max(24, totalSkillSessions * 6 + eventsCount * 12 + initiativesCount * 10)
  );

  const weeks = [
    { label: 'W1', value: 28 },
    { label: 'W2', value: 42 },
    { label: 'W3', value: 36 },
    { label: 'W4', value: 58 },
    { label: 'W5', value: 64 },
    { label: 'This Week', value: currentWeekScore, current: true },
  ];

  const maxVal = 100;
  const chartHeight = 160;

  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-2 sm:gap-4" style={{ height: chartHeight + 36 }}>
        {weeks.map((wk, idx) => {
          const barHeight = Math.max(12, Math.round((wk.value / maxVal) * chartHeight));
          return (
            <div key={wk.label} className="flex flex-1 flex-col items-center justify-end gap-2">
              <span className="font-mono-tabular text-[11px] font-medium text-[#F6F4EF]/65">
                {wk.value}
              </span>
              <div className="relative flex w-full max-w-[44px] items-end bg-[#F6F4EF]/[0.05]" style={{ height: chartHeight }}>
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{ height: barHeight, transformOrigin: 'bottom' }}
                  className={`w-full ${
                    wk.current ? 'bg-[#C7F36B]' : 'bg-[#375CFF]/80 hover:bg-[#375CFF]'
                  } transition-colors`}
                />
              </div>
              <span
                className={`font-mono-tabular text-[11px] whitespace-nowrap ${
                  wk.current ? 'font-semibold text-[#C7F36B]' : 'text-[#F6F4EF]/55'
                }`}
              >
                {wk.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface SkillDistributionBarsProps {
  skills: DashboardSkillItem[];
}

export function SkillDistributionBars({ skills }: SkillDistributionBarsProps) {
  return (
    <div className="space-y-4">
      {skills.map((skill) => {
        const pct = Math.min(
          100,
          Math.round((skill.sessionsCompleted / Math.max(1, skill.targetSessions)) * 100)
        );
        return (
          <div key={skill.id} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-xs">
              <span className="font-medium text-[#F6F4EF] truncate">{skill.name}</span>
              <span className="font-mono-tabular shrink-0 text-[#F6F4EF]/65">
                {skill.sessionsCompleted}/{skill.targetSessions} · {pct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden bg-[#F6F4EF]/10">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: pct / 100 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left' }}
                className={`h-full w-full ${pct >= 100 ? 'bg-[#C7F36B]' : 'bg-[#375CFF]'}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
