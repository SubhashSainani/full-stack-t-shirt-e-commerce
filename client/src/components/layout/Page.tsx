import type { PropsWithChildren } from 'react';
import { motion } from 'framer-motion';

export const Page = ({ children }: PropsWithChildren) => (
  <motion.main
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.22, ease: 'easeOut' }}
  >
    {children}
  </motion.main>
);

