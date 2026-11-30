export type User = { email: string; full_name: string; role: string };
export type Overview = { total_countries: number; total_indicators: number; total_observations: number; last_updated: string | null; data_status: string; warnings: string[]; last_observation_year?: number | null; sources?: any[]; top_pressure_countries?: { country_code: string; country_name: string; year: number; value: number }[]; coverage?: { indicator_key: string; years: number }[] };
export type Country = { code: string; name: string; region?: string | null };
export type Indicator = { key: string; name: string; description?: string; unit?: string; category?: string };
export type Observation = { country_code: string; country_name: string; indicator_key: string; indicator_name: string; period: string; year: number; value: number; unit?: string; data_quality: string; provenance: string; source?: string | null };
export type PredictionResponse = { country_code: string; indicator_key: string; model_name: string; provenance: string; generated_at: string; evaluation?: any; predictions: { period: string; predicted_value: number; lower_bound?: number | null; upper_bound?: number | null }[]; warnings: string[] };
export type AssistantResponse = { answer: string; indicators_used: string[]; data_points: any[]; limitations: string[]; provenance: string };
