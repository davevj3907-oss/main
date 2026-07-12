import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import './Challenges.css';
import { useAuth } from '../context/AuthContext';
import { Medal, CheckCircle, Clock } from 'lucide-react';

const Challenges = () => {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [chalRes, leadRes] = await Promise.all([
        api.get('/challenges'),
        api.get('/challenges/leaderboard')
      ]);
      setChallenges(chalRes.data.challenges);
      setLeaderboard(leadRes.data.leaderboard);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (id) => {
    try {
      await api.post(`/challenges/${id}/join`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error joining challenge');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="challenges-page">
      <div className="page-header">
        <h1>Green Challenges</h1>
      </div>

      <div className="challenges-layout">
        <div className="challenges-list">
          <h2>Active Challenges</h2>
          <div className="grid-cards">
            {challenges.map(c => (
              <div key={c.id} className="challenge-card">
                <div className="challenge-header">
                  <span className={`difficulty badge-${c.difficulty.toLowerCase()}`}>{c.difficulty}</span>
                  <span className="xp-badge">+{c.xp} XP</span>
                </div>
                <h3>{c.title}</h3>
                <p className="desc">{c.description}</p>
                <div className="challenge-footer">
                  <div className="deadline">
                    <Clock size={16} /> 
                    <span>{new Date(c.deadline).toLocaleDateString()}</span>
                  </div>
                  {c.is_participating ? (
                    <button className="btn-secondary" disabled>
                      <CheckCircle size={16} /> Joined
                    </button>
                  ) : (
                    <button className="btn-primary" onClick={() => handleJoin(c.id)}>
                      Join Challenge
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="leaderboard-panel card">
          <h2><Medal className="icon-gold" /> Leaderboard</h2>
          <ul className="leaderboard-list">
            {leaderboard.map((u, index) => (
              <li key={u.id} className={`leader-item ${u.id === user.id ? 'current-user' : ''}`}>
                <div className="rank">{index + 1}</div>
                <div className="user-details">
                  <span className="name">{u.name}</span>
                  <span className="dept">{u.department_name}</span>
                </div>
                <div className="xp">{u.total_xp} XP</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Challenges;
