import React from 'react';
import { NavLink } from 'react-router-dom';
import '../styles/Navbar.css';

const tabs = [
  { path: '/live', label: 'Live Scores' },
  { path: '/schedule', label: 'Schedule' },
  { path: '/points', label: 'Points Table' },
  { path: '/squads', label: 'Teams & Squads' },
  { path: '/winners', label: 'IPL Winners' },
];

const Navbar = () => {
  return (
    <nav className="navbar">
      <h1>IPL 2025 Dashboard</h1>
      <div className="tabs">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}
          >
            {tab.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default Navbar;