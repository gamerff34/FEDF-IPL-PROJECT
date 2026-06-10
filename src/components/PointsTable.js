import React, { useState, useEffect } from 'react';
import '../styles/PointsTable.css';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';
import { buildApiUrl } from '../api';

const PointsTable = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      setLoading(true);
      setError(null);
      const fetchUrl = buildApiUrl('/ipl-2026-points-table');
      console.log('PointsTable fetch URL:', fetchUrl);
      try {
        const res = await fetch(fetchUrl, {
          signal: controller.signal,
        });
        if (!res.ok) {
          const body = await res.text();
          console.error('PointsTable fetch failed', res.status, body);
          throw new Error(`PointsTable fetch failed (${res.status}): ${body}`);
        }
        const json = await res.json();
        console.log('Points Table response:', json);
        setData(json);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('PointsTable error:', err);
          setError(err.message || 'Something went wrong');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    return () => controller.abort();
  }, []);

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return <div>No data</div>;

  const pointsData = Object.entries(data.points_table || {}).map(([id, team]) => ({
    id,
    teamName: team.Name || id,
    played: team.Played ?? team.Matches ?? 0,
    won: team.Won ?? 0,
    lost: team.Loss ?? team.Lost ?? 0,
    nr: team['No Result'] ?? team.NR ?? 0,
    points: team.Points ?? 0,
    nrr: team['Net Run Rate'] ?? team.NRR ?? 0,
  }));

  const sortedData = [...pointsData].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    return b.nrr - a.nrr;
  });

  return (
    <div className="points-table">
      <h2>Points Table</h2>
      {/* <div className="sort-options">
        <label>Sort by: </label>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="position">Position</option>
          <option value="points">Points</option>
        </select>
      </div> */}
      <table className="points-table-table">
        <thead>
          <tr>
            <th>Position</th>
            <th>Team</th>
            <th>Matches</th>
            <th>Won</th>
            <th>Lost</th>
            <th>NR</th>
            <th>Points</th>
            <th>NRR</th>
          </tr>
        </thead>
        <tbody>
          {sortedData.map((team, index) => (
            <tr key={team.id} className={index < 4 ? 'top-four' : ''}>
              <td>{index + 1}</td>
              <td>{team.teamName}</td>
              <td>{team.played}</td>
              <td>{team.won}</td>
              <td>{team.lost}</td>
              <td>{team.nr}</td>
              <td>{team.points}</td>
              <td>{team.nrr}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PointsTable;