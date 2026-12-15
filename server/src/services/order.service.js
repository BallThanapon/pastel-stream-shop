const { pool } = require('../config/db');
const AppError = require('../utils/appError');

function generateInstantCredential(slug) {
  const randId = Math.floor(10000 + Math.random() * 90000);
  const pinCode = Math.floor(1000 + Math.random() * 9000);
  const cleanPrefix = (slug || 'vip').split('-')[0];
  const account = `vip.${cleanPrefix}${randId}@pastelstream.club`;
  const info = `Pass: PS#${randId}Th | จอส่วนตัว PIN: ${pinCode}`;
  return { account, info };
}

async function purchasePlan(userId, { planId }) {
  if (!planId) {
    throw new AppError('กรุณาเลือกแพ็กเกจจำนวนวันที่ต้องการซื้อ', 400);
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [planRows] = await connection.execute(
      `SELECT
        pl.id AS plan_id,
        pl.product_id,
        pl.plan_name,
        pl.duration_days,
        pl.price,
        pl.stock,
        p.name AS product_name,
        p.slug AS product_slug,
        p.is_active
       FROM product_plans pl
       INNER JOIN products p ON pl.product_id = p.id
       WHERE pl.id = ?
       FOR UPDATE`,
      [planId]
    );

    if (planRows.length === 0 || !planRows[0].is_active) {
      throw new AppError('ไม่พบแพ็กเกจสินค้าที่เลือก หรือสินค้าปิดการขายชั่วคราว', 404);
    }

    const plan = planRows[0];
    const price = Number(plan.price);

    if (plan.stock <= 0) {
      throw new AppError('ขออภัย แพ็กเกจนี้สินค้าหมดชั่วคราว', 400);
    }

    const [userRows] = await connection.execute(
      'SELECT id, balance FROM users WHERE id = ? FOR UPDATE',
      [userId]
    );

    if (userRows.length === 0) {
      throw new AppError('ไม่พบข้อมูลผู้ใช้งาน', 404);
    }

    const currentBalance = Number(userRows[0].balance);
    if (currentBalance < price) {
      const needed = (price - currentBalance).toFixed(2);
      throw new AppError(`ยอดเงินคงเหลือไม่เพียงพอ (ขาดอีก ${needed} บาท กรุณาเติมเงินก่อนสั่งซื้อ)`, 400);
    }

    await connection.execute(
      'UPDATE users SET balance = balance - ? WHERE id = ?',
      [price, userId]
    );

    await connection.execute(
      'UPDATE product_plans SET stock = stock - 1 WHERE id = ?',
      [plan.plan_id]
    );

    const orderNo = `ORD-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const credential = generateInstantCredential(plan.product_slug);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + Number(plan.duration_days));

    const [orderRes] = await connection.execute(
      `INSERT INTO orders
        (order_no, user_id, product_id, plan_id, product_name, plan_name, duration_days, price, delivered_account, delivered_info, expires_at, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed')`,
      [
        orderNo,
        userId,
        plan.product_id,
        plan.plan_id,
        plan.product_name,
        plan.plan_name,
        plan.duration_days,
        price,
        credential.account,
        credential.info,
        expiresAt,
      ]
    );

    const [updatedUser] = await connection.execute(
      'SELECT balance FROM users WHERE id = ?',
      [userId]
    );

    await connection.commit();

    return {
      remainingBalance: Number(updatedUser[0].balance),
      order: {
        id: orderRes.insertId,
        order_no: orderNo,
        product_name: plan.product_name,
        plan_name: plan.plan_name,
        duration_days: plan.duration_days,
        price,
        delivered_account: credential.account,
        delivered_info: credential.info,
        expires_at: expiresAt,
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

async function getUserOrders(userId) {
  const [rows] = await pool.execute(
    `SELECT
      o.id,
      o.order_no,
      o.product_id,
      o.plan_id,
      o.product_name,
      o.plan_name,
      o.duration_days,
      o.price,
      o.delivered_account,
      o.delivered_info,
      o.expires_at,
      o.status,
      o.created_at,
      p.accent_color,
      p.pastel_bg,
      p.logo_text
     FROM orders o
     LEFT JOIN products p ON o.product_id = p.id
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC`,
    [userId]
  );

  return rows.map((row) => ({
    ...row,
    price: Number(row.price),
  }));
}

module.exports = {
  purchasePlan,
  getUserOrders,
};
