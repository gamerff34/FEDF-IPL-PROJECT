import React, { useState, useEffect } from 'react';
import '../styles/Schedule.css';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';
import { buildApiUrl } from '../api';

const monthMap = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
};

const parseScheduleDate = (dateString) => {
  if (!dateString) return new Date(0);
  const parsed = Date.parse(dateString);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed);
  }

  const parts = dateString.trim().split(/\s+/);
  if (parts.length >= 3) {
    const [dayPart, monthPart, yearPart] = parts;
    const day = parseInt(dayPart, 10);
    const month = monthMap[monthPart.toLowerCase()];
    const year = parseInt(yearPart, 10);
    if (!Number.isNaN(day) && month >= 0 && !Number.isNaN(year)) {
      return new Date(year, month, day);
    }
  }

  return new Date(dateString);
};

const Schedule = () => {
  const [scheduleEntries, setScheduleEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [teamFilter, setTeamFilter] = useState('');
  const [venueFilter, setVenueFilter] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(buildApiUrl('/ipl-2026-schedule'), {
          signal: controller.signal,
        });
        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(`Network response was not ok (${res.status}): ${errorText}`);
        }
        const json = await res.json();
        console.log('Schedule response:', json);

        const entries = Object.entries(json.schedule || {}).map(([matchKey, match]) => ({
          id: matchKey,
          ...match,
        }));

        entries.sort((a, b) => {
          const dateA = parseScheduleDate(a.Date);
          const dateB = parseScheduleDate(b.Date);
          return dateA - dateB;
        });
        setScheduleEntries(entries);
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
  if (scheduleEntries.length === 0) return <div>No upcoming schedule available at the moment.</div>;

  const filteredData = scheduleEntries.filter(match => {
    const matchStr = match.Rival ? match.Rival.toLowerCase() : '';
    const teamMatch = teamFilter === '' || matchStr.includes(teamFilter.toLowerCase());
    const venueMatch = venueFilter === '' || match.Location === venueFilter;
    return teamMatch && venueMatch;
  });

  const venues = [...new Set(scheduleEntries.map(match => match.Location).filter(Boolean))];

  return (
    <div className="schedule">
      <h2>Schedule</h2>
      <div className="filters">
        <input
          type="text"
          placeholder="Filter by team"
          value={teamFilter}
          onChange={(e) => setTeamFilter(e.target.value)}
        />
        <select value={venueFilter} onChange={(e) => setVenueFilter(e.target.value)}>
          <option value="">All Venues</option>
          {venues.map(venue => (
            <option key={venue} value={venue}>{venue}</option>
          ))}
        </select>
      </div>
      <table className="schedule-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Match</th>
            <th>Time</th>
            <th>Venue</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.map((match) => (
            <tr key={match.id}>
              <td>{match.Date}</td>
              <td>{match.Rival}</td>
              <td>{match.Time}</td>
              <td>{match.Location}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Schedule;