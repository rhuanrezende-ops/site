const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';

import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import CommodityChart from './CommodityChart';

async function fetchCommodities() {
  const result = await db.integrations.Core.InvokeLLM({
    prompt: `Busque as cotações atuais das seguintes commodities agrícolas brasileiras e retorne em formato JSON.
    Commodities: Soja (saca 60kg, mercado brasileiro), Milho (saca 60kg, mercado brasileiro), Café Arábica (saca 60kg, BM&F), Boi Gordo (arroba, B3), Algodão (arroba), Açúcar cristal (saca 50kg).
    Para cada commodity, forneça o preço atual em reais e a variação percentual do dia.
    Se não tiver dados exatos do dia, use os dados mais recentes disponíveis e indique a data.`,
    add_context_from_internet: true,
    model: 'gemini_3_flash',
    response_json_schema: {
      type: 'object',
      properties: {
        updated_at: { type: 'string' },
        source: { type: 'string' },
        commodities: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              unit: { type: 'string' },
              price: { type: 'string' },
              change: { type: 'string' },
              up: { type: 'boolean' },
            }
          }
        }
      }
    }
  });
  return result;
}

const FALLBACK = [
  { name: 'Soja', unit: 'saca 60kg', price: 'R$ 138,50', change: '+1,8%', up: true },
  { name: 'Milho', unit: 'saca 60kg', price: 'R$ 68,20', change: '+0,4%', up: true },
  { name: 'Café Arábica', unit: 'saca 60kg', price: 'R$ 1.420', change: '-0,9%', up: false },
  { name: 'Boi Gordo', unit: '@', price: 'R$ 312,00', change: '+2,1%', up: true },
  { name: 'Algodão', unit: '@', price: 'R$ 148,00', change: '+0,6%', up: true },
  { name: 'Açúcar', unit: 'saca 50kg', price: 'R$ 95,80', change: '-1,2%', up: false },
];

export default function MarketSection() {
  const { data, isLoading, refetch, isFetching, dataUpdatedAt } = useQuery({
    queryKey: ['commodities'],
    queryFn: fetchCommodities,
    staleTime: 1000 * 60 * 15, // 15 min
    retry: 1,
  });

  const commodities = data?.commodities?.length ? data.commodities : FALLBACK;
  const source = data?.source || 'CEPEA/B3';
  const updatedAt = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : null;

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
          </div>
          <div className="flex items-center gap-3">
            {updatedAt && (
              <span className="text-xs text-white/30">
                Atualizado às {updatedAt} · {source}
              </span>
            )}
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/60 hover:text-white hover:bg-white/10 transition disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="mt-10 grid gap-px sm:grid-cols-2 lg:grid-cols-3">
            {FALLBACK.map((_, i) => (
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
                key={i}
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
                    c.up
                      ? 'bg-white/10 text-white'
                      : 'bg-white/5 text-white/50'
                  }`}>
                    {c.up
                      ? <TrendingUp className="h-3 w-3" />
                      : <TrendingDown className="h-3 w-3" />
                    }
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