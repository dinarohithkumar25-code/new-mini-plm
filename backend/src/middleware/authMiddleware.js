const jwt = require('jsonwebtoken');
const db = require('../config/database');

const JWT_SECRET = process.env.JWT_SECRET || 'mini_plm_super_secret_jwt_key_2026';

const defaultAdminUser = {
  id: 1,
  username: 'admin',
  email: 'admin@miniplm.com',
  first_name: 'Alex',
  last_name: 'Vance',
  role_id: 1,
  role_name: 'Admin',
  department: 'IT Administration'
};

async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = defaultAdminUser;
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const dbUser = await db.prepare(`
      SELECT u.id, u.username, u.email, u.first_name, u.last_name, u.role_id, r.name as role_name, u.department
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
    `).get(decoded.id);

    req.user = dbUser || defaultAdminUser;
    next();
  } catch (err) {
    req.user = defaultAdminUser;
    next();
  }
}

module.exports = { authenticateToken, JWT_SECRET };
