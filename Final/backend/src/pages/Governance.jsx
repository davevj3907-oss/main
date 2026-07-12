import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import './Governance.css';
import { useAuth } from '../context/AuthContext';
import { BookOpen, AlertCircle, CheckSquare } from 'lucide-react';

const Governance = () => {
  const { user } = useAuth();
  const [policies, setPolicies] = useState([]);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('policies');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [polRes, issRes] = await Promise.all([
        api.get('/governance/policies'),
        api.get('/governance/compliance')
      ]);
      setPolicies(polRes.data.policies);
      setIssues(issRes.data.issues);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAcknowledge = async (id) => {
    try {
      await api.post(`/governance/policies/${id}/acknowledge`);
      fetchData();
    } catch (err) {
      alert('Error acknowledging policy');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="governance-page">
      <div className="page-header">
        <h1>Governance Hub</h1>
        <div className="tabs">
          <button className={`tab ${activeTab === 'policies' ? 'active' : ''}`} onClick={() => setActiveTab('policies')}>
            <BookOpen size={18} /> Policies
          </button>
          <button className={`tab ${activeTab === 'issues' ? 'active' : ''}`} onClick={() => setActiveTab('issues')}>
            <AlertCircle size={18} /> Compliance Issues
          </button>
        </div>
      </div>

      {activeTab === 'policies' && (
        <div className="policies-list">
          {policies.map(p => (
            <div key={p.id} className="policy-card card">
              <div className="policy-header">
                <h2>{p.title}</h2>
                <span className="version-badge">v{p.version}</span>
              </div>
              <div className="policy-content">
                <p>{p.content}</p>
              </div>
              <div className="policy-footer">
                {p.is_acknowledged ? (
                  <button className="btn-secondary" disabled>
                    <CheckSquare size={16} /> Acknowledged
                  </button>
                ) : (
                  <button className="btn-primary" onClick={() => handleAcknowledge(p.id)}>
                    Acknowledge Policy
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'issues' && (
        <div className="issues-section card">
          <h2>Open Compliance Issues</h2>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Title</th>
                  <th>Severity</th>
                  <th>Owner</th>
                  <th>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {issues.map(issue => (
                  <tr key={issue.id} className={issue.is_overdue ? 'row-overdue' : ''}>
                    <td>
                      <span className={`status-badge ${issue.status.replace(' ', '-').toLowerCase()}`}>
                        {issue.status}
                      </span>
                    </td>
                    <td>
                      <strong>{issue.title}</strong>
                      <div className="issue-desc">{issue.description}</div>
                    </td>
                    <td>
                      <span className={`severity-badge ${issue.severity.toLowerCase()}`}>
                        {issue.severity}
                      </span>
                    </td>
                    <td>{issue.owner_name || 'Unassigned'}</td>
                    <td className={issue.is_overdue ? 'text-danger' : ''}>
                      {new Date(issue.due_date).toLocaleDateString()}
                      {issue.is_overdue && ' (Overdue)'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Governance;
