import React from 'react';
import './App.css';
import Navbar from './components/Navbar';
import LiveScores from './components/LiveScores';
import Schedule from './components/Schedule';
import PointsTable from './components/PointsTable';
import Squads from './components/Squads';
import Winners from './components/Winners';
import { Routes, Route, Navigate } from 'react-router-dom';

function App() {
  return (
    <div className="App">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate replace to="/live" />} />
          <Route path="/live" element={<LiveScores />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/points" element={<PointsTable />} />
          <Route path="/squads" element={<Squads />} />
          <Route path="/winners" element={<Winners />} />
          <Route path="*" element={<Navigate replace to="/live" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
