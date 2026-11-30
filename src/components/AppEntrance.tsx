import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { BrandMark } from './BrandMark';

export function AppEntrance({ onComplete }: { onComplete: () => void }) {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const finish = () => {
      setVisible(false);
      onComplete();
    };
    const timer = window.setTimeout(finish, reducedMotion ? 0 : 1150);
    window.addEventListener('pointerdown', finish, { once: true });
    window.addEventListener('keydown', finish, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', finish);
      window.removeEventListener('keydown', finish);
    };
  }, [reducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && !reducedMotion && (
        <motion.div
          className="app-entrance"
          aria-hidden="true"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <motion.div
            className="entrance-brand"
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ scale: 1.06, y: -8 }}
            transition={{ type: 'spring', stiffness: 190, damping: 24 }}
          >
            <div className="entrance-mark">
              <BrandMark />
            </div>
            <span className="entrance-wordmark">
              bolpatra<span>.</span>
            </span>
            <span className="entrance-caption">A little voice. A lasting impression.</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
