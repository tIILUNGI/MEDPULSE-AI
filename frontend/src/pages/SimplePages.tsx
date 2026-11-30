import { useEffect, useState } from 'react';
import { FileSpreadsheet, FileText, Save, UserRound } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { api } from '../lib/api';
import { useI18n } from '../i18n';
import { useAuth } from '../auth/AuthContext';

export function Efficiency() {
  const { t } = useI18n();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.efficiency().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <Page title={t('efficiency.title')} subtitle={t('efficiency.subtitle')}><div className="rounded border border-red-100 bg-red-50 p-3 text-red-700">{error}</div></Page>;
  if (!data) return <Page title={t('efficiency.title')} subtitle={t('efficiency.subtitle')}><div className="text-slate-500">{t('common.loading')}</div></Page>;
  if (data.status !== 'ok') {
    return (
      <Page title={t('efficiency.title')} subtitle={t('efficiency.subtitle')}>
        <div className="rounded border border-amber-100 bg-amber-50 p-4 text-amber-800">
          {data.reason || t('efficiency.empty')}
        </div>
      </Page>
    );
  }

  const items = data.items || [];
  const indicators = data.indicators_used || [];
  return (
    <Page title={t('efficiency.title')} subtitle={t('efficiency.subtitle')}>
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{t('efficiency.methodology')}</div>
        <p className="mt-2 text-sm text-slate-600">{data.methodology}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {indicators.map((i: any) => (
            <span key={i.key} className={`rounded-full px-2 py-0.5 text-[11px] ${i.direction === 'positive' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
              {t(`indicator.${i.key}`, i.key)} {i.direction === 'positive' ? '↑' : '↓'}
            </span>
          ))}
        </div>
      </div>

      <div className="overflow-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">{t('common.country')}</th>
              <th className="px-4 py-3">{t('efficiency.score')}</th>
              {indicators.slice(0, 6).map((i: any) => <th key={i.key} className="px-4 py-3">{t(`indicator.${i.key}`, i.key)}</th>)}
            </tr>
          </thead>
          <tbody>
            {items.map((r: any) => (
              <tr key={r.country_code} className="border-t border-slate-100">
                <td className="px-4 py-2 font-medium text-[#182230]">{r.country_name}</td>
                <td className="px-4 py-2">
                  {r.efficiency_score != null ? (
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 rounded bg-slate-100"><div className="h-2 rounded bg-[#0D9488]" style={{ width: `${r.efficiency_score}%` }} /></div>
                      <span className="text-xs text-slate-600">{r.efficiency_score}</span>
                    </div>
                  ) : <span className="text-xs text-slate-400">N/A</span>}
                </td>
                {indicators.slice(0, 6).map((i: any) => <td key={i.key} className="px-4 py-2 text-slate-600">{r[i.key] != null ? Number(r[i.key]).toFixed(1) : '—'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!!data.warnings?.length && (
        <div className="rounded-lg border border-amber-100 bg-amber-50 p-4 text-xs text-amber-800">
          {data.warnings.map((w: string, i: number) => <div key={i}>{w}</div>)}
        </div>
      )}
    </Page>
  );
}

export function Resources() {
  const { t } = useI18n();
  return (
    <Page title={t('resources.title')} subtitle={t('resources.subtitle')}>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">
          {t('common.noData')}
        </div>
        <h2 className="mt-4 text-lg font-semibold text-[#0B1220]">{t('resources.empty')}</h2>
        <p className="mt-3 max-w-3xl text-[14px] leading-7 text-slate-600">{t('resources.detail')}</p>

        <div className="mt-8 border-t border-slate-100 pt-6">
          <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-slate-400">{t('resources.expectedTitle')}</div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {[t('resources.expected1'), t('resources.expected2'), t('resources.expected3')].map((item) => (
              <li key={item} className="rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-4 text-[13px] leading-6 text-slate-600">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Page>
  );
}

export function Reports() {
  const { t } = useI18n();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.reports().then(setData).catch((e) => setError(e.message));
  }, []);

  const report = data?.items?.[0];

  const downloadExcel = () => {
    if (!report) return;
    const wb = XLSX.utils.book_new();
    const summaryRows = [
      [report.title],
      [t('reports.generated'), report.generated_at],
      [t('common.provenance'), report.provenance],
      [],
      [t('reports.dataset')],
      [t('reports.countries'), report.dataset?.countries ?? ''],
      [t('reports.indicators'), report.dataset?.indicators ?? ''],
      [t('reports.observations'), report.dataset?.observations ?? ''],
      [t('reports.period'), `${report.dataset?.year_min ?? ''}?${report.dataset?.year_max ?? ''}`],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summaryRows), 'Summary');
    const findingRows = [
      [t('common.indicator'), t('reports.highest'), 'Value', t('reports.lowest'), 'Value'],
      ...(report.key_findings || []).map((f: any) => [
        f.label || f.indicator,
        f.highest?.country_name || '',
        f.highest?.value ?? '',
        f.lowest?.country_name || '',
        f.lowest?.value ?? '',
      ]),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(findingRows), 'Findings');
    const limRows = [[t('assistant.limitations')], ...(report.limitations || []).map((l: string) => [l])];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(limRows), 'Limitations');
    XLSX.writeFile(wb, 'medpulse-report.xlsx');
  };

  const downloadPdf = () => {
    if (!report) return;
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const margin = 40;
    let y = 48;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('MEDPULSE AI', margin, y);
    y += 24;
    doc.setFontSize(13);
    doc.text(report.title || t('reports.title'), margin, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(90);
    doc.text(`${t('reports.generated')}: ${report.generated_at || ''}   |   ${t('common.provenance')}: ${report.provenance || ''}`, margin, y);
    doc.setTextColor(20);
    y += 22;
    autoTable(doc, {
      startY: y,
      head: [[t('reports.dataset'), 'Value']],
      body: [
        [t('reports.countries'), String(report.dataset?.countries ?? '?')],
        [t('reports.indicators'), String(report.dataset?.indicators ?? '?')],
        [t('reports.observations'), String(report.dataset?.observations ?? '?')],
        [t('reports.period'), `${report.dataset?.year_min ?? ''}?${report.dataset?.year_max ?? ''}`],
      ],
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 6 },
      headStyles: { fillColor: [11, 18, 32] },
      margin: { left: margin, right: margin },
    });
    y = (doc as any).lastAutoTable.finalY + 20;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(t('reports.findings'), margin, y);
    y += 8;
    autoTable(doc, {
      startY: y,
      head: [[t('common.indicator'), t('reports.highest'), t('reports.lowest')]],
      body: (report.key_findings || []).map((f: any) => [
        f.label || f.indicator || '',
        `${f.highest?.country_name || ''} (${f.highest?.value ?? ''})`,
        `${f.lowest?.country_name || ''} (${f.lowest?.value ?? ''})`,
      ]),
      theme: 'striped',
      styles: { fontSize: 9, cellPadding: 6 },
      headStyles: { fillColor: [37, 99, 235] },
      margin: { left: margin, right: margin },
    });
    y = (doc as any).lastAutoTable.finalY + 20;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(t('assistant.limitations'), margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(60);
    const limText = (report.limitations || []).map((l: string) => `? ${l}`).join('\n');
    const lines = doc.splitTextToSize(limText || '?', 515);
    doc.text(lines, margin, y + 16);
    doc.save('medpulse-report.pdf');
  };

  return (
    <Page title={t('reports.title')} subtitle={t('reports.subtitle')}>
      {error && <div className="rounded border border-red-100 bg-red-50 p-3 text-red-700">{error}</div>}
      {!data && !error && <div className="text-slate-500">{t('common.loading')}</div>}
      {data && !report && <div className="rounded border border-amber-100 bg-amber-50 p-4 text-amber-800">{data.note || t('common.noData')}</div>}
      {report && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4">
            <div>
              <div className="font-semibold text-[#182230]">{report.title}</div>
              <div className="text-xs text-slate-500">{t('reports.generated')}: {report.generated_at} ? {t('common.provenance')}: {report.provenance}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={downloadExcel} className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
                <FileSpreadsheet size={16} /> {t('reports.downloadExcel')}
              </button>
              <button onClick={downloadPdf} className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-blue-600">
                <FileText size={16} /> {t('reports.downloadPdf')}
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            {[
              [t('reports.countries'), report.dataset?.countries],
              [t('reports.indicators'), report.dataset?.indicators],
              [t('reports.observations'), report.dataset?.observations],
              [t('reports.period'), `${report.dataset?.year_min}?${report.dataset?.year_max}`],
            ].map(([k, v]) => (
              <div key={String(k)} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="text-xs text-slate-500">{k}</div>
                <div className="mt-1 text-xl font-semibold">{String(v ?? '?')}</div>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="mb-3 font-medium text-[#182230]">{t('reports.findings')}</div>
            <div className="space-y-3">
              {(report.key_findings || []).map((f: any) => (
                <div key={f.indicator} className="rounded border border-slate-100 bg-slate-50 p-3 text-sm">
                  <div className="font-medium">{f.label}</div>
                  <div className="text-slate-600">{t('reports.highest')}: {f.highest?.country_name} ({f.highest?.value}) ? {t('reports.lowest')}: {f.lowest?.country_name} ({f.lowest?.value})</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
            <div className="mb-2 font-medium text-[#182230]">{t('assistant.limitations')}</div>
            <ul className="list-disc space-y-1 pl-5">
              {(report.limitations || []).map((l: string, i: number) => <li key={i}>{l}</li>)}
            </ul>
          </div>
        </>
      )}
    </Page>
  );
}

export function Settings() {
  const { t } = useI18n();
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => { setFullName(user?.full_name || ''); }, [user?.full_name]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(''); setProfileErr(''); setSavingProfile(true);
    try {
      await api.updateProfile({ full_name: fullName.trim() });
      await refreshUser();
      setProfileMsg(t('settings.profileSaved'));
    } catch (err: any) {
      setProfileErr(err.message || t('common.error'));
    } finally { setSavingProfile(false); }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(''); setPwErr('');
    if (newPassword !== confirmPassword) { setPwErr(t('settings.passwordMismatch')); return; }
    setSavingPw(true);
    try {
      await api.changePassword({ current_password: currentPassword, new_password: newPassword });
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      setPwMsg(t('settings.passwordSaved'));
    } catch (err: any) {
      setPwErr(err.message || t('common.error'));
    } finally { setSavingPw(false); }
  };

  const inputCls = 'mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 text-[14px] text-[#0B1220] outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-4 focus:ring-[#2563EB]/10';

  return (
    <Page title={t('settings.title')} subtitle={t('settings.subtitle')}>
      <div className="grid gap-6 xl:grid-cols-2">
        <form onSubmit={saveProfile} className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#0B1220] text-white"><UserRound size={18} /></div>
            <div>
              <h2 className="text-base font-semibold text-[#0B1220]">{t('settings.profile')}</h2>
              <p className="text-xs text-slate-500">{t('settings.profileDesc')}</p>
            </div>
          </div>

          <label className="mt-6 block text-[13px] font-medium text-[#0B1220]">{t('settings.fullName')}
            <input className={inputCls} value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={2} />
          </label>
          <label className="mt-4 block text-[13px] font-medium text-[#0B1220]">{t('login.email')}
            <input className={`${inputCls} cursor-not-allowed text-slate-500`} value={user?.email || ''} disabled readOnly />
          </label>
          <label className="mt-4 block text-[13px] font-medium text-[#0B1220]">{t('settings.role')}
            <input className={`${inputCls} cursor-not-allowed text-slate-500`} value={user?.role || ''} disabled readOnly />
          </label>

          {profileErr && <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[13px] text-red-600">{profileErr}</div>}
          {profileMsg && <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-700">{profileMsg}</div>}

          <button disabled={savingProfile} className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[#0B1220] px-5 text-[14px] font-semibold text-white transition hover:bg-[#16233a] disabled:opacity-60">
            <Save size={16} /> {savingProfile ? t('common.loading') : t('settings.saveProfile')}
          </button>
        </form>

        <form onSubmit={savePassword} className="rounded-2xl border border-slate-200 bg-white p-6">
          <div>
            <h2 className="text-base font-semibold text-[#0B1220]">{t('settings.password')}</h2>
            <p className="text-xs text-slate-500">{t('settings.passwordDesc')}</p>
          </div>

          <label className="mt-6 block text-[13px] font-medium text-[#0B1220]">{t('settings.currentPassword')}
            <input type="password" className={inputCls} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required autoComplete="current-password" />
          </label>
          <label className="mt-4 block text-[13px] font-medium text-[#0B1220]">{t('settings.newPassword')}
            <input type="password" className={inputCls} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} autoComplete="new-password" />
          </label>
          <label className="mt-4 block text-[13px] font-medium text-[#0B1220]">{t('settings.confirmPassword')}
            <input type="password" className={inputCls} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} autoComplete="new-password" />
          </label>

          {pwErr && <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[13px] text-red-600">{pwErr}</div>}
          {pwMsg && <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-700">{pwMsg}</div>}

          <button disabled={savingPw} className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[#2563EB] px-5 text-[14px] font-semibold text-white transition hover:bg-blue-600 disabled:opacity-60">
            {savingPw ? t('common.loading') : t('settings.updatePassword')}
          </button>
        </form>
      </div>
    </Page>
  );
}

function Page({ children }: { children: React.ReactNode; title?: string; subtitle?: string }) {
  return <div className="space-y-6">{children}</div>;
}
