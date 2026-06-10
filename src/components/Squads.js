import React, { useState, useEffect } from 'react';
import '../styles/Squads.css';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';
import UncontrolledSearch from './UncontrolledSearch';
import { buildApiUrl } from '../api';
import { useAppContext } from '../contexts/AppContext';

const teamConfig = {
  mi: { name: 'Mumbai Indians' },
  rcb: { name: 'Royal Challengers Bengaluru' },
  csk: { name: 'Chennai Super Kings' },
  dc: { name: 'Delhi Capitals' },
  pbks: { name: 'Punjab Kings' },
  kkr: { name: 'Kolkata Knight Riders' },
  rr: { name: 'Rajasthan Royals' },
  srh: { name: 'Sunrisers Hyderabad' },
  gt: { name: 'Gujarat Titans' },
  lsg: { name: 'Lucknow Super Giants' },
};

const teamOrder = ['mi', 'rcb', 'csk', 'dc', 'pbks', 'kkr', 'rr', 'srh', 'gt', 'lsg'];

const Squads = () => {
  const { selectedTeamCode, setSelectedTeamCode } = useAppContext();
  const [squadData, setSquadData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [pbksApiCode, setPbksApiCode] = useState('pbks');

  useEffect(() => {
    const controller = new AbortController();
    const actualTeamCode = selectedTeamCode === 'pbks' ? pbksApiCode : selectedTeamCode;

    async function fetchSquad() {
      setLoading(true);
      setError(null);
      setSquadData([]);

      async function loadSquad(code) {
        const response = await fetch(buildApiUrl(`/squad/${code}`), {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Fetch failed with status ${response.status}`);
        }

        const json = await response.json();
        console.log(`Squad response for ${code}:`, json);

        if (json.status_code !== 200 || !json.squad || typeof json.squad !== 'object') {
          throw new Error('Could not load squad data');
        }

        return json.squad;
      }

      try {
        let squadObject = await loadSquad(actualTeamCode);

        if (selectedTeamCode === 'pbks' && actualTeamCode === 'pbks') {
          try {
            // If pbks endpoint works, use it.
            squadObject = await loadSquad('pbks');
          } catch (firstError) {
            console.warn('pbks endpoint failed, trying pk fallback', firstError.message);
            squadObject = await loadSquad('pk');
            setPbksApiCode('pk');
          }
        }

        const players = Object.values(squadObject).map((player) => ({
          ...player,
        }));
        setSquadData(players);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Squad fetch error:', err);
          setError('Could not load squad for this team. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchSquad();
    return () => controller.abort();
  }, [selectedTeamCode, pbksApiCode]);

  const filteredPlayers = squadData.filter((player) => {
    const lowerTerm = searchTerm.toLowerCase();
    return (
      player.Name?.toLowerCase().includes(lowerTerm) ||
      player.Role?.toLowerCase().includes(lowerTerm)
    );
  });

  const handleTeamSelect = (code) => {
    setSelectedTeamCode(code);
    setSearchTerm('');
  };

  return (
    <div className="squads-page">
      <div className="squads-team-row">
        {teamOrder.map((code) => {
          const team = teamConfig[code];
          return (
            <button
              key={code}
              type="button"
              className={`team-button ${selectedTeamCode === code ? 'active' : ''}`}
              onClick={() => handleTeamSelect(code)}
            >
              <span>{team.name}</span>
            </button>
          );
        })}
      </div>

      <div className="squads-content">
        <div className="squads-header">
          <div>
            <h2>{teamConfig[selectedTeamCode].name}</h2>
            <p className="squad-subtitle">Full squad list for {teamConfig[selectedTeamCode].name}</p>
          </div>
          <UncontrolledSearch
            onSearch={(value) => setSearchTerm(value)}
            label="Search players"
            placeholder="Search player by name or role"
          />
        </div>

        {loading ? (
          <div className="squad-loading">
            <Loader />
            <p>Loading squad...</p>
          </div>
        ) : error ? (
          <ErrorMessage message={error} />
        ) : squadData.length === 0 ? (
          <div className="squad-empty">
            <p>No squad data available for this team yet.</p>
          </div>
        ) : (
          <div className="player-grid">
            {filteredPlayers.length === 0 ? (
              <div className="squad-empty">
                <p>No players match that search term.</p>
              </div>
            ) : (
              filteredPlayers.map((player, index) => (
                <div key={`${player.Name}-${index}`} className="player-card">
                  <div className="player-card-header">
                    <div>
                      <h3 className="player-name">{player.Name}</h3>
                      <p className="player-role">{player.Role}</p>
                    </div>
                    <div className="player-badges">
                      {player.Wicketkeeper === true && <span className="badge keeper">Wicketkeeper</span>}
                      {player.Overseas === true && <span className="badge overseas">Overseas</span>}
                    </div>
                  </div>
                  <p className="player-meta">Nationality: {player.Nationality || 'N/A'}</p>
                  <p className="player-meta">Style: {player.Style || 'N/A'}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Squads;
