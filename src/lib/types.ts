// Core domain types shared across data providers, analysis engines, and UI.

export type DataSource = "live" | "demo";

export interface Candle {
  time: string; // ISO date, YYYY-MM-DD
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type Sector =
  | "Financials"
  | "Information Technology"
  | "Energy"
  | "FMCG"
  | "Healthcare"
  | "Automobile"
  | "Metals & Mining"
  | "Industrials"
  | "Consumer Durables"
  | "Telecom"
  | "Utilities"
  | "Cement & Construction"
  | "Chemicals"
  | "Realty";

export interface StockMeta {
  symbol: string; // NSE symbol without suffix, e.g. "RELIANCE"
  yahooSymbol: string; // e.g. "RELIANCE.NS"
  name: string;
  sector: Sector;
  marketCapTier: "Large Cap" | "Mid Cap" | "Small Cap";
}

export interface Fundamentals {
  peRatio: number | null;
  pbRatio: number | null;
  roe: number | null; // percent
  debtToEquity: number | null;
  epsGrowthYoY: number | null; // percent
  revenueGrowthYoY: number | null; // percent
  profitMarginPct: number | null;
  dividendYieldPct: number | null;
  marketCapCr: number | null; // in INR crores
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
}

export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePct: number;
  currency: string;
}

export interface StockProfile {
  meta: StockMeta;
  quote: StockQuote;
  fundamentals: Fundamentals;
  candles: Candle[];
  source: DataSource;
}

export interface IndicatorSeries {
  sma20: (number | null)[];
  sma50: (number | null)[];
  sma200: (number | null)[];
  ema20: (number | null)[];
  rsi14: (number | null)[];
  macd: { MACD?: number; signal?: number; histogram?: number }[];
  bollinger: { upper?: number; middle?: number; lower?: number }[];
  avgVolume20: (number | null)[];
}

export interface DetectedPattern {
  index: number; // index into candles array (last candle of the pattern)
  time: string;
  patternId: string;
  patternName: string;
  bias: "bullish" | "bearish" | "neutral";
  reliability: "low" | "medium" | "high";
  explanation: string;
}

export interface TechnicalSignal {
  key: string;
  label: string;
  status: "bullish" | "bearish" | "neutral";
  detail: string;
}

export interface ScoreBreakdown {
  score: number; // 0-100
  label: "Strong" | "Good" | "Neutral" | "Weak" | "Poor";
  signals: TechnicalSignal[];
}

export interface StockAnalysis {
  profile: StockProfile;
  indicators: IndicatorSeries;
  patterns: DetectedPattern[];
  technical: ScoreBreakdown;
  fundamental: ScoreBreakdown;
  composite: ScoreBreakdown;
}

export type FundCategory =
  | "Large Cap"
  | "Flexi Cap"
  | "Mid Cap"
  | "Small Cap"
  | "ELSS"
  | "Index Fund"
  | "Hybrid"
  | "Debt";

export interface FundMeta {
  schemeCode: string;
  name: string;
  category: FundCategory;
  riskLevel: "Low" | "Moderate" | "High" | "Very High";
}

export interface FundNavPoint {
  date: string; // YYYY-MM-DD
  nav: number;
}

export interface FundReturns {
  cagr1y: number | null;
  cagr3y: number | null;
  cagr5y: number | null;
  volatilityPct: number | null; // annualized stddev of daily returns
  maxDrawdownPct: number | null;
}

export interface FundProfile {
  meta: FundMeta;
  navHistory: FundNavPoint[];
  returns: FundReturns;
  latestNav: number;
  source: DataSource;
}

export interface FundAnalysis {
  profile: FundProfile;
  score: ScoreBreakdown;
}

// Lightweight projections of StockAnalysis/FundAnalysis used by the
// strategy builder so the client only receives the handful of fields it
// actually needs to rank and pick instruments — not full candle/NAV history.
export interface StockPickCandidate {
  symbol: string;
  name: string;
  sector: Sector;
  marketCapTier: StockMeta["marketCapTier"];
  compositeScore: number;
  compositeLabel: ScoreBreakdown["label"];
}

export interface FundPickCandidate {
  schemeCode: string;
  name: string;
  category: FundCategory;
  score: number;
  scoreLabel: ScoreBreakdown["label"];
  cagr3y: number | null;
}

export type RiskProfile = "Conservative" | "Moderate" | "Aggressive";
export type InvestmentFrequency = "One-time (Lumpsum)" | "Monthly (SIP)" | "Weekly (SIP)";
export type InvestmentHorizon = "Short (< 2 yrs)" | "Medium (2-5 yrs)" | "Long (5+ yrs)";

export interface StrategyInput {
  amount: number;
  frequency: InvestmentFrequency;
  riskProfile: RiskProfile;
  horizon: InvestmentHorizon;
}

export interface AllocationSlice {
  bucket: "Large Cap Stocks" | "Mid/Small Cap Stocks" | "Mutual Funds" | "Debt/Liquid" | "Gold/Other";
  percent: number;
  amount: number;
  rationale: string;
}

export interface PickAllocation {
  symbolOrCode: string;
  name: string;
  kind: "stock" | "fund";
  weightPct: number;
  amount: number;
  rationale: string;
}

export interface StrategyPlan {
  input: StrategyInput;
  allocation: AllocationSlice[];
  picks: PickAllocation[];
  notes: string[];
  rebalanceFrequency: string;
}
