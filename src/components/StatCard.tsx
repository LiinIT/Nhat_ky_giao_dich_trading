import { motion } from 'framer-motion';

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  tone?: string;
}

export function StatCard({ label, value, hint, tone = 'text-text' }: StatCardProps) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className="rounded-3xl bg-surface/80 p-4 ring-1 ring-white/[0.04] backdrop-blur-sm"
    >
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${tone}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </motion.div>
  );
}
