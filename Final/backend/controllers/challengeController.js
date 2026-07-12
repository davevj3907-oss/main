import { query } from '../config/db.js';

export const getChallenges = async (req, res) => {
  try {
    const result = await query(`
      SELECT c.*, 
        EXISTS(SELECT 1 FROM challenge_participations cp WHERE cp.challenge_id = c.id AND cp.user_id = $1) as is_participating
      FROM challenges c
      WHERE c.status = 'Active'
      ORDER BY c.deadline ASC
    `, [req.user.id]);
    res.json({ challenges: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching challenges' });
  }
};

export const joinChallenge = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if already participating
    const checkRes = await query('SELECT id FROM challenge_participations WHERE challenge_id = $1 AND user_id = $2', [id, req.user.id]);
    if (checkRes.rows.length > 0) {
      return res.status(400).json({ message: 'Already participating in this challenge' });
    }

    const result = await query(`
      INSERT INTO challenge_participations (challenge_id, user_id)
      VALUES ($1, $2)
      RETURNING *
    `, [id, req.user.id]);

    res.status(201).json({ participation: result.rows[0], message: 'Joined challenge successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error joining challenge' });
  }
};

export const submitProgress = async (req, res) => {
  try {
    const { id } = req.params; // participation id or challenge id
    const { proof_url } = req.body;
    
    const result = await query(`
      UPDATE challenge_participations 
      SET progress = 100, proof_url = $1, approval_status = 'Pending', completion_date = CURRENT_TIMESTAMP
      WHERE challenge_id = $2 AND user_id = $3
      RETURNING *
    `, [proof_url, id, req.user.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Participation not found' });
    }

    res.json({ participation: result.rows[0], message: 'Progress submitted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error submitting progress' });
  }
};

export const getLeaderboard = async (req, res) => {
  try {
    const result = await query(`
      SELECT u.id, u.name, d.name as department_name, COALESCE(SUM(cp.xp_awarded), 0) as total_xp
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN challenge_participations cp ON u.id = cp.user_id
      GROUP BY u.id, u.name, d.name
      ORDER BY total_xp DESC
      LIMIT 10
    `);
    res.json({ leaderboard: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching leaderboard' });
  }
};
