import './App.css'
import Home from './pages/Home'
import Room from './pages/Room'
import Game from './pages/Game'
import Bomb from './pages/Bomb'

import { Routes, Route } from 'react-router-dom';

function App() {
  return (
    <>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/room" element={<Room />} />
          <Route path="/play" element={<Game />} />
          <Route path="/bomb" element={<Bomb />} />

        </Routes>
      </main>
    </>
  );
}

export default App
