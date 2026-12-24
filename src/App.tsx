import {Link} from 'react-router-dom';

export default function App() {
  return (
    <main style={{maxWidth: 600, margin: '20vh auto', padding: '0 1rem', textAlign: 'center'}}>
      <img src="/favicon.svg" alt="" width={120} height={120} />
      <h1>The Lookout</h1>
      <p style={{marginTop: 24}}>
        <Link to="/giga-pump">S&amp;P 500 Giga Pump monitor →</Link>
      </p>
    </main>
  );
}
