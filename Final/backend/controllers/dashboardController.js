import { query } from '../config/db.js';

export const getSummary = async (req, res) => {
  try {
    const carbonRes = await query(`
      SELECT SUM(calculated_emissions) as total_emissions
      FROM carbon_transactions
    `);
    
    const targetRes = await query(`
      SELECT SUM(target_emissions) as total_target
      FROM sustainability_goals
      WHERE status = 'Active'
    `);
    
    const issuesRes = await query(`
      SELECT COUNT(*) as open_issues
      FROM compliance_issues
      WHERE status IN ('Open', 'In Progress')
    `);
    
    const participationRes = await query(`
      SELECT SUM(xp_awarded) as total_xp
      FROM challenge_participations
    `);

    // Calculate a mock dynamic score for demo purposes
    const eScore = Math.min(100, Math.max(0, 100 - (carbonRes.rows[0].total_emissions / targetRes.rows[0].total_target * 50 || 0)));
    const sScore = Math.min(100, (participationRes.rows[0].total_xp / 1000) * 100 || 50);
    const gScore = Math.max(0, 100 - (issuesRes.rows[0].open_issues * 10));

    res.json({
      summary: {
        totalEmissions: carbonRes.rows[0].total_emissions || 0,
        targetEmissions: targetRes.rows[0].total_target || 0,
        openIssues: issuesRes.rows[0].open_issues || 0,
        totalXp: participationRes.rows[0].total_xp || 0,
        scores: {
          environmental: Math.round(eScore),
          social: Math.round(sScore),
          governance: Math.round(gScore),
          overall: Math.round((eScore * 0.4) + (sScore * 0.3) + (gScore * 0.3))
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching dashboard summary' });
  }
};

export const getDepartmentRanking = async (req, res) => {
  try {
    const result = await query(`
      SELECT d.id, d.name, 
        COALESCE(SUM(ct.calculated_emissions), 0) as total_emissions
      FROM departments d
      LEFT JOIN carbon_transactions ct ON d.id = ct.department_id
      GROUP BY d.id, d.name
      ORDER BY total_emissions ASC
    `);
    res.json({ rankings: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching department rankings' });
  }
};
