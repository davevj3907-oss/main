import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import './Dashboard.css';
import { Target, AlertTriangle, Trophy, Download } from 'lucide-react';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard/summary');
        setSummary(res.data.summary);
      } catch (err) {
        console.error('Error fetching dashboard', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const handleExport = async () => {
    try {
      const res = await api.get('/reports/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'esg_report.csv');
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      console.error('Error exporting report', err);
    }
  };

  if (loading) return <div className="page-loading">Loading Dashboard...</div>;
  if (!summary) return <div>Failed to load dashboard</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>ESG Command Center</h1>
        <button onClick={handleExport} className="btn-secondary">
          <Download size={18} /> Export ESG Report
        </button>
      </div>

      <div className="score-overview">
        <div className="score-card main-score">
          <h3>Overall ESG Score</h3>
          <div className="circular-score">
            <svg viewBox="0 0 36 36" className="circular-chart green">
              <path className="circle-bg"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path className="circle"
                strokeDasharray={`${summary.scores.overall}, 100`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <text x="18" y="20.35" className="percentage">{summary.scores.overall}</text>
            </svg>
          </div>
        </div>

        <div className="pillar-scores">
          <div className="pillar-card">
            <h4>Environmental</h4>
            <div className="progress-bar-container">
              <div className="progress-bar env-bar" style={{width: `${summary.scores.environmental}%`}}></div>
            </div>
            <span>{summary.scores.environmental} / 100</span>
          </div>
          <div className="pillar-card">
            <h4>Social</h4>
            <div className="progress-bar-container">
              <div className="progress-bar soc-bar" style={{width: `${summary.scores.social}%`}}></div>
            </div>
            <span>{summary.scores.social} / 100</span>
          </div>
          <div className="pillar-card">
            <h4>Governance</h4>
            <div className="progress-bar-container">
              <div className="progress-bar gov-bar" style={{width: `${summary.scores.governance}%`}}></div>
            </div>
            <span>{summary.scores.governance} / 100</span>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon env"><Target /></div>
          <div className="stat-info">
            <p className="stat-label">Total Emissions</p>
            <h3 className="stat-value">{Number(summary.totalEmissions).toLocaleString()} <span className="unit">kg CO₂e</span></h3>
            <p className="stat-subtext">Target: {Number(summary.targetEmissions).toLocaleString()}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon soc"><Trophy /></div>
          <div className="stat-info">
            <p className="stat-label">Employee Engagement</p>
            <h3 className="stat-value">{summary.totalXp.toLocaleString()} <span className="unit">XP</span></h3>
            <p className="stat-subtext">Across all active challenges</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon gov"><AlertTriangle /></div>
          <div className="stat-info">
            <p className="stat-label">Open Compliance Issues</p>
            <h3 className="stat-value">{summary.openIssues}</h3>
            <p className="stat-subtext text-danger">Requires immediate attention</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
