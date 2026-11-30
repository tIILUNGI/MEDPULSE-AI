import { useEffect, useState } from 'react';
import { Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ComposedChart, Area } from 'recharts';
import { api } from '../lib/api';
import { useI18n } from '../i18n';
import type { Country, Indicator, PredictionResponse } from '../types';

export function Predictive() {
  const { t } = useI18n();
  const [countries, setCountries] = useState<Country[]>([]);
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [country, setCountry] = useState('');
  const [indicator, setIndicator] = useState('');
  const [horizon, setHorizon] = useState(3);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([api.countries(), api.indicators()]).then(([c, i]: any) => {
      setCountries(c);
      setIndicators(i);
      if (c[0]) setCountry(c[0].code);
      if (i[0]) setIndicator(i[0].key);
    });
  }, []);

  const run = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const r: any = await api.predict({ country_code: country, indicator_key: indicator, horizon });
      setResult(r);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const chartData = Array.isArray(result?.predictions) ? result.predictions.map((p) => ({
    period: p.period,
    predicted: p.predicted_value,
    lower: p.lower_bound,
    upper: p.upper_bound,
  })) : [];

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <label className="text-sm">
          <span className="text-slate-500">{t('common.country')}</span>
          <select
            className="mt-1 block rounded border border-slate-300 px-3 py-2"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            {countries.length === 0 && <option value="">{t('common.noCountries')}</option>}
            {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="text-slate-500">{t('common.indicator')}</span>
          <select
            className="mt-1 block rounded border border-slate-300 px-3 py-2"
            value={indicator}
            onChange={(e) => setIndicator(e.target.value)}
          >
            {indicators.map((i) => (
              <option key={i.key} value={i.key}>{t(`indicator.${i.key}`, i.name)}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="text-slate-500">{t('predictive.horizon')}</span>
          <input
            type="number"
            min={1}
            max={10}
            className="mt-1 block w-24 rounded border border-slate-300 px-3 py-2"
            value={horizon}
            onChange={(e) => setHorizon(Number(e.target.value))}
          />
        </label>
        <button
          onClick={run}
          disabled={loading || !country || !indicator}
          className="rounded-md bg-[#2563EB] px-4 py-2 text-white disabled:opacity-60"
        >
          {loading ? t('predictive.training') : t('predictive.run')}
        </button>
      </div>

      {error && <div className="whitespace-pre-wrap rounded border border-amber-100 bg-amber-50 p-4 text-amber-800">{error}</div>}

      {!countries.length && (
        <div className="rounded-lg border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800">
          {t('predictive.noData')}
        </div>
      )}

      {result && (
        <>
          <div className="grid gap-4 xl:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">{t('predictive.model')}</div>
              <div className="mt-1 font-semibold">{result.model_name}</div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">{t('predictive.metrics')}</div>
              <div className="mt-1 font-semibold">
                {result.evaluation?.mae?.toFixed?.(3)} / {result.evaluation?.rmse?.toFixed?.(3)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">{t('predictive.rows')}</div>
              <div className="mt-1 font-semibold">
                {result.evaluation?.train_rows} / {result.evaluation?.test_rows}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">{t('common.provenance')}: {result.provenance}</div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 font-medium">{t('predictive.forecast')}</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="upper" stroke="none" fill="#93C5FD55" />
                  <Area type="monotone" dataKey="lower" stroke="none" fill="#FFFFFF" />
                  <Line type="monotone" dataKey="predicted" stroke="#2563EB" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            {!!result.warnings?.length && (
              <div className="mt-3 text-xs text-amber-700">
                {t('predictive.warning')} {result.warnings.join(' ')}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-1 font-medium text-[#182230]">{t('predictive.evaluation')}</div>
            <p className="mb-4 text-sm text-slate-500">{t('predictive.evalSummary')}</p>
            {(() => {
              const ev: any = result.evaluation || {};
              const r2 = typeof ev.r2 === 'number' ? ev.r2 : null;
              const reliability = r2 == null ? { label: t('predictive.evalNotAvailable'), cls: 'bg-slate-100 text-slate-600' }
                : r2 >= 0.5 ? { label: t('predictive.evalGood'), cls: 'bg-emerald-50 text-emerald-700' }
                : r2 >= 0 ? { label: t('predictive.evalModerate'), cls: 'bg-amber-50 text-amber-700' }
                : { label: t('predictive.evalLow'), cls: 'bg-red-50 text-red-700' };
              const fmtModel = (m: string) => ({ RandomForestRegressor: 'Random Forest', LinearRegression: 'Linear Regression', GradientBoostingRegressor: 'Gradient Boosting' } as any)[m] || m;
              const fmtNum = (v: any, d = 2) => typeof v === 'number' && Number.isFinite(v) ? v.toFixed(d) : t('predictive.evalNotAvailable');
              const interval = ev.interval_method === 'residual_quantile' ? t('predictive.intervalSupported') : ev.interval_method === 'not_supported_insufficient_history' ? t('predictive.intervalInsufficient') : (ev.interval_method || t('predictive.evalNotAvailable'));
              return (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${reliability.cls}`}>{reliability.label}</span>
                    <span className="text-xs text-slate-400">{t('predictive.evalInterval')}: {interval}</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      [t('predictive.evalSelected'), fmtModel(ev.selected_model || result.model_name)],
                      [t('predictive.evalMAE'), fmtNum(ev.mae)],
                      [t('predictive.evalRMSE'), fmtNum(ev.rmse)],
                      [t('predictive.evalR2'), fmtNum(ev.r2, 3)],
                      [t('predictive.evalTrain'), ev.train_rows ?? '—'],
                      [t('predictive.evalTest'), ev.test_rows ?? '—'],
                    ].map(([k, v]) => (
                      <div key={String(k)} className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                        <div className="text-[11px] uppercase tracking-wide text-slate-400">{k}</div>
                        <div className="mt-1 text-sm font-semibold text-[#182230]">{String(v)}</div>
                      </div>
                    ))}
                  </div>
                  {!!ev.candidates?.length && (
                    <div>
                      <div className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">{t('predictive.evalCandidates')}</div>
                      <div className="overflow-auto rounded-xl border border-slate-100">
                        <table className="min-w-full text-sm">
                          <thead className="bg-slate-50 text-left text-slate-500">
                            <tr>
                              <th className="px-3 py-2 font-medium">{t('predictive.model')}</th>
                              <th className="px-3 py-2 font-medium">{t('predictive.evalMAE')}</th>
                              <th className="px-3 py-2 font-medium">{t('predictive.evalRMSE')}</th>
                              <th className="px-3 py-2 font-medium">{t('predictive.evalR2')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {ev.candidates.map((c: any) => (
                              <tr key={c.model} className={`border-t border-slate-100 ${c.model === ev.selected_model ? 'bg-blue-50/40' : ''}`}>
                                <td className="px-3 py-2 font-medium text-[#182230]">{fmtModel(c.model)}{c.model === ev.selected_model ? ' ✓' : ''}</td>
                                <td className="px-3 py-2 text-slate-600">{fmtNum(c.mae)}</td>
                                <td className="px-3 py-2 text-slate-600">{fmtNum(c.rmse)}</td>
                                <td className="px-3 py-2 text-slate-600">{fmtNum(c.r2, 3)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </>
      )}
    </div>
  );
}
