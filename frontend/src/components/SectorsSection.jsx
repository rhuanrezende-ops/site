import { motion } from 'framer-motion';
import { Wheat, Tractor, CloudRain, BarChart3 } from 'lucide-react';

const SECTORS = [
  { icon: Wheat, name: 'Grãos', desc: 'Soja, milho, trigo e arroz — base da agricultura brasileira.' },
  { icon: Tractor, name: 'Maquinário', desc: 'Tratores, colheitadeiras e equipamentos de precisão.' },
  { icon: CloudRain, name: 'Clima', desc: 'Previsões e monitoramento de chuvas, secas e geadas.' },
  { icon: BarChart3, name: 'Commodities', desc: 'Cotações em tempo real das principais commodities.' },
];

export default function SectorsSection() {
  return (
    <section id="setores" className="relative py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="text-xs uppercase tracking-[0.25em] text-white/40">Setores</span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">
            Cobertura completa da cadeia
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECTORS.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.55, delay: i * 0.1 }}
                whileHover={{ y: -5, transition: { duration: 0.25 } }}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-8 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
              >
                <motion.div
                  whileHover={{ rotate: [0, -8, 8, 0], transition: { duration: 0.4 } }}
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-white transition group-hover:bg-white/20"
                >
                  <Icon className="h-6 w-6" />
                </motion.div>
                <h3 className="mt-6 font-display text-lg font-semibold">{s.name}</h3>
                <p className="mt-2 text-sm text-white/45 leading-relaxed">{s.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}