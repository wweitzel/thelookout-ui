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
const meta = data?.chart?.result?.[0]?.meta;
if (!meta) {
  throw new Error('No market data returned from Yahoo Finance.');
}

let changePercent = meta.regularMarketChangePercent;
if (
  typeof changePercent !== 'number' &&
  typeof meta.regularMarketPrice === 'number' &&
  typeof meta.chartPreviousClose === 'number'
) {
  changePercent =
    ((meta.regularMarketPrice - meta.chartPreviousClose) / meta.chartPreviousClose) * 100;
}

if (typeof changePercent !== 'number' || !Number.isFinite(changePercent)) {
  throw new Error("Could not determine today's S&P 500 change.");
}

const payload = {
  symbol: meta.symbol ?? '^GSPC',
  price: typeof meta.regularMarketPrice === 'number' ? meta.regularMarketPrice : null,
  changePercent,
  asOf: typeof meta.regularMarketTime === 'number' ? meta.regularMarketTime : null,
  fetchedAt: new Date().toISOString(),
};

await fs.mkdir(path.dirname(outPath), {recursive: true});
await fs.writeFile(outPath, JSON.stringify(payload) + '\n');
console.log(`Wrote ${outPath}: ${payload.changePercent.toFixed(2)}%`);
