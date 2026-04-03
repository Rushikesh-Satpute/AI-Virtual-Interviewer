import { motion, useReducedMotion } from "framer-motion";

export const smoothEase = [0.22, 1, 0.36, 1];

export const smoothSpring = {
  type: "spring",
  stiffness: 260,
  damping: 24,
  mass: 0.7
};

export const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.05
    }
  }
};

export const fadeInUp = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.36,
      ease: smoothEase
    }
  }
};

export default function AnimatedPage({ children, className = "" }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -10, filter: "blur(3px)" }}
      transition={{ duration: 0.34, ease: smoothEase }}
    >
      {children}
    </motion.div>
  );
}
