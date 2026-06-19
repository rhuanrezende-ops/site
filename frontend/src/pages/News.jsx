import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search, X } from 'lucide-react';
import AnimatedBackground from '../components/AnimatedBackground';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const ALL_NEWS = [
  { tag: 'Safra', title: 'Plantio da soja avança para 78% no Centro-Oeste', desc: 'Condições climáticas favoráveis aceleram a semeadura. Mato Grosso lidera com 92% da área plantada.', image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=600&q=80', date: '2026-05-29' },
  { tag: 'Tecnologia', title: 'Agricultura de precisão cresce 32% no Brasil', desc: 'Drones, sensores IoT e IA transformam a tomada de decisão no campo, reduzindo custos e aumentando produtividade.', image: 'https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?w=600&q=80', date: '2026-05-28' },
  { tag: 'Mercado', title: 'China amplia importação de carne bovina brasileira', desc: 'Novo acordo sanitário habilita 38 frigoríficos. Expectativa é de alta de 15% nas exportações em 2025.', image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=600&q=80', date: '2026-05-27' },
  { tag: 'Clima', title: 'El Niño pode reduzir safra de milho em 8% no Sul', desc: 'Instituto Nacional de Meteorologia alerta para estiagem prolongada nas regiões produtoras do Paraná e RS.', image: 'https://images.unsplash.com/photo-1530908295418-a12e326966ba?w=600&q=80', date: '2026-05-26' },
  { tag: 'Política', title: 'Governo lança novo programa de crédito rural de R$ 40 bi', desc: 'Plano Safra 2025/26 amplia linhas com juros subsidiados para pequenos e médios produtores rurais.', image: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&q=80', date: '2026-05-25' },
  { tag: 'Tecnologia', title: 'Startup cria bioinseticida natural que reduz agroquímicos', desc: 'Produto à base de fungo entomopatogênico promete substituir inseticidas sintéticos no controle de pragas.', image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80', date: '2026-05-24' },
  { tag: 'Mercado', title: 'Açúcar bate recorde histórico na bolsa de Nova York', desc: 'Commodity supera US$ 28 centavos por libra-peso, influenciado por quebra de safra na Índia e Tailândia.', image: 'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=600&q=80', date: '2026-05-23' },
  { tag: 'Safra', title: 'Colheita de café arábica avança com qualidade acima da média', desc: 'Cooperativas do Sul de Minas registram bebida mole e dura acima de 85 pontos na degustação técnica.', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80', date: '2026-05-22' },
  { tag: 'Política', title: 'COP30 em Belém coloca agronegócio sustentável no centro das negociações', desc: 'Delegações de 195 países debatem metas de redução de emissões e práticas de baixo carbono no campo.', image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&q=80', date: '2026-05-21' },
  { tag: 'Tecnologia', title: 'IA prevê safra com 94% de precisão usando imagens de satélite', desc: 'Modelo desenvolvido pela Embrapa analisa dados de 12 anos para projetar colheitas com maior exatidão.', image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=600&q=80', date: '2026-05-20' },
  { tag: 'Mercado', title: 'Exportações do agro crescem 18% no primeiro trimestre', desc: 'Soja, carne bovina e celulose lideram embarques. Brasil consolida posição como maior exportador agrícola.', image: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=600&q=80', date: '2026-05-19' },
  { tag: 'Clima', title: 'Seca histórica ameaça plantações no Nordeste brasileiro', desc: 'Reservatórios em níveis críticos comprometem irrigação em perímetros irrigados do Vale do São Francisco.', image: 'https://images.unsplash.com/photo-1504309092620-4d0ec726efa4?w=600&q=80', date: '2026-05-18' },
];

const TAGS = ['Todas', 'Safra', 'Mercado', 'Tecnologia', 'Clima', 'Política'];
const DATE_FILTERS = [
  { label: 'Qualquer data', value: 'all' },
  { label: 'Últimos 7 dias', value: '7' },
  { label: 'Últimos 15 dias', value: '15' },
  { label: 'Últimos 30 dias', value: '30' },
];

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function News() {
  const [activeTag, setActiveTag] = useState('Todas');
  const [dateFilter, setDateFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const now = new Date('2026-06-01');
    return ALL_NEWS.filter(n => {
      if (activeTag !== 'Todas' && n.tag !== activeTag) return false;
      if (dateFilter !== 'all') {
        const diff = (now - new Date(n.date)) / (1000 * 60 * 60 * 24);
        if (diff > parseInt(dateFilter)) return false;
      }
      if (search) {
        const q = search.toLowerCase();
        if (!n.title.toLowerCase().includes(q) && !n.desc.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [activeTag, dateFilter, search]);

  return (
    <div className="relative min-h-screen text-white">
      <AnimatedBackground />
      <Navbar />

      <main className="relative mx-auto max-w-7xl px-6 pt-32 pb-24">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <Link to="/" className="inline-flex items-center gap-2 text-xs text-white/40 hover:text-white/70 transition mb-8">
            <ArrowLeft className="h-3.5 w-3.5" /> Voltar ao início
          </Link>
          <span className="text-xs uppercase tracking-[0.25em] text-white/40">Notícias</span>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight md:text-5xl">
            Todas as notícias
          </h1>
          <p className="mt-3 text-white/40 text-sm">{filtered.length} resultado{filtered.length !== 1 ? 's' : ''}</p>
        </motion.div>

        {/* Filters bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-10 flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between"
        >
          {/* Category tabs */}
          <div className="flex flex-wrap gap-2">
            {TAGS.map(tag => (
              <motion.button
                key={tag}
                onClick={() => setActiveTag(tag)}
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

          {/* Date + Search */}
          <div className="flex flex-wrap gap-3">
            <select
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs text-white/60 focus:outline-none focus:border-white/30 transition backdrop-blur-md"
            >
              {DATE_FILTERS.map(d => (
                <option key={d.value} value={d.value} className="bg-[#0a0a0a]">{d.label}</option>
              ))}
            </select>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/30" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar notícias..."
                className="rounded-full border border-white/15 bg-white/5 pl-8 pr-8 py-1.5 text-xs text-white placeholder:text-white/25 focus:outline-none focus:border-white/30 transition w-48 backdrop-blur-md"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="h-3 w-3 text-white/30 hover:text-white/60" />
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* News grid */}
        <motion.div layout className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-3 text-center py-24 text-white/30"
              >
                Nenhuma notícia encontrada para os filtros selecionados.
              </motion.div>
            ) : filtered.map((n, i) => (
              <motion.article
                key={n.title}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                whileHover={{ y: -5, transition: { duration: 0.25 } }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md hover:border-white/25 hover:bg-white/[0.06] transition-colors"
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
                  <span className="text-xs text-white/30 mb-2">{formatDate(n.date)}</span>
                  <h3 className="font-display text-base font-semibold leading-snug">{n.title}</h3>
                  <p className="mt-3 flex-1 text-sm text-white/45 leading-relaxed">{n.desc}</p>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}