import { useState, useEffect } from 'react';

const SEED_DATA = {
  user: { name: 'Alex Johnson', department: 'Operations', role: 'Sustainability Lead', xp: 450 },
  score: 72,
  metrics: {
    environmental: 65,
    social: 80,
    governance: 75,
  },
  emissions: [
    { id: 1, type: 'Electricity', amount: 1500, co2: 600, date: '2023-10-01', department: 'HQ' },
    { id: 2, type: 'Travel', amount: 5000, co2: 800, date: '2023-10-05', department: 'Sales' },
    { id: 3, type: 'Waste', amount: 200, co2: 50, date: '2023-10-10', department: 'Operations' }
  ],
  challenges: [
    { id: 1, title: 'Zero Waste Week', description: 'Produce zero non-recyclable waste in the office.', xp: 100, deadline: '2023-11-01', difficulty: 'Hard', completed: false },
    { id: 2, title: 'Commute Green', description: 'Take public transit, carpool or bike for a week.', xp: 50, deadline: '2023-10-25', difficulty: 'Medium', completed: true },
    { id: 3, title: 'Energy Saver', description: 'Turn off all electronics after work hours.', xp: 25, deadline: '2023-10-20', difficulty: 'Easy', completed: false }
  ],
  policies: [
    { id: 1, title: 'Supplier Code of Conduct 2023', acknowledged: true },
    { id: 2, title: 'Data Privacy & Ethics Policy', acknowledged: false },
    { id: 3, title: 'Workplace Diversity Commitment', acknowledged: false }
  ],
  issues: [
    { id: 1, title: 'Vendor Audit Pending', severity: 'High', owner: 'Legal Team', dueDate: '2023-10-15', status: 'Open' },
    { id: 2, title: 'Diversity Report Delay', severity: 'Medium', owner: 'HR Dept', dueDate: '2023-11-01', status: 'Resolved' },
    { id: 3, title: 'Safety Gear Check', severity: 'Low', owner: 'Facilities', dueDate: '2023-10-20', status: 'Open' }
  ]
};

export function useAppStore() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem('ecosphere_data');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to parse localStorage data", e);
    }
    return SEED_DATA;
  });

  useEffect(() => {
    localStorage.setItem('ecosphere_data', JSON.stringify(data));
  }, [data]);

  const addEmission = (emission) => {
    setData(prev => {
      const newEmissions = [{ ...emission, id: Date.now() }, ...prev.emissions];
      const totalCO2 = newEmissions.reduce((acc, curr) => acc + curr.co2, 0);
      const newScore = Math.max(10, Math.round(100 - (totalCO2 / 100))); // simple dummy formula
      const newEnv = Math.max(10, Math.round(80 - (totalCO2 / 120)));
      return { 
        ...prev, 
        emissions: newEmissions, 
        score: newScore,
        metrics: { ...prev.metrics, environmental: newEnv }
      };
    });
  };

  const completeChallenge = (id) => {
    setData(prev => {
      const challenge = prev.challenges.find(c => c.id === id);
      if (!challenge || challenge.completed) return prev;
      
      const updatedChallenges = prev.challenges.map(c => c.id === id ? { ...c, completed: true } : c);
      return { 
        ...prev, 
        challenges: updatedChallenges, 
        user: { ...prev.user, xp: prev.user.xp + challenge.xp } 
      };
    });
  };

  const acknowledgePolicy = (id) => {
    setData(prev => ({
      ...prev,
      policies: prev.policies.map(p => p.id === id ? { ...p, acknowledged: true } : p)
    }));
  };

  const resolveIssue = (id) => {
    setData(prev => ({
      ...prev,
      issues: prev.issues.map(i => i.id === id ? { ...i, status: 'Resolved' } : i)
    }));
  };

  const resetData = () => {
    setData(SEED_DATA);
  };

  return { data, addEmission, completeChallenge, acknowledgePolicy, resolveIssue, resetData };
}
