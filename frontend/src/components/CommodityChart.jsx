import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

const WEEKLY_DATA = {
  Soja:        [134.2, 135.8, 136.1, 137.4, 136.9, 138.0, 138.5],
  Milho:       [66.8,  67.1,  67.5,  68.0,  67.8,  68.1,  68.2],
  'Café Arábica': [1398, 1410, 1425, 1418, 1412, 1420, 1420],
  'Boi Gordo': [308.5, 309.0, 310.2, 311.5, 311.0, 312.0, 312.0],
  Algodão:     [145.0, 146.2, 147.0, 147.8, 147.5, 148.0, 148.0],
  Açúcar:      [97.2,  96.8,  96.0,  95.5,  96.1,  95.8,  95.8],
};

const COMMODITIES = Object.keys(WEEKLY_DATA);

function buildChartData(commodity) {
  return DAYS.map((day, i) => ({ day, price: WEEKLY_DATA[commodity][i] }));
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/15 bg-black/80 backdrop-blur-md px-4 py-3 text-xs">
      <p className="text-white/50 mb-1">{label}</p>
      <p className="font-display text-lg font-bold text-white">
        {payload[0].value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </p>
    </div>
  );
};

export default function CommodityChart() {
  const [active, setActive] = useState(COMMODITIES[0]);
  const data = buildChartData(active);
  const first = data[0].price;
  const last = data[data.length - 1].price;
  const up = last >= first;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md overflow-hidden"
    >
      {/* Commodity selector */}
      <div className="flex flex-wrap gap-2 p-5 border-b border-white/10">
        {COMMODITIES.map(c => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
              active === c
                ? 'bg-white text-black'
                : 'border border-white/15 bg-white/5 text-white/50 hover:text-white hover:bg-white/10'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Chart area */}
      <div className="p-5 md:p-8">
        <div className="flex items-end gap-4 mb-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-xs text-white/40 mb-1">{active} — variação semanal</div>
              <div className="font-display text-3xl font-bold text-white">
                {last.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </motion.div>
          </AnimatePresence>
          <span className={`mb-1 text-xs font-medium px-2.5 py-1 rounded-full ${up ? 'bg-white/10 text-white' : 'bg-white/5 text-white/40'}`}>
            {up ? '▲' : '▼'} {Math.abs(((last - first) / first) * 100).toFixed(2)}% na semana
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="h-56"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={['auto', 'auto']}
                  tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  tickFormatter={v => v.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.15)', strokeWidth: 1 }} />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke="#ffffff"
                  strokeWidth={2}
                  fill="url(#priceGrad)"
                  dot={false}
                  activeDot={{ r: 5, fill: '#fff', strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}