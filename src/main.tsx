import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';
import App from './App.tsx';
import ChatRoom from './ChatRoom.tsx';
import GigaPump from './GigaPump.tsx';
import './index.css';
import LookoutGame from './LookoutGame.tsx';
import Metronome from './Metronome.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/giga-pump" element={<GigaPump />} />
        <Route path="/giga pump" element={<GigaPump />} />
        <Route path="/metronome" element={<Metronome />} />
        <Route path="/chat" element={<ChatRoom />} />
        <Route path="/lookout" element={<LookoutGame />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
