import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const SCRAMBLE_GLYPHS = '01/\\#_*<>';

// oxlint-disable-next-line react/only-export-components
export const BRAILLE_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

function subscribeReducedMotion(callback) {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', callback);
    return () => mediaQuery.removeEventListener('change', callback);
  }
  mediaQuery.addListener(callback);
  return () => mediaQuery.removeListener(callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

// oxlint-disable-next-line react/only-export-components
export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
}

function useInViewOnce(ref, rootMargin = '0px 0px -40px 0px') {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (inView) return undefined;
    const node = ref.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      const id = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1, rootMargin },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [inView, ref, rootMargin]);

  return inView;
}

export function CliSpinner({ active = true, className = '' }) {
  const reducedMotion = usePrefersReducedMotion();
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    if (!active || reducedMotion) return undefined;

    const id = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % BRAILLE_FRAMES.length);
    }, 70);

    return () => window.clearInterval(id);
  }, [active, reducedMotion]);

  if (!active) return null;

  const glyph = reducedMotion ? BRAILLE_FRAMES[0] : BRAILLE_FRAMES[frameIndex];

  return (
    <span
      aria-hidden="true"
      className={`inline-block w-[1ch] text-center font-mono select-none text-emerald-600 dark:text-emerald-400 print:hidden ${className}`}
    >
      {glyph}
    </span>
  );
}

