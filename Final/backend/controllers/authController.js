import { query } from '../config/db.js';
import { comparePassword, generateToken, hashPassword } from '../utils/auth.js';

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find user by email (using parameterized query)
    const result = await query(
      'SELECT * FROM users WHERE email = $1 AND status = $2', 
      [email, 'Active']
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Check password
    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT
    const token = generateToken(user);

    // Send response (excluding password_hash)
    const { password_hash, ...userWithoutPassword } = user;
    
    res.json({
      message: 'Login successful',
      token,
      user: userWithoutPassword
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

export const getMe = async (req, res) => {
  try {
    const result = await query(
      'SELECT id, name, email, role, department_id, status, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error('GetMe error:', error);
    res.status(500).json({ message: 'Server error fetching user profile' });
  }
};

export const register = async (req, res) => {
  try {
    const { name, email, password, requestedRole, department_id } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    // Check if user already exists
    const existingUser = await query('SELECT * FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Do not allow users to choose their own Admin role
    let role = 'Employee';
    if (requestedRole === 'ESG Manager') {
      role = 'ESG Manager';
    }
    
    // Hash password
    const hashedPassword = await hashPassword(password);

    // Insert user
    let insertQuery = '';
    let values = [];

    if (department_id) {
        insertQuery = 'INSERT INTO users (name, email, password_hash, role, department_id) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role, department_id, status, created_at';
        values = [name, email, hashedPassword, role, department_id];
    } else {
        insertQuery = 'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, department_id, status, created_at';
        values = [name, email, hashedPassword, role];
    }

    const result = await query(insertQuery, values);
    const newUser = result.rows[0];

    // Generate JWT
    const token = generateToken(newUser);

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: newUser
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};
