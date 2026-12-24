import {cleanup, render, screen} from '@testing-library/react';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import {afterEach, expect, test, vi} from 'vitest';
import App from './App';
import GigaPump from './GigaPump';
import Metronome from './Metronome';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test('renders home link to giga pump page', () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<App />} />
      </Routes>
    </MemoryRouter>
  );
  expect(screen.getByRole('heading', {name: 'The Lookout'})).toBeTruthy();
  expect(screen.getByRole('link', {name: /giga pump monitor/i})).toBeTruthy();
  expect(screen.getByRole('link', {name: /metronome/i})).toBeTruthy();
  expect(screen.getByRole('link', {name: /chat room/i})).toBeTruthy();
});

test('renders metronome with configurable bpm', () => {
  render(
    <MemoryRouter initialEntries={['/metronome']}>
      <Routes>
        <Route path="/metronome" element={<Metronome />} />
      </Routes>
    </MemoryRouter>
  );
  expect(screen.getByRole('heading', {name: 'Danny DeVito Metronome'})).toBeTruthy();
  expect(screen.getByRole('button', {name: 'Start'})).toBeTruthy();
  expect(screen.getByRole('slider', {name: /beats per minute/i})).toBeTruthy();
  expect(screen.getByAltText(/danny devito swinging/i)).toBeTruthy();
});

test('shows giga pump when S&P 500 is up more than 0.5%', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({
      symbol: '^GSPC',
      price: 5000,
      changePercent: 0.82,
      asOf: 1700000000,
    }),
  } as Response);

  render(
    <MemoryRouter initialEntries={['/giga-pump']}>
      <Routes>
        <Route path="/giga-pump" element={<GigaPump />} />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByText('YES. GIGA PUMP.')).toBeTruthy();
  expect(screen.getByAltText('Danny DeVito giving a thumbs up')).toBeTruthy();
  expect(screen.getByText('+0.82%')).toBeTruthy();
  expect(globalThis.fetch).toHaveBeenCalledWith('https://api.thelookout.dev/api/sp500', {
    cache: 'no-store',
  });
});

test('shows no giga pump when S&P 500 is up 0.5% or less', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({
      symbol: '^GSPC',
      price: 5000,
      changePercent: 0.5,
      asOf: 1700000000,
    }),
  } as Response);

  render(
    <MemoryRouter initialEntries={['/giga-pump']}>
      <Routes>
        <Route path="/giga-pump" element={<GigaPump />} />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByText('No giga pump.')).toBeTruthy();
  expect(screen.queryByAltText('Danny DeVito giving a thumbs up')).toBeNull();
});
