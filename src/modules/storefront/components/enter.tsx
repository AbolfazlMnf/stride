"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export function Enter({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return <motion.div initial={false} whileInView={reduceMotion ? undefined : { y: [5, 0] }}
    viewport={{ once: true }} transition={{ duration: 0.28 }}>{children}</motion.div>;
}
