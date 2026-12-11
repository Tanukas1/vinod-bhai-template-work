'use client';

import { motion } from 'framer-motion';
import { LUXURY_EASE } from '@/components/ui/MotionPrimitives';

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
}
