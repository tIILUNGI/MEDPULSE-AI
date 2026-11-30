import { useState } from 'react';
import { api } from '../lib/api';
import { useI18n } from '../i18n';
import type { AssistantResponse } from '../types';

export function Assistant() {
  const { t, lang } = useI18n();
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<AssistantResponse | null>(null);
  const [error, setError] = useState('');

  const ask = async () => {
    setLoading(true);
    setError('');
    try {
      setRes(await api.assistant(q, lang) as any);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <textarea
          className="w-full rounded-md border border-slate-300 p-3 text-sm"
          rows={4}
          placeholder={t('assistant.example')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="mt-3 flex items-center gap-3">
          <button
            onClick={ask}
            disabled={loading || q.trim().length < 3}
            className="rounded-md bg-[#2563EB] px-4 py-2 text-white disabled:opacity-60"
          >
            {loading ? t('assistant.analyzing') : t('assistant.ask')}
          </button>
          <span className="text-xs text-slate-500">{t('assistant.groundedNote')}</span>
        </div>
      </div>

      {error && <div className="rounded border border-red-100 bg-red-50 p-3 text-red-700">{error}</div>}

      {res && (
        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
          <div>
            <div className="mb-1 text-xs uppercase text-slate-500">{t('assistant.answer')}</div>
            <p className="text-sm leading-6">{res.answer}</p>
          </div>
          <div>
            <div className="mb-1 text-xs uppercase text-slate-500">{t('assistant.indicators')}</div>
            <div className="text-sm">
              {res.indicators_used.map((key) => t(`indicator.${key}`, key)).join(', ') || t('common.noData')}
            </div>
          </div>
          {!!res.data_points?.length && (
            <div>
              <div className="mb-2 text-xs uppercase text-slate-500">{t('assistant.dataPoints')}</div>
              <div className="overflow-auto rounded-xl border border-slate-100">
                <table className="min-w-full text-sm">
                  <tbody>
                    {res.data_points.slice(0, 8).map((dp: any, i: number) => (
                      <tr key={i} className="border-t border-slate-100 first:border-t-0">
                        {Object.entries(dp).slice(0, 4).map(([k, v]) => (
                          <td key={k} className="px-3 py-2">
                            <div className="text-[10px] uppercase tracking-wide text-slate-400">{k}</div>
                            <div className="text-slate-700">{typeof v === 'number' ? v.toLocaleString() : String(v ?? '—')}</div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <div>
            <div className="mb-1 text-xs uppercase text-slate-500">{t('assistant.limitations')}</div>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
              {res.limitations.map((limitation, index) => <li key={index}>{limitation}</li>)}
            </ul>
          </div>
          <div className="text-xs text-slate-400">{t('common.provenance')}: {res.provenance}</div>
        </div>
      )}
    </div>
  );
}
