const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';

import { CloudRain, Sun, Cloud, Wind, Droplets, Thermometer, RefreshCw } from 'lucide-react';

const WEATHER_ICON_MAP = {
  sunny: Sun,
  clear: Sun,
  cloudy: Cloud,
  rain: CloudRain,
  storm: CloudRain,
  overcast: Cloud,
};

function getIcon(condition = '') {
  const key = Object.keys(WEATHER_ICON_MAP).find(k => condition.toLowerCase().includes(k));
  return WEATHER_ICON_MAP[key] || Cloud;
}

async function fetchWeather() {
  return db.integrations.Core.InvokeLLM({
    prompt: `Busque a previsão do tempo atual e para os próximos 5 dias para as principais regiões agrícolas do Brasil:
    Sorriso (MT), Londrina (PR), Ribeirão Preto (SP), Rio Verde (GO), Passo Fundo (RS).
    Para cada cidade retorne: temperatura atual, mínima, máxima, condição do tempo (ex: sunny, cloudy, rain, storm), umidade, vento (km/h) e uma breve observação relevante para o agricultor.
    Também retorne previsão resumida para os próximos 3 dias de Sorriso (MT) como cidade principal.`,
    add_context_from_internet: true,
    model: 'gemini_3_flash',
    response_json_schema: {
      type: 'object',
      properties: {
        updated_at: { type: 'string' },
        cities: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              city: { type: 'string' },
              state: { type: 'string' },
              temp: { type: 'number' },
              min: { type: 'number' },
              max: { type: 'number' },
              condition: { type: 'string' },
              humidity: { type: 'number' },
              wind: { type: 'number' },
              note: { type: 'string' },
            }
          }
        },
        forecast: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              day: { type: 'string' },
              condition: { type: 'string' },
              min: { type: 'number' },
              max: { type: 'number' },
            }
          }
        }
      }
    }
  });
}

const FALLBACK_CITIES = [
  { city: 'Sorriso', state: 'MT', temp: 31, min: 22, max: 34, condition: 'sunny', humidity: 58, wind: 14, note: 'Boas condições para colheita' },
  { city: 'Londrina', state: 'PR', temp: 24, min: 18, max: 27, condition: 'cloudy', humidity: 72, wind: 20, note: 'Possível chuva à tarde' },
  { city: 'Ribeirão Preto', state: 'SP', temp: 28, min: 20, max: 30, condition: 'sunny', humidity: 60, wind: 12, note: 'Clima favorável' },
  { city: 'Rio Verde', state: 'GO', temp: 29, min: 21, max: 32, condition: 'cloudy', humidity: 65, wind: 18, note: 'Nebulosidade variável' },
  { city: 'Passo Fundo', state: 'RS', temp: 19, min: 14, max: 22, condition: 'rain', humidity: 85, wind: 28, note: 'Chuva moderada esperada' },
];

const FALLBACK_FORECAST = [
  { day: 'Amanhã', condition: 'cloudy', min: 21, max: 33 },
  { day: 'Quarta', condition: 'rain', min: 19, max: 28 },
  { day: 'Quinta', condition: 'sunny', min: 22, max: 35 },
];

export default function WeatherSection() {
  const { data, isLoading, refetch, isFetching, dataUpdatedAt } = useQuery({
    queryKey: ['weather'],
    queryFn: fetchWeather,
    staleTime: 1000 * 60 * 30,
    retry: 1,
  });

  const cities = data?.cities?.length ? data.cities : FALLBACK_CITIES;
  const forecast = data?.forecast?.length ? data.forecast : FALLBACK_FORECAST;
  const updatedAt = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : null;

  return (
    <section id="clima" className="relative py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex items-end justify-between flex-wrap gap-4"
        >
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-white/40">Clima</span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">
              Previsão nas regiões agrícolas
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {updatedAt && <span className="text-xs text-white/30">Atualizado às {updatedAt}</span>}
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

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(isLoading ? FALLBACK_CITIES : cities).map((c, i) => {
            const Icon = getIcon(c.condition);
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                whileHover={{ y: -4, transition: { duration: 0.25 } }}
                className={`rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-5 flex flex-col gap-3 ${isLoading ? 'animate-pulse' : ''}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-display text-base font-semibold">{c.city}</div>
                    <div className="text-xs text-white/40">{c.state}</div>
                  </div>
                  <Icon className="h-6 w-6 text-white/60" />
                </div>
                <div className="font-display text-4xl font-bold">{c.temp}°</div>
                <div className="text-xs text-white/40">{c.min}° / {c.max}°</div>
                <div className="flex gap-3 text-xs text-white/40">
                  <span className="flex items-center gap-1"><Droplets className="h-3 w-3" />{c.humidity}%</span>
                  <span className="flex items-center gap-1"><Wind className="h-3 w-3" />{c.wind} km/h</span>
                </div>
                <div className="text-xs text-white/50 leading-snug border-t border-white/5 pt-3">{c.note}</div>
              </motion.div>
            );
          })}
        </div>

        {/* 3-day forecast for main city */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-6 flex gap-4 overflow-x-auto pb-2"
        >
          <div className="text-xs text-white/30 flex items-center pr-4 whitespace-nowrap">Sorriso (MT) — próx. dias</div>
          {forecast.map((f, i) => {
            const Icon = getIcon(f.condition);
            return (
              <div key={i} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm whitespace-nowrap">
                <span className="text-white/50">{f.day}</span>
                <Icon className="h-4 w-4 text-white/40" />
                <span className="text-white/70">{f.min}° / {f.max}°</span>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}