import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export function EditorialCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string>('');
  const [isInteractive, setIsInteractive] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const smoothX = useSpring(mouseX, { stiffness: 520, damping: 38, mass: 0.45 });
  const smoothY = useSpring(mouseY, { stiffness: 520, damping: 38, mass: 0.45 });

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };

    evaluate();
    finePointer.addEventListener('change', evaluate);
    reducedMotion.addEventListener('change', evaluate);
    return () => {
      finePointer.removeEventListener('change', evaluate);
      reducedMotion.removeEventListener('change', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const labeledEl = target.closest<HTMLElement>('[data-cursor]');
      if (labeledEl) {
        setCursorLabel(labeledEl.dataset.cursor ?? '');
        setIsInteractive(true);
        return;
      }

      const clickable = target.closest('a, button, input, textarea, select, [role="button"]');
      setCursorLabel('');
      setIsInteractive(Boolean(clickable));
    };

    const handleLeave = () => {
      setVisible(false);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled, visible, mouseX, mouseY]);

  if (!enabled || !visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
        }}
        className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2"
      >
        {cursorLabel ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="flex items-center gap-1.5 border border-[#0B1220] bg-[#C7F36B] px-2.5 py-1 font-mono-tabular text-[10px] font-semibold tracking-wider text-[#0B1220] uppercase shadow-sm"
          >
            <span>{cursorLabel}</span>
          </motion.div>
        ) : (
          <motion.div
            animate={{
              width: isInteractive ? 26 : 12,
              height: isInteractive ? 26 : 12,
              opacity: isInteractive ? 0.9 : 0.45,
            }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-full border border-[#375CFF] bg-[#375CFF]/10"
          />
        )}
      </motion.div>
    </div>
  );
}
