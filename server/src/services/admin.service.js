const bcrypt = require("bcryptjs");
const { pool } = require("../config/db");
const AppError = require("../utils/appError");

const number = (value, fallback = 0) =>
  value === null || value === undefined ? fallback : Number(value);
const clean = (value) => String(value || "").trim();

function required(value, label) {
  if (!clean(value)) throw new AppError(`กรุณาระบุ${label}`, 400);
}

async function getDashboard() {
  console.log('getDashboard......');
  
  const [[summary]] = await pool.query(`SELECT
    (SELECT COALESCE(SUM(price), 0) FROM orders WHERE status = 'completed') AS revenue,
    (SELECT COALESCE(SUM(amount), 0) FROM expenses) AS expense,
    (SELECT COALESCE(SUM(amount), 0) FROM topups WHERE status = 'completed') AS topup_total,
    (SELECT COUNT(*) FROM orders WHERE status = 'completed') AS orders_count,
    (SELECT COUNT(*) FROM users WHERE role = 'user') AS customers_count,
    (SELECT COUNT(*) FROM product_plans WHERE stock <= 0) AS out_of_stock_count`);
  const [bestSellers] =
    await pool.query(`SELECT p.id, p.name, p.logo_text, p.accent_color,
      COUNT(o.id) AS sold_count, COALESCE(SUM(o.price), 0) AS revenue
    FROM products p LEFT JOIN orders o ON o.product_id = p.id AND o.status = 'completed'
    GROUP BY p.id, p.name, p.logo_text, p.accent_color
    ORDER BY sold_count DESC, revenue DESC LIMIT 5`);
  const [recentOrders] =
    await pool.query(`SELECT o.id, o.order_no, o.product_name, o.price, o.created_at,
      u.username, u.email FROM orders o INNER JOIN users u ON u.id = o.user_id
    ORDER BY o.created_at DESC LIMIT 8`);
  const [expenses] = await pool.query(
    "SELECT id, description, amount, expense_date, created_at FROM expenses ORDER BY expense_date DESC, id DESC LIMIT 20",
  );
  return {
    summary: Object.fromEntries(
      Object.entries(summary).map(([key, value]) => [key, number(value)]),
    ),
    bestSellers: bestSellers.map((item) => ({
      ...item,
      sold_count: number(item.sold_count),
      revenue: number(item.revenue),
    })),
    recentOrders: recentOrders.map((item) => ({
      ...item,
      price: number(item.price),
    })),
    expenses: expenses.map((item) => ({
      ...item,
      amount: number(item.amount),
    })),
  };
}

async function saveExpense(data) {
  required(data.description, "รายละเอียดรายจ่าย");
  const amount = Number(data.amount);
  if (!Number.isFinite(amount) || amount <= 0)
    throw new AppError("จำนวนรายจ่ายต้องมากกว่า 0", 400);
  const [result] = await pool.execute(
    "INSERT INTO expenses (description, amount, expense_date) VALUES (?, ?, ?)",
    [
      clean(data.description),
      amount,
      data.expense_date || new Date().toISOString().slice(0, 10),
    ],
  );
  return { id: result.insertId };
}

async function getCatalogAdmin() {
  const [categories] = await pool.query(
    "SELECT * FROM categories ORDER BY sort_order, id",
  );
  const [products] =
    await pool.query(`SELECT p.*, c.name AS category_name FROM products p
    INNER JOIN categories c ON c.id = p.category_id ORDER BY p.id`);
  const [plans] = await pool.query(
    "SELECT * FROM product_plans ORDER BY product_id, duration_days",
  );
  console.log(categories);
  console.log('-----------------------------');
  console.log(products);
  console.log('----------------------------');
  console.log(plans);
  return {
    categories,
    products: products.map((p) => ({
      ...p,
      is_active: Boolean(p.is_active),
      features: [p.features_json],
    })),
    plans: plans.map((p) => ({
      ...p,
      price: number(p.price),
      original_price:
        p.original_price === null ? null : number(p.original_price),
      is_popular: Boolean(p.is_popular),
    })),
  };
}

