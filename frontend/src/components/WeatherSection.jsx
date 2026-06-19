import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { CloudRain, Sun, Cloud, Wind, Droplets, RefreshCw, CloudSnow, CloudFog, CloudLightning } from 'lucide-react';

const CITIES = [
  { city: 'Sorriso', state: 'MT', lat: -12.5453, lon: -55.7211, note: 'Principal polo do agro no MT' },
  { city: 'Londrina', state: 'PR', lat: -23.3045, lon: -51.1696, note: 'Norte do Paraná' },
  { city: 'Ribeirão Preto', state: 'SP', lat: -21.1763, lon: -47.8208, note: 'Capital do agronegócio' },
  { city: 'Rio Verde', state: 'GO', lat: -17.7989, lon: -50.9264, note: 'Sudoeste goiano' },
  { city: 'Passo Fundo', state: 'RS', lat: -28.2640, lon: -52.4087, note: 'Planalto gaúcho' },
];

// Open-Meteo WMO weather codes -> { condition, label }
function decodeWeather(code) {
  if (code === 0) return { condition: 'sunny', label: 'Céu limpo' };
  if (code === 1) return { condition: 'sunny', label: 'Predomínio de sol' };
  if (code === 2) return { condition: 'cloudy', label: 'Parcialmente nublado' };
  if (code === 3) return { condition: 'overcast', label: 'Encoberto' };
  if (code === 45 || code === 48) return { condition: 'fog', label: 'Nevoeiro' };
  if ([51, 53, 55, 56, 57].includes(code)) return { condition: 'rain', label: 'Garoa' };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { condition: 'rain', label: 'Chuva' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { condition: 'snow', label: 'Neve' };
  if ([95, 96, 99].includes(code)) return { condition: 'storm', label: 'Tempestade' };
  return { condition: 'cloudy', label: '—' };
}

const ICONS = {
  sunny: Sun,
  cloudy: Cloud,
  overcast: Cloud,
  rain: CloudRain,
  storm: CloudLightning,
  snow: CloudSnow,
  fog: CloudFog,
};

async function fetchOneCity(c) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code` +
    `&daily=temperature_2m_max,temperature_2m_min,weather_code` +
    `&timezone=America%2FSao_Paulo&forecast_days=4`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Falha na previsão para ${c.city}`);
  const j = await r.json();
  const cur = j.current || {};
  const daily = j.daily || {};
  const { condition, label } = decodeWeather(cur.weather_code);
  return {
    city: c.city,
    state: c.state,
    temp: Math.round(cur.temperature_2m),
    min: Math.round(daily.temperature_2m_min?.[0] ?? cur.temperature_2m),
    max: Math.round(daily.temperature_2m_max?.[0] ?? cur.temperature_2m),
    condition,
    humidity: Math.round(cur.relative_humidity_2m),
    wind: Math.round(cur.wind_speed_10m),
    note: `${label} · ${c.note}`,
    _daily: daily,
  };
}

async function fetchWeather() {
  const results = await Promise.all(CITIES.map(fetchOneCity));
  // Build a 3-day forecast for the first city (Sorriso)
  const main = results[0];
  const daily = main?._daily || {};
  const dayLabels = ['Amanhã', 'Depois', 'Em 3 dias'];
  const forecast = (daily.time || []).slice(1, 4).map((_, i) => {
    const { condition } = decodeWeather(daily.weather_code?.[i + 1]);
    return {
      day: dayLabels[i] || `+${i + 1}d`,
      condition,
      min: Math.round(daily.temperature_2m_min?.[i + 1] ?? 0),
      max: Math.round(daily.temperature_2m_max?.[i + 1] ?? 0),
    };
  });
  return {
    cities: results.map(({ _daily, ...rest }) => rest),
    forecast,
  };
}

function getIcon(condition = '') {
  return ICONS[condition] || Cloud;
}

export default function WeatherSection() {
  const { data, isLoading, refetch, isFetching, dataUpdatedAt, isError } = useQuery({
    queryKey: ['weather-openmeteo'],
    queryFn: fetchWeather,
    staleTime: 1000 * 60 * 15,
    retry: 1,
  });

  const cities = data?.cities ?? [];
  const forecast = data?.forecast ?? [];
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
            <p className="mt-1 text-xs text-white/30">Fonte: Open-Meteo (dados em tempo real)</p>
          </div>
          <div className="flex items-center gap-3">
            {updatedAt && <span data-testid="weather-updated-at" className="text-xs text-white/30">Atualizado às {updatedAt}</span>}
            <button
              data-testid="weather-refresh-btn"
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
          <div data-testid="weather-error" className="mt-6 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            Não foi possível carregar a previsão agora. Tente atualizar em instantes.
          </div>
        )}

        <div data-testid="weather-cities-grid" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(isLoading ? CITIES.map(c => ({ ...c, temp: '--', min: '--', max: '--', condition: 'cloudy', humidity: '--', wind: '--', note: 'Carregando...' })) : cities).map((c, i) => {
            const Icon = getIcon(c.condition);
            return (
              <motion.div
                key={i}
                data-testid={`weather-city-card-${i}`}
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

        {forecast.length > 0 && (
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
                <div key={i} data-testid={`weather-forecast-${i}`} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm whitespace-nowrap">
                  <span className="text-white/50">{f.day}</span>
                  <Icon className="h-4 w-4 text-white/40" />
                  <span className="text-white/70">{f.min}° / {f.max}°</span>
                </div>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
}
