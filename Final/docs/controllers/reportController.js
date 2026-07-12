import { query } from '../config/db.js';

export const exportReport = async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        d.name as department,
        ct.category as emission_category,
        ct.calculated_emissions as emissions,
        ct.transaction_date as date
      FROM carbon_transactions ct
      JOIN departments d ON ct.department_id = d.id
      ORDER BY ct.transaction_date DESC
    `);

    if (result.rows.length === 0) {
      return res.status(404).send('No data available for export');
    }

    // Very basic CSV generation
    const headers = Object.keys(result.rows[0]).join(',');
    const rows = result.rows.map(row => 
      Object.values(row).map(val => `"${val}"`).join(',')
    ).join('\n');
    
    const csv = `${headers}\n${rows}`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="esg_report.csv"');
    res.send(csv);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error generating report' });
  }
};
