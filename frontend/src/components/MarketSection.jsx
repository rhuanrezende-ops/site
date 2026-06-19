import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import CommodityChart from './CommodityChart';

const BACKEND = import.meta.env.VITE_BACKEND_URL || '';

async function fetchCommodities() {
  const url = `${BACKEND}/api/commodities`;
  const r = await fetch(url);
  if (!r.ok) throw new Error('Falha ao carregar cotações');
  return r.json();
}

export default function MarketSection() {
  const { data, isLoading, refetch, isFetching, dataUpdatedAt, isError } = useQuery({
    queryKey: ['commodities'],
    queryFn: fetchCommodities,
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });

  const commodities = data?.commodities ?? [];
  const source = data?.source || 'Yahoo Finance';
  const fx = data?.usd_brl;
  const updatedAt = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <section id="mercado" className="relative py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex items-end justify-between flex-wrap gap-4"
        >
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-white/40">Mercado</span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">
              Commodities em tempo real
            </h2>
            <p className="mt-1 text-xs text-white/30">
              {source}
              {fx ? ` · USD/BRL: R$ ${fx.toFixed(4).replace('.', ',')}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {updatedAt && (
              <span data-testid="market-updated-at" className="text-xs text-white/30">
                Atualizado às {updatedAt}
              </span>
            )}
            <button
              data-testid="market-refresh-btn"
              onClick={() => refetch()}
              disabled={isFetching}
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/60 hover:text-white hover:bg-white/10 transition disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
          </div>
        </motion.div>

        {isError && (
          <div data-testid="market-error" className="mt-6 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            Não foi possível carregar as cotações agora. Tente atualizar em instantes.
          </div>
        )}

        {isLoading ? (
          <div className="mt-10 grid gap-px sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 animate-pulse">
                <div className="h-4 w-24 bg-white/10 rounded mb-3" />
                <div className="h-8 w-32 bg-white/10 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-white/10 sm:grid-cols-2 lg:grid-cols-3"
          >
            {commodities.map((c, i) => (
              <motion.div
                key={c.name}
                data-testid={`commodity-${c.name.toLowerCase().replace(/\s+/g, '-')}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                whileHover={{ backgroundColor: 'rgba(255,255,255,0.07)' }}
                className="group p-6 bg-white/[0.03] backdrop-blur-md border-b border-r border-white/5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-display text-lg font-semibold text-white">{c.name}</div>
                    <div className="text-xs text-white/40">{c.unit}</div>
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                    c.up ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'
                  }`}>
                    {c.up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {c.change}
                  </span>
                </div>
                <div className="mt-6 font-display text-3xl font-bold tracking-tight text-white">
                  {c.price}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        <CommodityChart />
      </div>
    </section>
  );
}