export function TypewriterText({
  text = '',
  speed = 22,
  start = true,
  showCursor = false,
  onDone,
  className = '',
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [progress, setProgress] = useState({ text, count: 0 });
  const onDoneRef = useRef(onDone);
  const doneKeyRef = useRef(null);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  const count = progress.text === text ? Math.min(progress.count, text.length) : 0;
  const isComplete = reducedMotion || text.length === 0 || count >= text.length;
  const shouldType = start && !isComplete;

  useEffect(() => {
    if (!start) return undefined;

    if (isComplete) {
      if (doneKeyRef.current !== text) {
        const id = window.setTimeout(() => {
          if (doneKeyRef.current !== text) {
            doneKeyRef.current = text;
            onDoneRef.current?.();
          }
        }, 0);
        return () => window.clearTimeout(id);
      }
      return undefined;
    }

    if (!shouldType) return undefined;

    const stepMs = Math.max(8, speed);
    let current = 0;
    const id = window.setInterval(() => {
      current += 1;
      setProgress({ text, count: current });
      if (current >= text.length) {
        window.clearInterval(id);
        if (doneKeyRef.current !== text) {
          doneKeyRef.current = text;
          onDoneRef.current?.();
        }
      }
    }, stepMs);

    return () => window.clearInterval(id);
  }, [start, isComplete, shouldType, text, speed]);

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  const visibleText = start ? text.slice(0, count) : '';

  return (
    <span className={`relative inline-block align-baseline ${className}`}>
      <span aria-hidden="true" className="invisible select-none print:visible print:select-auto">
        {text}
      </span>
      <span className="sr-only print:hidden">{text}</span>
      <span aria-hidden="true" className="absolute inset-0 print:hidden">
        {visibleText}
        {showCursor && start && !isComplete && (
          <span className="cli-cursor ml-[1px]" aria-hidden="true" />
        )}
      </span>
    </span>
  );
}

export function CliCommandHeader({
  prompt = 'rawinference-cmd@portfolio:~$',
  command = '',
  speed = 22,
  spinnerMs = 280,
  onComplete,
  className = '',
}) {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef(null);
  const inView = useInViewOnce(containerRef);
  const [typedState, setTypedState] = useState({ command, count: 0 });
  const [phaseState, setPhaseState] = useState({ command, phase: 'idle' });
  const onCompleteRef = useRef(onComplete);
  const completedKeyRef = useRef(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const currentCount =
    typedState.command === command ? Math.min(typedState.count, command.length) : 0;
  const phase = reducedMotion
    ? 'done'
    : phaseState.command === command
      ? phaseState.phase
      : 'idle';

  const shouldTypeCommand = !reducedMotion && inView && phase !== 'spinning' && phase !== 'done';

  // Phase 1: type command once visible
  useEffect(() => {
    if (reducedMotion) {
      if (inView && completedKeyRef.current !== command) {
        const id = window.setTimeout(() => {
          if (completedKeyRef.current !== command) {
            completedKeyRef.current = command;
            onCompleteRef.current?.();
          }
        }, 0);
        return () => window.clearTimeout(id);
      }
      return undefined;
    }

    if (!shouldTypeCommand) return undefined;

    const stepMs = Math.max(8, speed);
    let current = 0;

    const id = window.setInterval(() => {
      if (command.length === 0) {
        window.clearInterval(id);
        setPhaseState({ command, phase: 'spinning' });
        return;
      }

      current += 1;
      setTypedState({ command, count: current });
      if (current === 1) {
        setPhaseState({ command, phase: 'typing' });
      }

      if (current >= command.length) {
        window.clearInterval(id);
        setPhaseState({ command, phase: 'spinning' });
      }
    }, stepMs);

    return () => window.clearInterval(id);
  }, [reducedMotion, inView, command, speed, shouldTypeCommand]);

  // Phase 2 -> Phase 3: brief spinner then [ OK ]
  useEffect(() => {
    if (reducedMotion || phase !== 'spinning') return undefined;

    const id = window.setTimeout(() => {
      setPhaseState({ command, phase: 'done' });
      if (completedKeyRef.current !== command) {
        completedKeyRef.current = command;
        onCompleteRef.current?.();
      }
    }, Math.max(0, spinnerMs));

    return () => window.clearTimeout(id);
  }, [reducedMotion, phase, command, spinnerMs]);

  const visibleCommand =
    reducedMotion || phase === 'spinning' || phase === 'done'
      ? command
      : command.slice(0, currentCount);

  return (
    <div
      ref={containerRef}
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs sm:text-sm ${className}`}
    >
      <span className="shrink-0 select-none font-medium text-emerald-600 dark:text-emerald-400">
        {prompt}
      </span>

      <span className="relative min-w-0 break-all font-medium text-slate-900 dark:text-slate-100">
        <span aria-hidden="true" className="invisible select-none print:visible print:select-auto">
          {command}
        </span>
        <span className="sr-only print:hidden">{command}</span>
        <span aria-hidden="true" className="absolute inset-0 print:hidden">
          {visibleCommand}
          {(phase === 'typing' || (phase === 'idle' && inView)) && (
            <span className="cli-cursor ml-[1px]" aria-hidden="true" />
          )}
        </span>
      </span>

      <span className="ml-auto inline-flex min-w-[4.5ch] shrink-0 items-center justify-end font-mono text-[11px] tabular-nums">
        {phase === 'spinning' && (
          <CliSpinner active className="text-xs" />
        )}
        {phase === 'done' && (
          <span className="font-semibold tracking-tight text-emerald-600 dark:text-emerald-400">
            [ OK ]
          </span>
        )}
        {phase !== 'done' && (
          <span className="hidden font-semibold tracking-tight text-emerald-600 print:inline">
            [ OK ]
          </span>
        )}
      </span>
    </div>
  );
}

function buildBarString(percent, width) {
  const safeWidth = Math.max(1, Math.round(width));
  const clamped = Math.min(100, Math.max(0, percent));
  const filled = Math.round((clamped / 100) * safeWidth);
  return `${'█'.repeat(filled)}${'░'.repeat(safeWidth - filled)}`;
}

export function AsciiProgressBar({
  value = 80,
  width = 10,
  duration = 550,
  label,
  showPercent = true,
  start = true,
  className = '',
}) {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef(null);
  const inView = useInViewOnce(containerRef);
  const target = Math.min(100, Math.max(0, Number(value) || 0));
  const [animValue, setAnimValue] = useState({ target, current: 0 });

  const shouldAnimate = start && inView && !reducedMotion;

  useEffect(() => {
    if (!shouldAnimate) return undefined;

    const totalMs = Math.max(80, duration);
    let rafId = 0;
    let startTime = null;

    const tick = (timestamp) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const t = Math.min(1, elapsed / totalMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = target * eased;

      setAnimValue({ target, current: next });

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [shouldAnimate, target, duration]);

  const currentVal = reducedMotion
    ? target
    : animValue.target === target
      ? animValue.current
      : 0;

  const displayPercent = Math.round(currentVal);
  const finalPercent = Math.round(target);
  const bar = buildBarString(currentVal, width);
  const finalBar = buildBarString(target, width);

  return (
    <span
      ref={containerRef}
      className={`inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs tabular-nums ${className}`}
    >
      {label ? (
        <span className="text-slate-600 dark:text-slate-400">{label}</span>
      ) : null}
      <span
        className="text-emerald-600 dark:text-emerald-400 print:hidden"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={displayPercent}
        aria-label={label || undefined}
      >
        [{bar}]
      </span>
      <span className="hidden text-emerald-600 print:inline" aria-hidden="true">
        [{finalBar}]
      </span>
      {showPercent ? (
        <>
          <span className="inline-block w-[4ch] text-right text-slate-700 dark:text-slate-300 print:hidden">
            {displayPercent}%
          </span>
          <span className="hidden w-[4ch] text-right text-slate-700 print:inline-block">
            {finalPercent}%
          </span>
        </>
      ) : null}
    </span>
  );
}

function getScrambledFrame(text, revealedCount, frameSeed) {
  let out = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (i < revealedCount || /\s/.test(ch)) {
      out += ch;
    } else {
      const idx = (frameSeed * 7 + i * 13) % SCRAMBLE_GLYPHS.length;
      out += SCRAMBLE_GLYPHS[idx];
    }
  }
  return out;
}

export function ScrambleText({
  text = '',
  duration = 480,
  start = true,
  className = '',
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [frame, setFrame] = useState({ text, output: '' });

  useEffect(() => {
    if (!start || reducedMotion || text.length === 0) return undefined;

    const totalMs = Math.max(80, duration);
    let rafId = 0;
    let startTime = null;
    let seed = 0;

    const tick = (timestamp) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / totalMs);
      const revealedCount = Math.floor(progress * text.length);
      seed += 1;

      if (progress >= 1) {
        setFrame({ text, output: text });
        return;
      }

      setFrame({ text, output: getScrambledFrame(text, revealedCount, seed) });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [start, reducedMotion, text, duration]);

  if (reducedMotion || text.length === 0) {
    return <span className={className}>{text}</span>;
  }

  const displayed =
    frame.text === text && frame.output ? frame.output : text;

  return (
    <span className={`font-mono ${className}`}>
      <span className="sr-only print:not-sr-only">{text}</span>
      <span aria-hidden="true" className="print:hidden">
        {displayed}
      </span>
    </span>
  );
}
