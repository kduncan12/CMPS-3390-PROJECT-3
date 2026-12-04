import './App.css'
import Home from './pages/Home'
import Room from './pages/Room'
import { Routes, Route } from 'react-router-dom';

function App() {
  return (
    <>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/room" element={<Room />} />
        </Routes>
      </main>
    </>
  );
}

export default App
