import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, RefreshCw } from 'lucide-react';

const BACKEND = import.meta.env.VITE_BACKEND_URL || '';

const TAGS = ['Todas', 'Safra', 'Mercado', 'Tecnologia', 'Clima', 'Política'];
const PER_PAGE = 9;
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=600&q=80';

async function fetchNews() {
  const r = await fetch(`${BACKEND}/api/news?limit=30`);
  if (!r.ok) throw new Error('Falha ao carregar notícias');
  return r.json();
}

// Static fallback news (used when API fails)
const STATIC_NEWS = [
  { tag: 'Safra', title: 'Plantio da soja avança para 78% no Centro-Oeste', desc: 'Condições climáticas favoráveis aceleram a semeadura.', image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=600&q=80', date: '29 mai. 2026', link: '#', source: 'Editorial' },
  { tag: 'Tecnologia', title: 'Agricultura de precisão cresce 32% no Brasil', desc: 'Drones, sensores IoT e IA transformam a tomada de decisão no campo.', image: 'https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?w=600&q=80', date: '28 mai. 2026', link: '#', source: 'Editorial' },
  { tag: 'Mercado', title: 'China amplia importação de carne bovina brasileira', desc: 'Novo acordo sanitário habilita 38 frigoríficos.', image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=600&q=80', date: '27 mai. 2026', link: '#', source: 'Editorial' },
  { tag: 'Clima', title: 'El Niño pode reduzir safra de milho em 8% no Sul', desc: 'Instituto Nacional de Meteorologia alerta para estiagem prolongada.', image: 'https://images.unsplash.com/photo-1530908295418-a12e326966ba?w=600&q=80', date: '26 mai. 2026', link: '#', source: 'Editorial' },
  { tag: 'Política', title: 'Governo lança novo programa de crédito rural de R$ 40 bi', desc: 'Plano Safra 2025/26 amplia linhas com juros subsidiados.', image: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&q=80', date: '25 mai. 2026', link: '#', source: 'Editorial' },
  { tag: 'Tecnologia', title: 'Startup cria bioinseticida natural que reduz agroquímicos', desc: 'Produto à base de fungo entomopatogênico promete substituir inseticidas sintéticos.', image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80', date: '24 mai. 2026', link: '#', source: 'Editorial' },
];

export default function NewsSection() {
  const [activeTag, setActiveTag] = useState('Todas');
  const [showAll, setShowAll] = useState(false);

  const { data, isLoading, refetch, isFetching, isError } = useQuery({
    queryKey: ['news'],
    queryFn: fetchNews,
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });

  const apiItems = (data?.items || []).map((n) => ({
    tag: n.tag,
    title: n.title,
    desc: n.desc,
    image: n.image || FALLBACK_IMG,
    date: n.date || '',
    link: n.link || '#',
    source: n.source,
  }));

  const all = apiItems.length > 0 ? apiItems : STATIC_NEWS;
  const filtered = activeTag === 'Todas' ? all : all.filter((n) => n.tag === activeTag);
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
            <p className="mt-1 text-xs text-white/30">
              Fontes: Canal Rural · Notícias Agrícolas · Embrapa
              {data?.count ? ` · ${data.count} matérias` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {TAGS.map((tag) => (
              <motion.button
                key={tag}
                data-testid={`news-tag-${tag.toLowerCase()}`}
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
            <button
              data-testid="news-refresh-btn"
              onClick={() => refetch()}
              disabled={isFetching}
              className="ml-2 flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/60 hover:text-white hover:bg-white/10 transition disabled:opacity-50"
              aria-label="Atualizar notícias"
            >
              <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </motion.div>

        {isError && !apiItems.length && (
          <div className="mt-6 rounded-xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
            API de notícias indisponível — exibindo conteúdo de exemplo.
          </div>
        )}

        {isLoading && (
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] animate-pulse h-80" />
            ))}
          </div>
        )}

        {!isLoading && (
          <motion.div layout className="mt-12 grid gap-6 md:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {visible.map((n, i) => (
                <motion.a
                  key={`${n.title}-${i}`}
                  href={n.link}
                  target={n.link && n.link !== '#' ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  data-testid={`news-card-${i}`}
                  layout
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.45, delay: i * 0.05 }}
                  whileHover={{ y: -6, transition: { duration: 0.25 } }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md transition-colors hover:border-white/25 hover:bg-white/[0.06]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-white/5">
                    <motion.img
                      src={n.image}
                      alt={n.title}
                      loading="lazy"
                      onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
                      className="h-full w-full object-cover"
                      whileHover={{ scale: 1.07 }}
                      transition={{ duration: 0.6 }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-black/40 backdrop-blur-md px-3 py-1 text-xs font-medium text-white border border-white/10">
                      {n.tag}
                    </span>
                    {n.source && (
                      <span className="absolute right-4 top-4 rounded-full bg-black/40 backdrop-blur-md px-2.5 py-1 text-[10px] font-medium text-white/80 border border-white/10">
                        {n.source}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <span className="text-xs text-white/30 mb-2">{n.date}</span>
                    <h3 className="font-display text-base font-semibold leading-snug group-hover:text-white">{n.title}</h3>
                    <p className="mt-3 flex-1 text-sm text-white/45 leading-relaxed">{n.desc}</p>
                    {n.link && n.link !== '#' && (
                      <span className="mt-4 inline-flex items-center gap-1 text-xs text-emerald-300/70 group-hover:text-emerald-300">
                        Ler matéria <ExternalLink className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </motion.a>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {!isLoading && filtered.length > PER_PAGE && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-10 flex justify-center"
          >
            <motion.button
              data-testid="news-show-more-btn"
              onClick={() => setShowAll(!showAll)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="rounded-full border border-white/15 bg-white/5 px-8 py-3 text-sm text-white/70 hover:text-white hover:bg-white/10 transition"
            >
              {showAll ? 'Mostrar menos' : `Ver mais ${filtered.length - PER_PAGE} notícias`}
            </motion.button>
          </motion.div>
        )}

        {!isLoading && filtered.length === 0 && (
          <p className="mt-12 text-center text-sm text-white/40">
            Nenhuma notícia encontrada para o filtro selecionado.
          </p>
        )}
      </div>
    </section>
  );
}
