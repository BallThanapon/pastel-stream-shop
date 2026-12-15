const { pool } = require('../config/db');
const AppError = require('../utils/appError');

const ALLOWED_METHODS = ['promptpay', 'truemoney', 'credit_card', 'voucher'];

async function topupBalance(userId, { amount, method = 'promptpay', referenceCode }) {
  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount) || numericAmount < 10 || numericAmount > 50000) {
    throw new AppError('จำนวนเงินที่เติมต้องอยู่ระหว่าง 10 ถึง 50,000 บาท', 400);
  }

  if (!ALLOWED_METHODS.includes(method)) {
    throw new AppError('ช่องทางการชำระเงินไม่ถูกต้อง', 400);
  }

  const ref = referenceCode && referenceCode.trim() !== ''
    ? referenceCode.trim()
    : `TOP-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [userRows] = await connection.execute(
      'SELECT id, balance FROM users WHERE id = ? FOR UPDATE',
      [userId]
    );

    if (userRows.length === 0) {
      throw new AppError('ไม่พบบัญชีผู้ใช้งาน', 404);
    }

    const [insertRes] = await connection.execute(
      'INSERT INTO topups (user_id, amount, method, reference_code, status) VALUES (?, ?, ?, ?, ?)',
      [userId, numericAmount, method, ref, 'completed']
    );

    await connection.execute(
      'UPDATE users SET balance = balance + ? WHERE id = ?',
      [numericAmount, userId]
    );

    const [updatedUser] = await connection.execute(
      'SELECT balance FROM users WHERE id = ?',
      [userId]
    );

    await connection.commit();

    return {
      balance: Number(updatedUser[0].balance),
      transaction: {
        id: insertRes.insertId,
        amount: numericAmount,
        method,
        reference_code: ref,
        status: 'completed',
      },
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function getTopupHistory(userId) {
  const [rows] = await pool.execute(
    `SELECT id, amount, method, reference_code, status, created_at
     FROM topups
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT 50`,
    [userId]
  );

  return rows.map((item) => ({
    ...item,
    amount: Number(item.amount),
  }));
}

module.exports = {
  topupBalance,
  getTopupHistory,
};
