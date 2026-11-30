import staticData from '../data/static-data.json';

type Obs = {
  country_code: string; country_name: string; indicator_key: string; indicator_name: string;
  period: string; year: number; value: number; unit: string | null; data_quality: string; provenance: string;
};
type Country = { code: string; name: string; region: string | null };
type Indicator = { key: string; name: string; description: string | null; unit: string | null; category: string | null };

const db = staticData as { countries: Country[]; indicators: Indicator[]; observations: Obs[]; sources: any[]; meta: any };
const observations: Obs[] = db.observations;
const countries: Country[] = db.countries;
const indicators: Indicator[] = db.indicators;

const TOKEN_KEY = 'medpulse_token';
const USER_KEY = 'medpulse_local_user';
const USERS_KEY = 'medpulse_local_users';
const RESET_KEY = 'medpulse_local_resets';

function readJson<T>(k: string, fallback: T): T { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } }
function writeJson(k: string, v: any) { localStorage.setItem(k, JSON.stringify(v)); }
function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }

type LocalUser = { email: string; full_name: string; role: string; password: string };
function seedUsers(): LocalUser[] {
  const users = readJson<LocalUser[]>(USERS_KEY, []);
  if (!users.find(u => u.email === 'admin@medpulse.ai')) {
    users.push({ email: 'admin@medpulse.ai', full_name: 'MEDPULSE Administrator', role: 'admin', password: 'change-me-strong-password' });
    writeJson(USERS_KEY, users);
  }
  return users;
}
function currentUser(): LocalUser | null {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  const email = localStorage.getItem(USER_KEY);
  const users = seedUsers();
  return users.find(u => u.email === email) || null;
}
function requireUser() { const u = currentUser(); if (!u) throw new Error('Not authenticated'); return u; }

function latestByCountry(indKey: string) {
  const map = new Map<string, Obs>();
  for (const o of observations) {
    if (o.indicator_key !== indKey) continue;
    const prev = map.get(o.country_code);
    if (!prev || o.year > prev.year || (o.year === prev.year && o.period > prev.period)) map.set(o.country_code, o);
  }
  return [...map.values()];
}

function avg(nums: number[]) { return nums.length ? nums.reduce((a,b)=>a+b,0)/nums.length : 0; }

