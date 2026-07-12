import { query } from '../config/db.js';

export const getPolicies = async (req, res) => {
  try {
    const result = await query(`
      SELECT p.*, 
        EXISTS(SELECT 1 FROM policy_acknowledgements pa WHERE pa.policy_id = p.id AND pa.user_id = $1) as is_acknowledged
      FROM policies p
      WHERE p.status = 'Active'
    `, [req.user.id]);
    res.json({ policies: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching policies' });
  }
};

export const acknowledgePolicy = async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await query(`
      INSERT INTO policy_acknowledgements (policy_id, user_id, status, acknowledged_at)
      VALUES ($1, $2, 'Completed', CURRENT_TIMESTAMP)
      ON CONFLICT (policy_id, user_id) DO UPDATE SET status = 'Completed', acknowledged_at = CURRENT_TIMESTAMP
      RETURNING *
    `, [id, req.user.id]);

    res.json({ acknowledgement: result.rows[0], message: 'Policy acknowledged successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error acknowledging policy' });
  }
};

export const getComplianceIssues = async (req, res) => {
  try {
    const result = await query(`
      SELECT ci.*, u.name as owner_name, cu.name as reporter_name,
      CASE WHEN due_date < CURRENT_DATE AND status IN ('Open', 'In Progress') THEN true ELSE false END as is_overdue
      FROM compliance_issues ci
      LEFT JOIN users u ON ci.owner_user_id = u.id
      LEFT JOIN users cu ON ci.created_by = cu.id
      ORDER BY is_overdue DESC, due_date ASC
    `);
    res.json({ issues: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching compliance issues' });
  }
};

export const reportComplianceIssue = async (req, res) => {
  try {
    const { title, severity, owner_user_id, due_date, description } = req.body;
    
    const result = await query(`
      INSERT INTO compliance_issues (title, severity, owner_user_id, due_date, description, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [title, severity, owner_user_id || null, due_date || null, description, req.user.id]);

    res.status(201).json({ issue: result.rows[0], message: 'Issue reported successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error reporting issue' });
  }
};
