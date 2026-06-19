import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } },
};

const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.8 } },
};

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center">
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/40 pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-6 pb-32 pt-32 md:pt-44 md:pb-48">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-6"
        >
          <motion.span variants={fadeIn} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs text-white/50 backdrop-blur-sm w-fit">
            <motion.span
              animate={{ scale: [1, 1.4, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="h-1.5 w-1.5 rounded-full bg-white"
            />
            Inteligência para quem vive do campo
          </motion.span>

          <motion.h1
            variants={fadeUp}
            className="max-w-4xl font-display text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl lg:text-8xl"
          >
            O agro brasileiro,
            <br />
            <motion.span
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="text-white/80"
            >
              decifrado em dados.
            </motion.span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="max-w-xl text-base text-white/45 md:text-lg leading-relaxed"
          >
            Cotações, safra, clima e tecnologia. Tudo o que move o agronegócio em um único lugar, com a leitura que importa.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
            <motion.a
              href="#mercado"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition"
            >
              Ver cotações
              <ArrowUpRight className="h-4 w-4" />
            </motion.a>
            <motion.a
              href="#noticias"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-white backdrop-blur-sm transition"
            >
              Últimas notícias
            </motion.a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}