import { motion } from 'framer-motion';

const STATS = [
  { value: '24%', label: 'PIB do Agro no Brasil', sub: 'do PIB nacional em 2024' },
  { value: '322 Mt', label: 'Safra de grãos 2024/25', sub: 'previsão Conab' },
  { value: 'US$ 165 bi', label: 'Exportações do agro', sub: 'recorde em 2024' },
  { value: '28 mi', label: 'Empregos no setor', sub: 'diretos e indiretos' },
];

export default function StatsSection() {
  return (
    <section className="relative border-y border-white/10 py-2">
      <div className="absolute inset-0 bg-white/[0.03] backdrop-blur-md" />

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-2 md:grid-cols-4">
          {STATS.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.12, ease: 'easeOut' }}
              className="flex flex-col items-center justify-center text-center p-8 md:p-10 border-r border-white/10 last:border-r-0"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.12 + 0.2 }}
                className="font-display text-3xl md:text-4xl font-bold text-white"
              >
                {s.value}
              </motion.div>
              <div className="mt-2 text-sm font-medium text-white/80">{s.label}</div>
              <div className="mt-1 text-xs text-white/40">{s.sub}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}