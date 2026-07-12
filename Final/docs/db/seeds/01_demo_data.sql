-- 01_demo_data.sql
-- We need static UUIDs for easy references, but for a standard seed script without procedural logic, 
-- we can insert with gen_random_uuid() or hardcoded UUIDs. Using hardcoded UUIDs for reliable relationships.

-- Departments
INSERT INTO departments (id, name, code, employee_count) VALUES
('d1000000-0000-0000-0000-000000000000', 'Engineering', 'ENG', 120),
('d2000000-0000-0000-0000-000000000000', 'Operations', 'OPS', 85),
('d3000000-0000-0000-0000-000000000000', 'Marketing', 'MKT', 40);

-- Users
-- Password hash for 'password123' generated with bcrypt (cost 10)
INSERT INTO users (id, name, email, password_hash, role, department_id) VALUES
('u1000000-0000-0000-0000-000000000000', 'Admin User', 'admin@ecosphere.com', '$2a$10$Xm5jXbT/l2k/uL3a.rP9tOn8yqfB3B5v3B.fF8pPj.7.Vz2P/C/L2', 'Admin', NULL),
('u2000000-0000-0000-0000-000000000000', 'Sarah Green', 'sarah@ecosphere.com', '$2a$10$Xm5jXbT/l2k/uL3a.rP9tOn8yqfB3B5v3B.fF8pPj.7.Vz2P/C/L2', 'ESG Manager', 'd1000000-0000-0000-0000-000000000000'),
('u3000000-0000-0000-0000-000000000000', 'John Doe', 'john@ecosphere.com', '$2a$10$Xm5jXbT/l2k/uL3a.rP9tOn8yqfB3B5v3B.fF8pPj.7.Vz2P/C/L2', 'Employee', 'd1000000-0000-0000-0000-000000000000'),
('u4000000-0000-0000-0000-000000000000', 'Emily Chen', 'emily@ecosphere.com', '$2a$10$Xm5jXbT/l2k/uL3a.rP9tOn8yqfB3B5v3B.fF8pPj.7.Vz2P/C/L2', 'Employee', 'd2000000-0000-0000-0000-000000000000');

-- Update department heads
UPDATE departments SET head_user_id = 'u2000000-0000-0000-0000-000000000000' WHERE id = 'd1000000-0000-0000-0000-000000000000';

-- Emission Factors
INSERT INTO emission_factors (id, category, unit, factor_value) VALUES
('e1000000-0000-0000-0000-000000000000', 'Electricity (Grid)', 'kWh', 0.85),
('e2000000-0000-0000-0000-000000000000', 'Business Travel (Air)', 'km', 0.15),
('e3000000-0000-0000-0000-000000000000', 'Commuting (Car)', 'km', 0.20),
('e4000000-0000-0000-0000-000000000000', 'Waste (Landfill)', 'kg', 1.20);

-- Sustainability Goals
INSERT INTO sustainability_goals (department_id, target_emissions, target_date) VALUES
('d1000000-0000-0000-0000-000000000000', 50000.00, '2027-12-31'),
('d2000000-0000-0000-0000-000000000000', 75000.00, '2027-12-31');

-- Carbon Transactions
INSERT INTO carbon_transactions (department_id, created_by, category, quantity, emission_factor_id, calculated_emissions, transaction_date) VALUES
('d1000000-0000-0000-0000-000000000000', 'u2000000-0000-0000-0000-000000000000', 'Electricity (Grid)', 12000, 'e1000000-0000-0000-0000-000000000000', 10200, '2026-06-01'),
('d1000000-0000-0000-0000-000000000000', 'u3000000-0000-0000-0000-000000000000', 'Business Travel (Air)', 5000, 'e2000000-0000-0000-0000-000000000000', 750, '2026-06-15'),
('d2000000-0000-0000-0000-000000000000', 'u4000000-0000-0000-0000-000000000000', 'Waste (Landfill)', 500, 'e4000000-0000-0000-0000-000000000000', 600, '2026-06-20');

-- Challenges
INSERT INTO challenges (id, title, category, description, xp, difficulty, deadline) VALUES
('c1000000-0000-0000-0000-000000000000', 'Bike to Work Week', 'Commuting', 'Commute to work using a bicycle for 5 days.', 500, 'Medium', '2026-08-01'),
('c2000000-0000-0000-0000-000000000000', 'Zero Waste Lunch', 'Waste', 'Bring a zero-waste lunch container for a full week.', 300, 'Easy', '2026-07-31');

-- Badges
INSERT INTO badges (id, name, description, unlock_rule, icon) VALUES
('b1000000-0000-0000-0000-000000000000', 'Eco Warrior', 'Earned 1000 XP in Green Challenges', '1000_xp', 'leaf-icon'),
('b2000000-0000-0000-0000-000000000000', 'Zero Waster', 'Completed the Zero Waste Lunch challenge', 'challenge_c2', 'recycle-icon');

-- Policies
INSERT INTO policies (id, title, content, version) VALUES
('p1000000-0000-0000-0000-000000000000', 'Corporate Travel Policy 2026', 'All flights under 500km must be replaced by train travel.', '1.0');

-- Compliance Issues
INSERT INTO compliance_issues (title, severity, owner_user_id, due_date, status, description, created_by) VALUES
('High Server Room Energy Usage', 'High', 'u2000000-0000-0000-0000-000000000000', '2026-07-20', 'Open', 'Engineering server room has exceeded cooling energy quota.', 'u1000000-0000-0000-0000-000000000000');
