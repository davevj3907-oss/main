import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import './CarbonTracker.css';
import { useAuth } from '../context/AuthContext';
import { Plus, List } from 'lucide-react';

const CarbonTracker = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [factors, setFactors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('log'); // log, history

  // Form State
  const [formData, setFormData] = useState({
    category: '',
    quantity: '',
    emission_factor_id: '',
    transaction_date: new Date().toISOString().split('T')[0]
  });
  const [submitMsg, setSubmitMsg] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [transRes, factorsRes] = await Promise.all([
        api.get('/carbon/transactions'),
        api.get('/carbon/factors')
      ]);
      setTransactions(transRes.data.transactions);
      setFactors(factorsRes.data.factors);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      // Auto set emission_factor_id based on category selection
      if (name === 'category') {
        const factor = factors.find(f => f.category === value);
        if (factor) newData.emission_factor_id = factor.id;
      }
      return newData;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitMsg({ type: '', text: '' });
    
    try {
      await api.post('/carbon/transactions', {
        ...formData,
        department_id: user.department_id,
        quantity: Number(formData.quantity)
      });
      setSubmitMsg({ type: 'success', text: 'Carbon transaction logged successfully!' });
      setFormData({ ...formData, quantity: '' }); // Reset quantity
      fetchData(); // Refresh list
    } catch (err) {
      setSubmitMsg({ type: 'error', text: err.response?.data?.message || 'Error logging transaction' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  const currentFactor = factors.find(f => f.id === formData.emission_factor_id);
  const previewCalculation = (currentFactor && formData.quantity) 
    ? (Number(formData.quantity) * currentFactor.factor_value).toFixed(2)
    : '0.00';

  return (
    <div className="carbon-tracker">
      <div className="page-header">
        <h1>Carbon Tracker</h1>
        <div className="tabs">
          <button className={`tab ${activeTab === 'log' ? 'active' : ''}`} onClick={() => setActiveTab('log')}>
            <Plus size={18} /> Log Activity
          </button>
          <button className={`tab ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
            <List size={18} /> History
          </button>
        </div>
      </div>

      {activeTab === 'log' && (
        <div className="log-section card">
          <h2>Log New Activity</h2>
          {submitMsg.text && (
            <div className={`alert alert-${submitMsg.type}`}>{submitMsg.text}</div>
          )}
          <form onSubmit={handleSubmit} className="tracker-form">
            <div className="form-group">
              <label>Activity Category</label>
              <select 
                name="category" 
                value={formData.category} 
                onChange={handleInputChange} 
                required
              >
                <option value="">Select Category...</option>
                {factors.map(f => (
                  <option key={f.id} value={f.category}>{f.category}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Quantity {currentFactor && `(${currentFactor.unit})`}</label>
              <input 
                type="number" 
                name="quantity" 
                value={formData.quantity} 
                onChange={handleInputChange} 
                min="0.1" 
                step="0.1" 
                required 
                disabled={!formData.category}
              />
            </div>

            <div className="form-group">
              <label>Date</label>
              <input 
                type="date" 
                name="transaction_date" 
                value={formData.transaction_date} 
                onChange={handleInputChange} 
                required 
              />
            </div>

            <div className="calculation-preview">
              <span>Estimated Emissions:</span>
              <strong>{previewCalculation} kg CO₂e</strong>
            </div>

            <button type="submit" className="btn-primary" disabled={submitting || !formData.category || !formData.quantity}>
              {submitting ? 'Saving...' : 'Log Activity'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="history-section card">
          <h2>Recent Transactions</h2>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Emissions (kg CO₂e)</th>
                  <th>Logged By</th>
                </tr>
              </thead>
              <tbody>
                {transactions.length > 0 ? transactions.map(t => (
                  <tr key={t.id}>
                    <td>{new Date(t.transaction_date).toLocaleDateString()}</td>
                    <td>{t.category}</td>
                    <td>{t.quantity} {t.unit}</td>
                    <td className="highlight-cell">{t.calculated_emissions}</td>
                    <td>{t.created_by_name}</td>
                  </tr>
                )) : (
                  <tr><td colSpan="5" className="text-center">No transactions found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CarbonTracker;