async function saveCategory(id, data) {
  required(data.name, "ชื่อหมวดหมู่");
  required(data.slug, "slug");
  const values = [
    clean(data.name),
    clean(data.slug),
    clean(data.description) || null,
    clean(data.icon_name) || "LiveTv",
    clean(data.badge_color) || "#FFB5C2",
    Number(data.sort_order) || 0,
  ];
  if (id) {
    await pool.execute(
      "UPDATE categories SET name=?, slug=?, description=?, icon_name=?, badge_color=?, sort_order=? WHERE id=?",
      [...values, id],
    );
    return { id: Number(id) };
  }
  const [result] = await pool.execute(
    "INSERT INTO categories (name,slug,description,icon_name,badge_color,sort_order) VALUES (?,?,?,?,?,?)",
    values,
  );
  return { id: result.insertId };
}

async function saveProduct(id, data) {
  required(data.name, "ชื่อสินค้า");
  required(data.slug, "slug");
  required(data.category_id, "หมวดหมู่");
  required(data.short_desc, "คำอธิบายสั้น");
  const features = Array.isArray(data.features)
    ? data.features.filter(Boolean)
    : [];
  const values = [
    Number(data.category_id),
    clean(data.name),
    clean(data.slug),
    clean(data.short_desc),
    clean(data.description) || null,
    clean(data.accent_color) || "#E56B81",
    clean(data.pastel_bg) || "#FFE5EC",
    clean(data.logo_text) || "VIP",
    JSON.stringify(features),
    data.is_active === false || data.is_active === 0 ? 0 : 1,
  ];
  if (id) {
    await pool.execute(
      "UPDATE products SET category_id=?,name=?,slug=?,short_desc=?,description=?,accent_color=?,pastel_bg=?,logo_text=?,features_json=?,is_active=? WHERE id=?",
      [...values, id],
    );
    return { id: Number(id) };
  }
  const [result] = await pool.execute(
    "INSERT INTO products (category_id,name,slug,short_desc,description,accent_color,pastel_bg,logo_text,features_json,is_active) VALUES (?,?,?,?,?,?,?,?,?,?)",
    values,
  );
  return { id: result.insertId };
}

async function savePlan(id, data) {
  required(data.product_id, "สินค้า");
  required(data.plan_name, "ชื่อแพ็กเกจ");
  const values = [
    Number(data.product_id),
    clean(data.plan_name),
    Number(data.duration_days),
    Number(data.price),
    data.original_price === "" || data.original_price === null
      ? null
      : Number(data.original_price),
    Number(data.stock),
    data.is_popular ? 1 : 0,
  ];
  if (!values[2] || values[3] < 0 || values[6] < 0)
    throw new AppError("ข้อมูลแพ็กเกจไม่ถูกต้อง", 400);
  if (id) {
    await pool.execute(
      "UPDATE product_plans SET product_id=?,plan_name=?,duration_days=?,price=?,original_price=?,stock=?,is_popular=? WHERE id=?",
      [...values, id],
    );
    return { id: Number(id) };
  }
  const [result] = await pool.execute(
    "INSERT INTO product_plans (product_id,plan_name,duration_days,price,original_price,stock,is_popular) VALUES (?,?,?,?,?,?,?)",
    values,
  );
  return { id: result.insertId };
}

async function remove(entity, id) {
  const tables = {
    category: "categories",
    categories: "categories",
    product: "products",
    products: "products",
    plan: "product_plans",
    plans: "product_plans",
  };
  if (!tables[entity]) throw new AppError("ประเภทข้อมูลไม่ถูกต้อง", 400);
  const [result] = await pool.execute(
    `DELETE FROM ${tables[entity]} WHERE id = ?`,
    [id],
  );
  if (!result.affectedRows) throw new AppError("ไม่พบข้อมูล", 404);
}

