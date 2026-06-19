import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ALL_NEWS = [
  { tag: 'Safra', title: 'Plantio da soja avança para 78% no Centro-Oeste', desc: 'Condições climáticas favoráveis aceleram a semeadura. Mato Grosso lidera com 92% da área plantada.', image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=600&q=80', date: '29 mai. 2026' },
  { tag: 'Tecnologia', title: 'Agricultura de precisão cresce 32% no Brasil', desc: 'Drones, sensores IoT e IA transformam a tomada de decisão no campo, reduzindo custos e aumentando produtividade.', image: 'https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?w=600&q=80', date: '28 mai. 2026' },
  { tag: 'Mercado', title: 'China amplia importação de carne bovina brasileira', desc: 'Novo acordo sanitário habilita 38 frigoríficos. Expectativa é de alta de 15% nas exportações em 2025.', image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=600&q=80', date: '27 mai. 2026' },
  { tag: 'Clima', title: 'El Niño pode reduzir safra de milho em 8% no Sul', desc: 'Instituto Nacional de Meteorologia alerta para estiagem prolongada nas regiões produtoras do Paraná e RS.', image: 'https://images.unsplash.com/photo-1530908295418-a12e326966ba?w=600&q=80', date: '26 mai. 2026' },
  { tag: 'Política', title: 'Governo lança novo programa de crédito rural de R$ 40 bi', desc: 'Plano Safra 2025/26 amplia linhas com juros subsidiados para pequenos e médios produtores rurais.', image: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&q=80', date: '25 mai. 2026' },
  { tag: 'Tecnologia', title: 'Startup cria bioinseticida natural que reduz agroquímicos', desc: 'Produto à base de fungo entomopatogênico promete substituir inseticidas sintéticos no controle de pragas.', image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80', date: '24 mai. 2026' },
  { tag: 'Mercado', title: 'Açúcar bate recorde histórico na bolsa de Nova York', desc: 'Commodity supera US$ 28 centavos por libra-peso, influenciado por quebra de safra na Índia e Tailândia.', image: 'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=600&q=80', date: '23 mai. 2026' },
  { tag: 'Safra', title: 'Colheita de café arábica avança com qualidade acima da média', desc: 'Cooperativas do Sul de Minas registram bebida mole e dura acima de 85 pontos na degustação técnica.', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80', date: '22 mai. 2026' },
  { tag: 'Política', title: 'COP30 em Belém coloca agronegócio sustentável no centro das negociações', desc: 'Delegações de 195 países debatem metas de redução de emissões e práticas de baixo carbono no campo.', image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&q=80', date: '21 mai. 2026' },
];

const TAGS = ['Todas', 'Safra', 'Mercado', 'Tecnologia', 'Clima', 'Política'];
const PER_PAGE = 6;

export default function NewsSection() {
  const [activeTag, setActiveTag] = useState('Todas');
  const [showAll, setShowAll] = useState(false);

  const filtered = activeTag === 'Todas' ? ALL_NEWS : ALL_NEWS.filter(n => n.tag === activeTag);
  const visible = showAll ? filtered : filtered.slice(0, PER_PAGE);

  return (
    <section id="noticias" className="relative py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-6"
        >
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-white/40">Notícias</span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">
              O que move o campo hoje
            </h2>
          </div>

          {/* Filter tabs */}
          <div className="flex flex-wrap gap-2">
            {TAGS.map(tag => (
              <motion.button
                key={tag}
                onClick={() => { setActiveTag(tag); setShowAll(false); }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                  activeTag === tag
                    ? 'bg-white text-black'
                    : 'border border-white/15 bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
                }`}
              >
                {tag}
              </motion.button>
            ))}
          </div>
        </motion.div>

        <motion.div layout className="mt-12 grid gap-6 md:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((n, i) => (
              <motion.article
                key={n.title}
                layout
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                whileHover={{ y: -6, transition: { duration: 0.25 } }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md transition-colors hover:border-white/25 hover:bg-white/[0.06]"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <motion.img
                    src={n.image}
                    alt={n.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                    whileHover={{ scale: 1.07 }}
                    transition={{ duration: 0.6 }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-black/40 backdrop-blur-md px-3 py-1 text-xs font-medium text-white border border-white/10">
                    {n.tag}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="text-xs text-white/30 mb-2">{n.date}</span>
                  <h3 className="font-display text-base font-semibold leading-snug">{n.title}</h3>
                  <p className="mt-3 flex-1 text-sm text-white/45 leading-relaxed">{n.desc}</p>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length > PER_PAGE && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-10 flex justify-center"
          >
            <motion.button
              onClick={() => setShowAll(!showAll)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="rounded-full border border-white/15 bg-white/5 px-8 py-3 text-sm text-white/70 hover:text-white hover:bg-white/10 transition"
            >
              {showAll ? 'Mostrar menos' : `Ver mais ${filtered.length - PER_PAGE} notícias`}
            </motion.button>
          </motion.div>
        )}
      </div>
    </section>
  );
}