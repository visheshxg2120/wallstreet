export interface GlossaryTerm {
  term: string;
  category: "Fundamental" | "Technical" | "Mutual Funds" | "Investing Basics";
  definition: string;
}

export const GLOSSARY: GlossaryTerm[] = [
  { term: "P/E Ratio (Price-to-Earnings)", category: "Fundamental", definition: "Share price divided by earnings per share. Roughly, how many years of current profit you're paying for. Lower isn't automatically 'cheap' — compare against the company's own history and sector peers." },
  { term: "P/B Ratio (Price-to-Book)", category: "Fundamental", definition: "Share price divided by book value (net assets) per share. More useful for asset-heavy businesses like banks than for asset-light software companies." },
  { term: "ROE (Return on Equity)", category: "Fundamental", definition: "Net profit as a percentage of shareholder equity. Measures how efficiently a company turns the capital shareholders have put in into profit. Consistently high ROE (15%+) is a hallmark of quality businesses." },
  { term: "Debt-to-Equity", category: "Fundamental", definition: "Total debt divided by shareholder equity. Higher means more financial leverage and risk, especially in a rising interest-rate environment." },
  { term: "EPS (Earnings Per Share)", category: "Fundamental", definition: "Net profit divided by number of outstanding shares. EPS growth over time is a core driver of long-term share price appreciation." },
  { term: "Revenue Growth (YoY)", category: "Fundamental", definition: "How much a company's sales grew compared to the same period last year. Sustainable double-digit growth is a strong positive signal." },
  { term: "Profit Margin", category: "Fundamental", definition: "Net profit as a percentage of revenue. Shows how much of every rupee of sales actually becomes profit after all costs." },
  { term: "Dividend Yield", category: "Fundamental", definition: "Annual dividend per share divided by share price. Income-focused investors weigh this alongside growth prospects." },
  { term: "Market Capitalization", category: "Fundamental", definition: "Total value of a company's shares (share price × shares outstanding). In India: Large Cap (top 100 companies), Mid Cap (101-250), Small Cap (251+)." },
  { term: "RSI (Relative Strength Index)", category: "Technical", definition: "A momentum oscillator from 0-100. Above 70 is typically considered overbought, below 30 oversold. Useful for spotting stretched moves, not a standalone buy/sell signal." },
  { term: "Moving Average (SMA/EMA)", category: "Technical", definition: "The average closing price over a period (e.g. 20, 50, 200 days), smoothing out day-to-day noise to reveal the underlying trend. EMA weights recent prices more heavily than SMA." },
  { term: "Golden Cross / Death Cross", category: "Technical", definition: "A 'golden cross' is when a shorter moving average (e.g. 50-day) crosses above a longer one (e.g. 200-day) — often read as a bullish trend signal. A 'death cross' is the reverse, read as bearish." },
  { term: "MACD", category: "Technical", definition: "Moving Average Convergence Divergence — the difference between two EMAs, plotted with a signal line. When MACD crosses above its signal line, it's often read as bullish momentum; below, bearish." },
  { term: "Bollinger Bands", category: "Technical", definition: "Bands plotted 2 standard deviations above and below a moving average. Price near the upper band suggests a stretched/overbought move; near the lower band, oversold. Bands widen in volatile periods and narrow in calm ones." },
  { term: "Volume", category: "Technical", definition: "Number of shares traded in a period. Price moves on high volume are considered more meaningful/durable than the same move on low volume." },
  { term: "Support / Resistance", category: "Technical", definition: "Price levels where a stock has historically stopped falling (support) or stopped rising (resistance) — often because of concentrated buying or selling interest at that level." },
  { term: "SIP (Systematic Investment Plan)", category: "Mutual Funds", definition: "Investing a fixed amount at regular intervals (e.g. monthly) rather than all at once. Averages your purchase price over time (rupee-cost averaging) and removes the pressure of timing the market." },
  { term: "CAGR (Compound Annual Growth Rate)", category: "Mutual Funds", definition: "The smoothed annual growth rate an investment would need to go from its starting value to its ending value, assuming steady compounding. Standard way to compare returns over different time periods." },
  { term: "Expense Ratio", category: "Mutual Funds", definition: "The annual fee a mutual fund charges, as a percentage of your investment. Direct plans have lower expense ratios than Regular plans since they cut out distributor commissions." },
  { term: "Direct vs Regular Plan", category: "Mutual Funds", definition: "Direct plans are bought straight from the AMC with no distributor commission, meaning lower expense ratio and (over time) meaningfully higher compounded returns than the equivalent Regular plan." },
  { term: "NAV (Net Asset Value)", category: "Mutual Funds", definition: "The per-unit price of a mutual fund, calculated daily from the fund's total holdings value divided by units outstanding." },
  { term: "Expense/Drawdown", category: "Mutual Funds", definition: "Maximum drawdown is the largest peak-to-trough decline a fund has experienced. A fund with high returns but very deep drawdowns may be harder to hold through emotionally than one with steadier, lower returns." },
  { term: "Diversification", category: "Investing Basics", definition: "Spreading money across different stocks, sectors, and asset classes so that a bad outcome in any single holding doesn't sink the whole portfolio." },
  { term: "Asset Allocation", category: "Investing Basics", definition: "How you split your money across broad categories like equities, debt, and gold. Generally the single biggest driver of a portfolio's long-run risk and return." },
  { term: "Rebalancing", category: "Investing Basics", definition: "Periodically buying/selling to bring your portfolio back to its target allocation percentages, since winners grow to dominate a portfolio over time if left untouched." },
  { term: "Risk Tolerance", category: "Investing Basics", definition: "Your emotional and financial capacity to withstand portfolio declines without panic-selling. Should factor in both how you feel about volatility and how soon you'll actually need the money." },
];
