import { query } from '../config/db.js';

export const getTransactions = async (req, res) => {
  try {
    const result = await query(`
      SELECT ct.*, ef.unit, d.name as department_name, u.name as created_by_name
      FROM carbon_transactions ct
      JOIN emission_factors ef ON ct.emission_factor_id = ef.id
      JOIN departments d ON ct.department_id = d.id
      JOIN users u ON ct.created_by = u.id
      ORDER BY ct.transaction_date DESC
    `);
    res.json({ transactions: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching carbon transactions' });
  }
};

export const createTransaction = async (req, res) => {
  try {
    const { department_id, category, quantity, emission_factor_id, transaction_date } = req.body;
    
    // Fetch factor value
    const factorRes = await query('SELECT factor_value FROM emission_factors WHERE id = $1', [emission_factor_id]);
    if (factorRes.rows.length === 0) {
      return res.status(404).json({ message: 'Emission factor not found' });
    }
    
    const calculated_emissions = quantity * factorRes.rows[0].factor_value;

    const result = await query(`
      INSERT INTO carbon_transactions 
      (department_id, created_by, category, quantity, emission_factor_id, calculated_emissions, transaction_date)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [department_id, req.user.id, category, quantity, emission_factor_id, calculated_emissions, transaction_date]);
    
    res.status(201).json({ transaction: result.rows[0], message: 'Transaction created successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating transaction' });
  }
};

export const getFactors = async (req, res) => {
  try {
    const result = await query('SELECT * FROM emission_factors WHERE status = $1', ['Active']);
    res.json({ factors: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching factors' });
  }
};
