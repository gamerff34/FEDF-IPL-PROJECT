import React, { useState, useEffect } from 'react';
import '../styles/LiveScores.css';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';
import { buildApiUrl } from '../api';

const endpoints = {
  s: '/ipl-2026-live-score',
};

const LiveScores = ({ variant = 's' }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentVariant] = useState(variant);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      setLoading(true);
      setError(null);
      const fetchUrl = buildApiUrl(endpoints[currentVariant]);
      console.log('LiveScores fetch URL:', fetchUrl);
      try {
        const res = await fetch(fetchUrl, {
          signal: controller.signal,
        });
        if (!res.ok) {
          const body = await res.text();
          console.error('LiveScores fetch failed', res.status, body);
          throw new Error(`LiveScores fetch failed (${res.status}): ${body}`);
        }
        const json = await res.json();
        console.log('Live Scores response:', json);
        setData(json);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('LiveScores error:', err);
          setError(err.message || 'Something went wrong');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    return () => controller.abort();
  }, [currentVariant]);

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return <div>No data</div>;

  const hasLiveScoreObject = data.live_score && typeof data.live_score === 'object' && !Array.isArray(data.live_score);
  const liveScoreEntries = Array.isArray(data.live_score)
    ? data.live_score
    : hasLiveScoreObject
    ? Object.values(data.live_score)
    : [];

  const matchesData = data.matches && typeof data.matches === 'object'
    ? Object.entries(data.matches).map(([matchId, match]) => ({ id: matchId, ...match }))
    : [];

  const isLiveAvailable = data.live_count > 0 || liveScoreEntries.length > 0;
  const displayMatches = isLiveAvailable ? liveScoreEntries : matchesData;

  const getStatusClass = (status) => {
    const lower = String(status || '').toLowerCase();
    if (lower.includes('live')) return 'status-pill status-live';
    if (lower.includes('upcoming') || lower.includes('scheduled') || lower.includes('start')) return 'status-pill status-upcoming';
    return 'status-pill status-completed';
  };

  return (
    <div className="live-scores">
      <h2>Live Scores</h2>
      {!isLiveAvailable && matchesData.length > 0 && (
        <p className="offline-message">No Live Matches Currently. Showing recent completed matches.</p>
      )}
      {!isLiveAvailable && matchesData.length === 0 && (
        <p className="offline-message">No live match data available at the moment.</p>
      )}
      <div className="matches">
        {displayMatches.map((match, index) => {
          const status = match.status || match.Status || data.status;
          const description = match.description || match.description || match.id || `Match ${index + 1}`;
          const teamA = match.team_1 || match.Team1 || match.Team_1 || 'Team 1';
          const teamB = match.team_2 || match.Team2 || match.Team_2 || 'Team 2';
          const scoreA = match.score_1 || match.Score1 || match.Score_1;
          const scoreB = match.score_2 || match.Score2 || match.Score_2;
          const venue = match.venue || match.Venue || match.location || match.Location || 'N/A';
          const matchDate = match.date || match.Date || null;
          const startTime = match.start_time || match.start_time_utc || match.StartTime || null;
          const result = match.result || match.Result || match['Result'] || null;

          return (
            <div key={match.id || index} className="match-card">
              <h3>{description}</h3>
              {status && (
                <p>
                  <span className={getStatusClass(status)}>{status}</span>
                </p>
              )}
              <p>{`${teamA} vs ${teamB}`}</p>
              {scoreA || scoreB ? (
                <p>
                  {teamA}: {scoreA || 'N/A'}
                  <br />
                  {teamB}: {scoreB || 'N/A'}
                </p>
              ) : (
                <p>Score: {match['First Innings'] || 'N/A'} / {match['Second Innings'] || 'N/A'}</p>
              )}
              {matchDate && <p>Date: {matchDate}</p>}
              {venue && <p>Venue: {venue}</p>}
              {result && <p>Result: {result}</p>}
              {startTime && <p>Start time: {startTime}</p>}
              <p>CR: {match.CR || 'N/A'}, RR: {match.RR || 'N/A'}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LiveScores;