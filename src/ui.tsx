import { useEffect, ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, HTMLMotionProps } from "framer-motion";
export const ease = [0.22, 1, 0.36, 1] as const;
export const Btn = (p: HTMLMotionProps<"button">) => (
  <motion.button type="button" whileHover={p.disabled ? undefined : { y: -3 }} whileTap={p.disabled ? undefined : { scale: 0.97 }} transition={{ type: "spring", stiffness: 260, damping: 24 }} {...p} />
);
export function Modal({ children, close }: { children: ReactNode; close?: () => void }) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === "Escape") close?.(); };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  });
  return createPortal(
    <motion.div className="veil" role="dialog" aria-modal="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <motion.div className="glass" initial={{ y: 24, scale: 0.96 }} animate={{ y: 0, scale: 1 }} transition={{ duration: 0.45, ease }}>{children}</motion.div>
    </motion.div>, document.body);
}
