import React, { useState, useEffect } from 'react';
import '../styles/Winners.css';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';
import { buildApiUrl } from '../api';

const Winners = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(buildApiUrl('/ipl-winners'), {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error('Network response was not ok');
        }
        const json = await res.json();
        console.log('Winners response:', json);
        setData(json);
      } catch (err) {
        if (err.name !== 'AbortError') {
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

  const winnersData = Object.entries(data.winners || {}).map(([year, info]) => ({
    year,
    winner: info.Winner || 'Unknown',
    runnerUp: info['Runner Up'] || info['Runner-up'] || info.RunnerUp || 'Unknown',
    wonBy: info['Won By'] || info['WonBy'] || 'Unknown',
    venue: info.Venue || 'Unknown',
  })).sort((a, b) => parseInt(b.year, 10) - parseInt(a.year, 10));

  const filteredData = winnersData;

  return (
    <div className="winners">
      <h2>IPL Winners</h2>
      {/* <div className="filter">
        <label>Filter by team: </label>
        <select value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)}>
          <option value="">All Teams</option>
          {teams.map(team => (
            <option key={team} value={team}>{team}</option>
          ))}
        </select>
      </div> */}
      <table className="winners-table">
        <thead>
          <tr>
            <th>Year</th>
            <th>Winner</th>
            <th>Runner-up</th>
            <th>Margin</th>
            <th>Venue</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.map((winner) => (
            <tr key={winner.year}>
              <td>{winner.year}</td>
              <td>{winner.winner}</td>
              <td>{winner.runnerUp}</td>
              <td>{winner.wonBy}</td>
              <td>{winner.venue}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Winners;