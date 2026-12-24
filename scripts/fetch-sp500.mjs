import fs from 'node:fs/promises';
import path from 'node:path';

const YAHOO_URL = 'https://query2.finance.yahoo.com/v8/finance/chart/%5EGSPC?interval=1d&range=2d';
const outPath = process.argv[2] || 'public/sp500.json';

const res = await fetch(YAHOO_URL, {
  headers: {
    'user-agent': 'Mozilla/5.0',
    accept: 'application/json',
  },
});

if (!res.ok) {
  throw new Error(`Yahoo Finance request failed (${res.status})`);
}

const data = await res.json();
const result = data?.chart?.result?.[0];
const meta = result?.meta;
const quote = result?.indicators?.quote?.[0];
const closes = Array.isArray(quote?.close)
  ? quote.close.filter((n) => typeof n === 'number' && Number.isFinite(n))
  : [];

if (!meta) {
  throw new Error('No market data returned from Yahoo Finance.');
}

const latestClose = closes.length > 0 ? closes[closes.length - 1] : null;
const previousBarClose = closes.length > 1 ? closes[closes.length - 2] : null;

const price =
  typeof meta.regularMarketPrice === 'number'
    ? meta.regularMarketPrice
    : typeof latestClose === 'number'
      ? latestClose
      : null;

// Prefer the actual daily-bar change (current vs previous close). Yahoo's
// regularMarketChangePercent/chartPreviousClose can be inconsistent around the
// close (e.g. post-close corrections), which caused a wrong 0.40% reading.
let changePercent;
if (typeof price === 'number' && typeof previousBarClose === 'number' && previousBarClose !== 0) {
  changePercent = ((price - previousBarClose) / previousBarClose) * 100;
} else if (
  typeof meta.regularMarketChangePercent === 'number' &&
  Number.isFinite(meta.regularMarketChangePercent)
) {
  changePercent = meta.regularMarketChangePercent;
} else if (
  typeof price === 'number' &&
  typeof meta.chartPreviousClose === 'number' &&
  meta.chartPreviousClose !== 0
) {
  changePercent = ((price - meta.chartPreviousClose) / meta.chartPreviousClose) * 100;
}

if (typeof changePercent !== 'number' || !Number.isFinite(changePercent)) {
  throw new Error("Could not determine today's S&P 500 change.");
}

const asOf =
  typeof meta.regularMarketTime === 'number'
    ? meta.regularMarketTime
    : Array.isArray(result?.timestamp) && result.timestamp.length > 0
      ? result.timestamp[result.timestamp.length - 1]
      : null;

const payload = {
  symbol: meta.symbol ?? '^GSPC',
  price,
  changePercent,
  asOf,
  fetchedAt: new Date().toISOString(),
};

await fs.mkdir(path.dirname(outPath), {recursive: true});
await fs.writeFile(outPath, JSON.stringify(payload) + '\n');
console.log(`Wrote ${outPath}: ${payload.changePercent.toFixed(2)}% (asOf=${asOf})`);
