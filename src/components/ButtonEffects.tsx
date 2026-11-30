import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function ButtonEffects() {
  const reduced = useReducedMotion();
  const sequence = useRef(0);
  const [ripples, setRipples] = useState<
    {
      id: number;
      left: number;
      top: number;
      width: number;
      height: number;
      radius: string;
      color: string;
      x: number;
      y: number;
      size: number;
    }[]
  >([]);
  useEffect(() => {
    if (reduced) return;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    function add(target: EventTarget | null, point?: { clientX: number; clientY: number }) {
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLButtonElement>(
        'button.button,button.category,button.icon-button,.control-list button',
      );
      if (!button || button.disabled) return;
      const rect = button.getBoundingClientRect();
      const style = getComputedStyle(button);
      const id = ++sequence.current;
      setRipples((current) => [
        ...current.slice(-5),
        {
          id,
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          radius: style.borderRadius,
          color: style.color,
          x: point ? point.clientX - rect.left : rect.width / 2,
          y: point ? point.clientY - rect.top : rect.height / 2,
          size: Math.hypot(rect.width, rect.height) * 2,
        },
      ]);
      const timer = setTimeout(() => {
        setRipples((current) => current.filter((r) => r.id !== id));
        timers.delete(timer);
      }, 600);
      timers.add(timer);
    }
    const pointer = (event: PointerEvent) => {
      if (event.button === 0) add(event.target, event);
    };
    const keyboard = (event: KeyboardEvent) => {
      if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) add(event.target);
    };
    document.addEventListener('pointerdown', pointer);
    document.addEventListener('keydown', keyboard);
    return () => {
      document.removeEventListener('pointerdown', pointer);
      document.removeEventListener('keydown', keyboard);
      timers.forEach(clearTimeout);
    };
  }, [reduced]);
  if (reduced) return null;
  return ripples.map((r) =>
    createPortal(
      <div
        className="button-ripple-surface"
        style={{
          left: r.left,
          top: r.top,
          width: r.width,
          height: r.height,
          borderRadius: r.radius,
          color: r.color,
        }}
        aria-hidden="true"
      >
        <motion.span
          aria-hidden="true"
          className="button-ink-ripple"
          initial={{ scale: 0, opacity: 0.24 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
            marginLeft: -r.size / 2,
            marginTop: -r.size / 2,
          }}
        />
      </div>,
      document.body,
      String(r.id),
    ),
  );
}
