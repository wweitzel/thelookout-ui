import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';

type MarketState =
  | {status: 'loading'}
  | {status: 'error'; message: string}
  | {
      status: 'ready';
      symbol: string;
      price: number;
      changePercent: number;
      isGigaPump: boolean;
      asOf: string;
    };

const GIGA_PUMP_THRESHOLD = 0.5;
const THUMBS_UP_GIF = 'https://media.giphy.com/media/111ebonMs90YLu/giphy.gif';
const SP500_API_URL = import.meta.env.VITE_SP500_API_URL || 'https://api.thelookout.dev/api/sp500';

type MarketData = {
  symbol?: string;
  price?: number | null;
  changePercent?: number;
  asOf?: number | string | null;
  fetchedAt?: string;
};

function parseMarketData(data: MarketData): Omit<MarketState & {status: 'ready'}, 'status'> {
  const changePercent = data.changePercent;
  if (typeof changePercent !== 'number' || !Number.isFinite(changePercent)) {
    throw new Error("Could not determine today's S&P 500 change.");
  }

  let asOfDate: Date | null = null;
  if (typeof data.asOf === 'number' && Number.isFinite(data.asOf)) {
    // Yahoo-style epoch seconds; also tolerate milliseconds.
    asOfDate = new Date(data.asOf > 10_000_000_000 ? data.asOf : data.asOf * 1000);
  } else if (typeof data.asOf === 'string') {
    const parsed = new Date(data.asOf);
    if (!Number.isNaN(parsed.getTime())) asOfDate = parsed;
  } else if (typeof data.fetchedAt === 'string') {
    const parsed = new Date(data.fetchedAt);
    if (!Number.isNaN(parsed.getTime())) asOfDate = parsed;
  }

  const asOf =
    (asOfDate ?? new Date()).toLocaleString('en-US', {
      timeZone: 'America/New_York',
      dateStyle: 'medium',
      timeStyle: 'short',
    }) + ' ET';

  return {
    symbol: data.symbol ?? '^GSPC',
    price: typeof data.price === 'number' ? data.price : NaN,
    changePercent,
    isGigaPump: changePercent > GIGA_PUMP_THRESHOLD,
    asOf,
  };
}

async function fetchSp500Change(): Promise<Omit<MarketState & {status: 'ready'}, 'status'>> {
  const res = await fetch(SP500_API_URL, {cache: 'no-store'});
  if (!res.ok) {
    throw new Error(`Market data request failed (${res.status})`);
  }
  const data = (await res.json()) as MarketData;
  return parseMarketData(data);
}

function formatPercent(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export default function GigaPump() {
  const [state, setState] = useState<MarketState>({status: 'loading'});

  useEffect(() => {
    let cancelled = false;
    fetchSp500Change()
      .then((result) => {
        if (!cancelled) setState({status: 'ready', ...result});
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : 'Failed to load market data.',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main
      style={{
        maxWidth: 760,
        margin: '8vh auto',
        padding: '0 1rem',
        textAlign: 'center',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <Link
        to="/"
        style={{
          position: 'fixed',
          top: 12,
          left: 12,
          fontSize: 13,
          color: '#6b7280',
          textDecoration: 'none',
        }}
      >
        ← The Lookout
      </Link>
      <p
        style={{
          marginBottom: 8,
          fontSize: 14,
          letterSpacing: 1,
          textTransform: 'uppercase',
          color: '#666',
        }}
      >
        S&amp;P 500 / current day
      </p>
      <h1 style={{fontSize: 'clamp(2rem, 6vw, 3.5rem)', margin: '0 0 16px'}}>Giga Pump Monitor</h1>
      <p style={{marginTop: 0, color: '#555'}}>
        Giga pump = S&amp;P 500 up more than {GIGA_PUMP_THRESHOLD.toFixed(2)}% today.
      </p>

      {state.status === 'loading' && (
        <p style={{fontSize: 18, marginTop: 32}}>Checking the market...</p>
      )}

      {state.status === 'error' && (
        <div
          style={{
            marginTop: 32,
            padding: 20,
            border: '1px solid #f2caca',
            background: '#fff7f7',
            borderRadius: 12,
          }}
        >
          <p style={{margin: 0, color: '#a12626', fontWeight: 600}}>
            Couldn&apos;t load market data
          </p>
          <p style={{margin: '8px 0 0', color: '#6b3a3a'}}>{state.message}</p>
        </div>
      )}

      {state.status === 'ready' && (
        <section style={{marginTop: 32}}>
          <div
            style={{
              display: 'inline-block',
              padding: '20px 28px',
              borderRadius: 16,
              background: state.isGigaPump ? '#f4fbf7' : '#ffffff',
              border: `1px solid ${state.isGigaPump ? '#bfe3ca' : '#e5e7eb'}`,
              boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.04)',
              minWidth: 280,
              color: '#111827',
            }}
          >
            <div style={{fontSize: 14, color: '#666', marginBottom: 6}}>
              S&amp;P 500 ({state.symbol})
            </div>
            <div style={{fontSize: 40, fontWeight: 700, lineHeight: 1.1}}>
              {Number.isFinite(state.price)
                ? state.price.toLocaleString('en-US', {maximumFractionDigits: 2})
                : '—'}
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 10,
                color:
                  state.changePercent > 0
                    ? '#137a3a'
                    : state.changePercent < 0
                      ? '#b42318'
                      : '#555',
              }}
            >
              {formatPercent(state.changePercent)}
            </div>
            <div style={{fontSize: 13, color: '#666', marginTop: 10}}>As of {state.asOf}</div>
          </div>

          <div style={{marginTop: 36}}>
            {state.isGigaPump ? (
              <>
                <h2
                  style={{fontSize: 'clamp(2rem, 7vw, 4rem)', margin: '0 0 8px', color: '#137a3a'}}
                >
                  YES. GIGA PUMP.
                </h2>
                <p style={{marginTop: 0, color: '#2f6a46', fontSize: 18}}>
                  The S&amp;P 500 is up more than 0.50% on the day.
                </p>
                <img
                  src={THUMBS_UP_GIF}
                  alt="Danny DeVito giving a thumbs up"
                  width={420}
                  style={{
                    maxWidth: '100%',
                    height: 'auto',
                    borderRadius: 12,
                    marginTop: 16,
                    boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
                  }}
                />
              </>
            ) : (
              <>
                <h2
                  style={{fontSize: 'clamp(1.8rem, 6vw, 3rem)', margin: '0 0 8px', color: '#555'}}
                >
                  No giga pump.
                </h2>
                <p style={{marginTop: 0, color: '#666', fontSize: 18}}>
                  {state.changePercent > 0
                    ? `Green day, but not giga. Needs to clear +${GIGA_PUMP_THRESHOLD.toFixed(2)}%.`
                    : state.changePercent === 0
                      ? 'Flat. No pump.'
                      : 'Red day. No pump.'}
                </p>
              </>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
