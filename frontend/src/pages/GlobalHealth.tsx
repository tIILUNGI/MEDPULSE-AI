import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from 'recharts';
import { api } from '../lib/api';
import { useI18n } from '../i18n';
import type { Country, Indicator, Observation } from '../types';

export function GlobalHealth() {
  const { t } = useI18n();
  const [countries, setCountries] = useState<Country[]>([]);
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [indicator, setIndicator] = useState('');
  const [country, setCountry] = useState('');
  const [obs, setObs] = useState<Observation[]>([]);
  const [comparison, setComparison] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.countries(), api.indicators()])
      .then(([c, i]: any) => {
        setCountries(c);
        setIndicators(i);
        if (i[0]) setIndicator(i[0].key);
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!indicator) return;
    const params: any = { indicator_key: indicator };
    if (country) params.country_code = country;
    api.observations(params).then((d: any) => setObs(Array.isArray(d) ? d : [])).catch((e) => setError(e.message));
    api.comparison(indicator).then((d: any) => setComparison(d)).catch(() => setComparison(null));
  }, [indicator, country]);

  return (
    <div className="space-y-6">

      {error && <div className="rounded border border-red-100 bg-red-50 p-3 text-red-700">{error}</div>}

      <div className="flex flex-wrap gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <label className="text-sm">
          <span className="text-slate-500">{t('common.indicator')}</span>
          <select
            className="mt-1 block rounded border border-slate-300 px-3 py-2 text-sm"
            value={indicator}
            onChange={(e) => setIndicator(e.target.value)}
          >
            {indicators.map((i) => (
              <option key={i.key} value={i.key}>{t(`indicator.${i.key}`, i.name)}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="text-slate-500">{t('common.country')}</span>
          <select
            className="mt-1 block rounded border border-slate-300 px-3 py-2 text-sm"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            <option value="">{t('common.allCountries')}</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </label>
      </div>

      {!obs.length ? (
        <div className="rounded border border-amber-100 bg-amber-50 p-4 text-amber-800">{t('global.noData')}</div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 font-medium">{t('global.trend')}{!country ? ` (${t('global.avg')})` : ''}</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={(() => {
                  const rows = country ? obs : (() => {
                    const byPeriod = new Map<string, { sum: number; n: number }>();
                    for (const o of obs) { const cur = byPeriod.get(o.period) || { sum: 0, n: 0 }; cur.sum += o.value; cur.n += 1; byPeriod.set(o.period, cur); }
                    return [...byPeriod.entries()].map(([period, v]) => ({ period, value: Number((v.sum / v.n).toFixed(2)) })).sort((a, b) => a.period.localeCompare(b.period));
                  })();
                  return rows.map((o: any) => ({ ...o, label: o.period }));
                })()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" interval="preserveStartEnd" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#2563EB" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 font-medium">{t('global.comparison')}</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={(comparison?.items || []).slice(0, 15)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="country_code" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#0D9488" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <div className="text-xs text-slate-500">{t('global.sourceNote')}</div>
    </div>
  );
}
