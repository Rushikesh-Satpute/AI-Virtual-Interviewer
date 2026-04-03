import { motion } from "framer-motion";

export default function VoiceVisualizer({ active }) {
  const bars = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="glass rounded-2xl p-4">
      <p className="mb-3 font-display text-xs uppercase tracking-[0.25em] text-cyan-200/80">Voice Activity</p>
      <div className="flex h-16 items-end gap-1">
        {bars.map((bar) => (
          <motion.div
            key={bar}
            className="w-2 rounded-full bg-gradient-to-b from-accent to-coral"
            animate={{
              height: active ? [10, 52, 18, 40] : 8,
              opacity: active ? [0.35, 1, 0.4, 0.8] : 0.25
            }}
            transition={{
              duration: 0.9,
              repeat: Infinity,
              delay: bar * 0.05,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>
    </div>
  );
}
