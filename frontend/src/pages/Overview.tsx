import { useEffect, useMemo, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Cell } from 'recharts';
import { api } from '../lib/api';
import { useI18n } from '../i18n';
import type { Overview as OverviewType, Country, Indicator, Observation } from '../types';
import { StatCard } from '../components/StatCard';

export function Overview() {
  const { t } = useI18n();
  const [data, setData] = useState<OverviewType | null>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.overview(), api.countries(), api.indicators(), api.observations({})])
      .then(async ([o, c, i, obs]: any) => {
        setData(o);
        setCountries(c);
        setIndicators(i);
        setObservations(Array.isArray(obs) ? obs : []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const pressureKey = useMemo(() => {
    const preferred = ['elective_wait_weeks', 'icu_occupancy_pct', 'beds_per_1000', 'mortality_per_1000'];
    for (const k of preferred) if (observations.some((o) => o.indicator_key === k)) return k;
    return indicators[0]?.key || '';
  }, [observations, indicators]);

  const pressureData = useMemo(() => {
    const key = pressureKey;
    const map = new Map<string, { value: number; year: number; period: string }>();
    for (const o of observations) {
      if (o.indicator_key !== key) continue;
      const cur = map.get(o.country_code);
      if (!cur || o.year > cur.year || (o.year === cur.year && o.period > cur.period)) map.set(o.country_code, { value: o.value, year: o.year, period: o.period });
    }
    return [...map.entries()]
      .map(([code, v]) => ({ code, name: countries.find((c) => c.code === code)?.name || code, value: v.value, year: v.year }))
      .sort((a, b) => b.value - a.value);
  }, [observations, countries, pressureKey]);

  const trendKey = useMemo(() => {
    const preferred = ['elective_wait_weeks', 'icu_occupancy_pct', 'health_spend_per_capita_usd'];
    for (const k of preferred) if (observations.some((o) => o.indicator_key === k)) return k;
    return indicators[0]?.key || '';
  }, [observations, indicators]);

  const trendData = useMemo(() => {
    const byYear = new Map<number, { sum: number; n: number }>();
    for (const o of observations) {
      if (o.indicator_key !== trendKey) continue;
      const cur = byYear.get(o.year) || { sum: 0, n: 0 };
      cur.sum += o.value;
      cur.n += 1;
      byYear.set(o.year, cur);
    }
    const rows = [...byYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, v]) => ({ year, value: Number((v.sum / v.n).toFixed(2)) }));
    const latest = rows[rows.length - 1];
    const first = rows[0];
    const growth = first && latest && first.value !== 0 ? Number((((latest.value - first.value) / Math.abs(first.value)) * 100).toFixed(1)) : 0;
    const ind = indicators.find((i) => i.key === trendKey);
    return { rows, growth, unit: ind?.unit || '', name: ind?.name || trendKey };
  }, [observations, indicators, trendKey]);

  const insights = useMemo(() => {
    const out: string[] = [];
    if (pressureData.length) {
      const top = pressureData[0];
      const ind = indicators.find((i) => i.key === pressureKey);
      out.push(`${top.name} shows the highest ${ind?.name || pressureKey} (${top.value.toFixed(1)} ${ind?.unit || ''}) in the latest period.`);
      const avg = pressureData.reduce((s, p) => s + p.value, 0) / pressureData.length;
      const above = pressureData.filter((p) => p.value > avg).length;
      out.push(`${above} of ${pressureData.length} tracked countries are above the cross-country average.`);
    }
    if (trendData.rows.length > 1) {
      const first = trendData.rows[0];
      const last = trendData.rows[trendData.rows.length - 1];
      out.push(`${trendData.name} changed ${trendData.growth >= 0 ? '+' : ''}${trendData.growth}% between ${first.year} and ${last.year} (cross-country average).`);
    }
    return out;
  }, [pressureData, trendData, indicators, pressureKey]);

  const status = data?.data_status === 'ready' ? t('overview.statusReady') : t('overview.statusNoData');

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 rounded shimmer" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-28 rounded-lg shimmer" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {error && <div className="rounded border border-red-100 bg-red-50 p-3 text-red-700">{error}</div>}

      {data?.warnings?.length ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {data.warnings.join(' ')}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('overview.countries')} value={data?.total_countries ?? '—'} note={t('overview.countriesNote')} />
        <StatCard label={t('overview.indicators')} value={data?.total_indicators ?? '—'} note={t('overview.indicatorsNote')} />
        <StatCard label={t('overview.observations')} value={data?.total_observations ?? '—'} note={t('overview.observationsNote')} />
        <StatCard label={t('overview.readiness')} value={status} note={data?.last_observation_year ? `${t('overview.lastYear')}: ${data.last_observation_year}` : t('overview.statusNote')} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">{indicators.find(i => i.key === pressureKey)?.name || t('overview.readiness')}</h2>
            <span className="rounded-full bg-[#F0FDFA] px-2 py-0.5 text-[10px] font-semibold text-[#0F766E]">{indicators.find(i => i.key === pressureKey)?.unit || 'INDEX'}</span>
          </div>
          <div className="mt-2 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pressureData.slice(0, 10)} layout="vertical" margin={{ left: 8, right: 24 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" domain={[0, 'dataMax + 10']} hide />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={16}>
                  {pressureData.slice(0, 10).map((_, i) => (
                    <Cell key={i} fill={i === 0 ? '#0D9488' : i < 3 ? '#2563EB' : '#94A3B8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-medium">{trendData.name || t('global.trend')}</h2>
          <div className="mt-2 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData.rows}>
                <defs>
                  <linearGradient id="medpulseArea2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#2563EB" fill="url(#medpulseArea2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {t('overview.trendNote')}: {trendData.unit} · {t('overview.growth')}: {trendData.growth >= 0 ? '+' : ''}{trendData.growth}%
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-semibold">{t('overview.insights')}</h2>
        {insights.length ? (
          <ul className="space-y-2">
            {insights.map((ins, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-600">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D9488]" />
                <span>{ins}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-sm text-slate-500">{t('overview.noData')}</div>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-semibold">{t('overview.sources')}</h2>
        <div className="space-y-2 text-sm">
          {(data?.sources || []).map((s, i) => (
            <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-100 bg-slate-50 px-3 py-2">
              <span className="font-medium text-slate-700">{s.name}</span>
              <span className="text-xs text-slate-500">{s.provenance || ''} · {s.license || ''}</span>
            </div>
          ))}
          {!data?.sources?.length && <div className="text-sm text-slate-500">{t('overview.noData')}</div>}
        </div>
      </div>
    </div>
  );
}