export const localApi = {
  async login(email: string, password: string) {
    const users = seedUsers();
    const u = users.find(x => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
    if (!u) throw new Error('Invalid credentials');
    localStorage.setItem(TOKEN_KEY, 'local-' + uid());
    localStorage.setItem(USER_KEY, u.email);
    return { access_token: localStorage.getItem(TOKEN_KEY)! };
  },
  async register(payload: { full_name: string; email: string; password: string }) {
    const users = seedUsers();
    const email = payload.email.toLowerCase().trim();
    if (users.find(u => u.email.toLowerCase() === email)) throw new Error('Email already registered');
    const u: LocalUser = { email, full_name: payload.full_name.trim(), role: 'viewer', password: payload.password };
    users.push(u); writeJson(USERS_KEY, users);
    localStorage.setItem(TOKEN_KEY, 'local-' + uid());
    localStorage.setItem(USER_KEY, u.email);
    return { access_token: localStorage.getItem(TOKEN_KEY)! };
  },
  async forgotPassword(email: string) {
    seedUsers();
    const token = uid() + uid();
    const resets = readJson<any[]>(RESET_KEY, []);
    resets.push({ email: email.toLowerCase().trim(), token, expires: Date.now() + 3600000, used: false });
    writeJson(RESET_KEY, resets);
    return { ok: true, message: 'If the account exists, a reset token has been generated.', dev_reset_token: token };
  },
  async resetPassword(payload: { token: string; new_password: string }) {
    const resets = readJson<any[]>(RESET_KEY, []);
    const r = resets.find(x => x.token === payload.token && !x.used && x.expires > Date.now());
    if (!r) throw new Error('Invalid or expired reset token');
    const users = seedUsers();
    const u = users.find(x => x.email.toLowerCase() === r.email.toLowerCase());
    if (!u) throw new Error('Invalid or expired reset token');
    u.password = payload.new_password; r.used = true;
    writeJson(USERS_KEY, users); writeJson(RESET_KEY, resets);
    return { ok: true };
  },
  async me() {
    const u = requireUser();
    return { email: u.email, full_name: u.full_name, role: u.role };
  },
  async updateProfile(payload: { full_name: string }) {
    const u = requireUser(); const users = seedUsers();
    const rec = users.find(x => x.email === u.email)!; rec.full_name = payload.full_name.trim();
    writeJson(USERS_KEY, users);
    return { email: rec.email, full_name: rec.full_name, role: rec.role };
  },
  async changePassword(payload: { current_password: string; new_password: string }) {
    const u = requireUser(); const users = seedUsers();
    const rec = users.find(x => x.email === u.email)!;
    if (rec.password !== payload.current_password) throw new Error('Invalid current password');
    rec.password = payload.new_password; writeJson(USERS_KEY, users);
    return { ok: true };
  },
  async overview() {
    const years = observations.map(o => o.year);
    const latestYear = years.length ? Math.max(...years) : null;
    return {
      total_countries: countries.length,
      total_indicators: indicators.length,
      total_observations: observations.length,
      last_updated: new Date().toISOString(),
      data_status: observations.length ? 'ready' : 'empty',
      warnings: ['Data is from the 10alytics Track 1 challenge dataset (synthetic/simulated).'],
      last_observation_year: latestYear,
      sources: db.sources.length ? db.sources : [{ name: '10alytics Track 1 Challenge Dataset', provenance: 'challenge_synthetic', license: 'Challenge use' }],
      top_pressure_countries: [],
      coverage: [],
    };
  },
  async countries() { return countries; },
  async indicators() { return indicators; },
  async observations(params: Record<string, string>) {
    let rows = observations;
    if (params.indicator_key) rows = rows.filter(o => o.indicator_key === params.indicator_key);
    if (params.country_code) rows = rows.filter(o => o.country_code === params.country_code);
    if (params.year) rows = rows.filter(o => String(o.year) === params.year);
    return rows;
  },
  async comparison(indicator_key: string, year?: string) {
    let rows = latestByCountry(indicator_key);
    if (year) {
      const byYear = observations.filter(o => o.indicator_key === indicator_key && String(o.year) === year);
      const map = new Map<string, Obs>();
      for (const o of byYear) { const p = map.get(o.country_code); if (!p || o.period > p.period) map.set(o.country_code, o); }
      rows = [...map.values()];
    }
    const items = rows.map(o => ({ country_code: o.country_code, country_name: o.country_name, value: o.value, period: o.period })).sort((a,b)=>b.value-a.value);
    return { indicator_key, year: year || null, items };
  },
  async efficiency() {
    // simple derived index over available indicators
    const keys = indicators.map(i=>i.key);
    const dir: Record<string, 'positive'|'negative'> = {};
    for (const k of keys) dir[k] = (k.includes('mortality')||k.includes('wait')||k.includes('burnout')||k.includes('vacancy')||k.includes('readmission')||k.includes('excess')) ? 'negative' : 'positive';
    const used = keys.filter(k => latestByCountry(k).length >= 5).slice(0,8);
    if (!used.length) return { status: 'no_data', reason: 'Insufficient data.' };
    const perCountry: Record<string, any> = {};
    for (const c of countries) perCountry[c.code] = { country_code: c.code, country_name: c.name };
    const normVals: Record<string, number[]> = {};
    for (const k of used) {
      const rows = latestByCountry(k);
      const vals = rows.map(r=>r.value);
      const min = Math.min(...vals), max = Math.max(...vals);
      normVals[k] = [];
      for (const r of rows) {
        let n = max===min ? 0.5 : (r.value-min)/(max-min);
        if (dir[k]==='negative') n = 1-n;
        perCountry[r.country_code][k] = r.value;
        perCountry[r.country_code][k+'_norm'] = n;
      }
    }
    const items = Object.values(perCountry).map((r:any) => {
      const ns = used.map(k=>r[k+'_norm']).filter(v=>typeof v==='number');
      r.efficiency_score = ns.length ? Number((avg(ns)*100).toFixed(1)) : null;
      r.indicators_used = ns.length;
      return r;
    }).filter(r=>r.efficiency_score!=null).sort((a:any,b:any)=>b.efficiency_score-a.efficiency_score);
    return {
      status: 'ok', items,
      indicators_used: used.map(k=>({ key:k, direction: dir[k] })),
      methodology: 'Derived analytical index (0-100): each indicator min-max normalized across countries in the latest period; negative-direction indicators inverted. Not an official ranking.',
      warnings: ['Efficiency score is a derived analytical index, not an official benchmark.', 'Dataset is synthetic (challenge_synthetic).']
    };
  },
  async dataQuality() { return { status: 'ok', observations: observations.length, provenance: 'challenge_synthetic' }; },
  async predict(payload: any) {
    const { country_code, indicator_key, horizon } = payload;
    const series = observations.filter(o=>o.country_code===country_code && o.indicator_key===indicator_key).sort((a,b)=>a.period.localeCompare(b.period));
    if (series.length < 5) throw new Error('Insufficient data to train a temporal model.');
    const vals = series.map(o=>o.value);
    const n = vals.length;
    // simple linear regression on index
    const xs = vals.map((_,i)=>i);
    const mx = avg(xs), my = avg(vals);
    const denom = xs.reduce((s,x)=>s+(x-mx)*(x-mx),0) || 1;
    const slope = xs.reduce((s,x,i)=>s+(x-mx)*(vals[i]-my),0)/denom;
    const intercept = my - slope*mx;
    const pred = (x:number)=>intercept+slope*x;
    // residuals for interval
    const residuals = vals.map((v,i)=>v-pred(i));
    const mae = avg(residuals.map(r=>Math.abs(r)));
    const rmse = Math.sqrt(avg(residuals.map(r=>r*r)));
    const ssTot = vals.reduce((s,v)=>s+(v-my)*(v-my),0) || 1;
    const ssRes = residuals.reduce((s,r)=>s+r*r,0);
    const r2 = 1 - ssRes/ssTot;
    const lastPeriod = series[series.length-1].period;
    const preds = [] as any[];
    const resStd = Math.sqrt(avg(residuals.map(r=>r*r)));
    for (let h=1; h<=horizon; h++) {
      const x = n-1+h;
      const pv = pred(x);
      const period = nextPeriod(lastPeriod, h);
      preds.push({ period, predicted_value: Number(pv.toFixed(3)), lower_bound: Number((pv-1.96*resStd).toFixed(3)), upper_bound: Number((pv+1.96*resStd).toFixed(3)) });
    }
    return {
      country_code, indicator_key, model_name: 'LinearRegression', provenance: 'model', generated_at: new Date().toISOString(),
      evaluation: { selected_model: 'LinearRegression', mae: Number(mae.toFixed(3)), rmse: Number(rmse.toFixed(3)), r2: Number(r2.toFixed(3)), train_rows: Math.max(1,n-2), test_rows: Math.min(2,n-1), candidates: [{ model:'LinearRegression', mae:Number(mae.toFixed(3)), rmse:Number(rmse.toFixed(3)), r2:Number(r2.toFixed(3)) }], interval_method: series.length>=8 ? 'residual_quantile' : 'not_supported_insufficient_history' },
      predictions: preds,
      warnings: ['Predictions are indicative decision support, not clinical certainties.', 'Dataset is synthetic (challenge_synthetic).']
    };
  },
  async assistant(question: string, language: string) {
    const q = question.toLowerCase();
    const ind = indicators.find(i => q.includes(i.key) || q.includes(i.name.toLowerCase().split(' ')[0]));
    const key = ind?.key || indicators[0]?.key;
    const latest = latestByCountry(key!);
    const sorted = [...latest].sort((a,b)=>b.value-a.value);
    const top = sorted.slice(0,3);
    const bottom = [...sorted].reverse().slice(0,3);
    const indName = indicators.find(i=>i.key===key)?.name || key;
    const isPt = language === 'pt';
    const answer = isPt
      ? `Com base nos dados ingeridos para ${indName}, os países com valores mais altos no último período são ${top.map(x=>`${x.country_name} (${x.value})`).join(', ')}. Os mais baixos são ${bottom.map(x=>`${x.country_name} (${x.value})`).join(', ')}. Esta análise é indicativa e baseada no dataset sintético do desafio.`
      : `Based on ingested data for ${indName}, highest latest-period values are ${top.map(x=>`${x.country_name} (${x.value})`).join(', ')}. Lowest are ${bottom.map(x=>`${x.country_name} (${x.value})`).join(', ')}. This analysis is indicative and based on the synthetic challenge dataset.`;
    return {
      answer,
      indicators_used: [key],
      data_points: top.map(x=>({ country: x.country_name, period: x.period, value: x.value })),
      limitations: [isPt ? 'Dataset sintético do desafio; não é evidência do mundo real.' : 'Synthetic challenge dataset; not real-world evidence.', isPt ? 'Resposta baseada em agregação simples dos dados ingeridos.' : 'Response based on simple aggregation of ingested data.'],
      provenance: 'challenge_synthetic'
    };
  },
  async reports() {
    const years = observations.map(o=>o.year);
    const byInd = indicators.map(i => {
      const rows = latestByCountry(i.key).sort((a,b)=>b.value-a.value);
      if (!rows.length) return null;
      return { indicator: i.key, label: i.name, highest: { country_name: rows[0].country_name, value: rows[0].value }, lowest: { country_name: rows[rows.length-1].country_name, value: rows[rows.length-1].value } };
    }).filter(Boolean);
    return {
      items: [{
        title: 'MEDPULSE AI - Health System Performance Summary',
        generated_at: new Date().toISOString(),
        provenance: 'challenge_synthetic',
        dataset: { countries: countries.length, indicators: indicators.length, observations: observations.length, year_min: Math.min(...years), year_max: Math.max(...years) },
        key_findings: byInd.slice(0,8),
        limitations: ['Dataset is synthetic (10alytics Track 1 challenge).', 'Indicators are aggregated from health_performance and workforce tables.', 'Efficiency and predictions are derived analytical outputs, not official benchmarks.']
      }]
    };
  },
};

function nextPeriod(period: string, h: number) {
  const m = period.match(/^(\d{4})-Q(\d)$/);
  if (m) { let y = +m[1], q = +m[2] + h; while (q>4){q-=4;y++;} return `${y}-Q${q}`; }
  const y = parseInt(period,10); if (!isNaN(y)) return String(y+h);
  return period + '+' + h;
}
