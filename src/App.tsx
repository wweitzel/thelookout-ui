import {Link} from 'react-router-dom';

export default function App() {
  return (
    <main style={{maxWidth: 600, margin: '20vh auto', padding: '0 1rem', textAlign: 'center'}}>
      <img src="/favicon.svg" alt="" width={120} height={120} />
      <h1>The Lookout</h1>
      <div style={{marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12}}>
        <Link to="/giga-pump">S&amp;P 500 Giga Pump monitor →</Link>
        <Link to="/metronome">Danny DeVito Metronome →</Link>
        <Link to="/chat">Chat Room →</Link>
        <Link to="/lookout">Lookout (game) →</Link>
      </div>
    </main>
  );
}
