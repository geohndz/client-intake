"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export function SaveToast({ visible }: { visible: boolean }) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          role="status"
          aria-live="polite"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-5"
        >
          <p className="rounded-[var(--bk-radius-pill)] bg-[var(--bk-ink)] px-5 py-3 text-[13px] font-semibold text-white">
            Saved as you go
          </p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