async function getCustomers() {
  const [customers] =
    await pool.query(`SELECT u.id,u.username,u.email,u.balance,u.created_at,
    COUNT(o.id) AS orders_count, COALESCE(SUM(o.price),0) AS spent
    FROM users u LEFT JOIN orders o ON o.user_id=u.id AND o.status='completed'
    WHERE u.role='user' GROUP BY u.id ORDER BY u.created_at DESC`);
  const [transactions] =
    await pool.query(`SELECT t.id,t.amount,t.method,t.reference_code,t.status,t.created_at,u.username,u.email
    FROM topups t INNER JOIN users u ON u.id=t.user_id ORDER BY t.created_at DESC LIMIT 100`);
  const [orders] =
    await pool.query(`SELECT o.id,o.order_no,o.product_name,o.plan_name,o.price,o.status,o.created_at,u.username,u.email
    FROM orders o INNER JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC LIMIT 100`);
  return {
    customers: customers.map((x) => ({
      ...x,
      balance: number(x.balance),
      spent: number(x.spent),
      orders_count: number(x.orders_count),
    })),
    transactions: transactions.map((x) => ({ ...x, amount: number(x.amount) })),
    orders: orders.map((x) => ({ ...x, price: number(x.price) })),
  };
}

async function getAdmins() {
  const [rows] = await pool.query(
    "SELECT id,username,email,role,created_at FROM users WHERE role='admin' ORDER BY created_at",
  );
  return rows;
}
async function createAdmin(data) {
  required(data.username, "ชื่อผู้ดูแล");
  required(data.email, "อีเมล");
  required(data.password, "รหัสผ่าน");
  if (String(data.password).length < 8)
    throw new AppError("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร", 400);
  const [result] = await pool.execute(
    "INSERT INTO users (username,email,password_hash,balance,role) VALUES (?,?,?,?,?)",
    [
      clean(data.username),
      clean(data.email).toLowerCase(),
      await bcrypt.hash(data.password, 10),
      0,
      "admin",
    ],
  );
  return { id: result.insertId };
}
async function updateAdmin(id, data, currentAdminId) {
  required(data.username, "ชื่อผู้ดูแล");
  required(data.email, "อีเมล");
  if (
    Number(id) === Number(currentAdminId) &&
    data.role &&
    data.role !== "admin"
  )
    throw new AppError("ไม่สามารถลดสิทธิ์บัญชีของตนเอง", 400);
  const params = [clean(data.username), clean(data.email).toLowerCase()];
  let sql = "UPDATE users SET username=?, email=?";
  if (data.password) {
    if (String(data.password).length < 8)
      throw new AppError("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร", 400);
    sql += ", password_hash=?";
    params.push(await bcrypt.hash(data.password, 10));
  }
  sql += " WHERE id=? AND role='admin'";
  params.push(id);
  const [result] = await pool.execute(sql, params);
  if (!result.affectedRows) throw new AppError("ไม่พบผู้ดูแลระบบ", 404);
}
async function deleteAdmin(id, currentAdminId) {
  if (Number(id) === Number(currentAdminId))
    throw new AppError("ไม่สามารถลบบัญชีของตนเอง", 400);
  const [[count]] = await pool.query(
    "SELECT COUNT(*) AS total FROM users WHERE role='admin'",
  );
  if (Number(count.total) <= 1)
    throw new AppError("ต้องมีผู้ดูแลอย่างน้อยหนึ่งบัญชี", 400);
  const [result] = await pool.execute(
    "DELETE FROM users WHERE id=? AND role='admin'",
    [id],
  );
  if (!result.affectedRows) throw new AppError("ไม่พบผู้ดูแลระบบ", 404);
}

module.exports = {
  getDashboard,
  saveExpense,
  getCatalogAdmin,
  saveCategory,
  saveProduct,
  savePlan,
  remove,
  getCustomers,
  getAdmins,
  createAdmin,
  updateAdmin,
  deleteAdmin,
};
