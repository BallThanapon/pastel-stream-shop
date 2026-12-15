const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const env = require('../config/env');
const AppError = require('../utils/appError');

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

async function registerUser({ username, email, password }) {
  if (!username || !email || !password) {
    throw new AppError('กรุณากรอกชื่อผู้ใช้ อีเมล และรหัสผ่านให้ครบถ้วน', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (password.length < 6) {
    throw new AppError('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร', 400);
  }

  const [existing] = await pool.execute(
    'SELECT id FROM users WHERE email = ? LIMIT 1',
    [normalizedEmail]
  );

  if (existing.length > 0) {
    throw new AppError('อีเมลนี้ถูกใช้งานแล้ว กรุณาใช้อีเมลอื่น', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await pool.execute(
    'INSERT INTO users (username, email, password_hash, balance, role) VALUES (?, ?, ?, ?, ?)',
    [username.trim(), normalizedEmail, passwordHash, 0.0, 'user']
  );

  const newUser = {
    id: result.insertId,
    username: username.trim(),
    email: normalizedEmail,
    balance: 0.0,
    role: 'user',
  };

  const token = signToken(newUser);
  return { token, user: newUser };
}

async function loginUser({ email, password }) {
  if (!email || !password) {
    throw new AppError('กรุณากรอกอีเมลและรหัสผ่าน', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const [rows] = await pool.execute(
    'SELECT id, username, email, password_hash, balance, role, created_at FROM users WHERE email = ? LIMIT 1',
    [normalizedEmail]
  );

  if (rows.length === 0) {
    throw new AppError('อีเมลหรือรหัสผ่านไม่ถูกต้อง', 401);
  }

  const userRecord = rows[0];
  const isMatch = await bcrypt.compare(password, userRecord.password_hash);
  if (!isMatch) {
    throw new AppError('อีเมลหรือรหัสผ่านไม่ถูกต้อง', 401);
  }

  const user = {
    id: userRecord.id,
    username: userRecord.username,
    email: userRecord.email,
    balance: Number(userRecord.balance),
    role: userRecord.role,
    created_at: userRecord.created_at,
  };

  const token = signToken(user);
  return { token, user };
}

async function getUserProfile(userId) {
  const [rows] = await pool.execute(
    'SELECT id, username, email, balance, role, created_at FROM users WHERE id = ? LIMIT 1',
    [userId]
  );

  if (rows.length === 0) {
    throw new AppError('ไม่พบข้อมูลผู้ใช้งาน', 404);
  }

  const user = rows[0];
  return {
    ...user,
    balance: Number(user.balance),
  };
}

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
};
