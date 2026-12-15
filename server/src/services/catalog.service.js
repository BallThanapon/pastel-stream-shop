const { pool } = require('../config/db');
const AppError = require('../utils/appError');

async function getCatalog(categorySlug, searchQuery) {
  const [categories] = await pool.execute(
    'SELECT id, name, slug, description, icon_name, badge_color, sort_order FROM categories ORDER BY sort_order ASC, id ASC'
  );

  let productSql = `
    SELECT
      p.id,
      p.category_id,
      c.name AS category_name,
      c.slug AS category_slug,
      p.name,
      p.slug,
      p.short_desc,
      p.description,
      p.accent_color,
      p.pastel_bg,
      p.logo_text,
      p.features_json
    FROM products p
    INNER JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = 1
  `;
  const params = [];

  if (categorySlug && categorySlug !== 'all') {
    productSql += ' AND c.slug = ?';
    params.push(categorySlug);
  }

  if (searchQuery && searchQuery.trim() !== '') {
    productSql += ' AND (p.name LIKE ? OR p.short_desc LIKE ? OR c.name LIKE ?)';
    const keyword = `%${searchQuery.trim()}%`;
    params.push(keyword, keyword, keyword);
  }

  productSql += ' ORDER BY c.sort_order ASC, p.id ASC';

  const [products] = await pool.execute(productSql, params);
  const [plans] = await pool.execute(
    `SELECT id, product_id, plan_name, duration_days, price, original_price, stock, is_popular
     FROM product_plans
     ORDER BY duration_days ASC, price ASC`
  );

  const plansByProduct = {};
  for (const plan of plans) {
    if (!plansByProduct[plan.product_id]) {
      plansByProduct[plan.product_id] = [];
    }
    plansByProduct[plan.product_id].push({
      id: plan.id,
      product_id: plan.product_id,
      plan_name: plan.plan_name,
      duration_days: plan.duration_days,
      price: Number(plan.price),
      original_price: plan.original_price ? Number(plan.original_price) : null,
      stock: plan.stock,
      is_popular: Boolean(plan.is_popular),
    });
  }

  const formattedProducts = products.map((prod) => {
    let features = [];
    if (prod.features_json) {
      features = typeof prod.features_json === 'string'
        ? JSON.parse(prod.features_json)
        : prod.features_json;
    }

    const productPlans = plansByProduct[prod.id] || [];
    const startingPrice = productPlans.length > 0
      ? Math.min(...productPlans.map((pl) => pl.price))
      : 0;

    return {
      id: prod.id,
      category_id: prod.category_id,
      category_name: prod.category_name,
      category_slug: prod.category_slug,
      name: prod.name,
      slug: prod.slug,
      short_desc: prod.short_desc,
      description: prod.description,
      accent_color: prod.accent_color,
      pastel_bg: prod.pastel_bg,
      logo_text: prod.logo_text,
      features,
      starting_price: startingPrice,
      plans: productPlans,
    };
  });

  return {
    categories,
    products: formattedProducts,
  };
}

async function getProductBySlug(slug) {
  const [rows] = await pool.execute(
    `SELECT
      p.id, p.category_id, c.name AS category_name, c.slug AS category_slug,
      p.name, p.slug, p.short_desc, p.description, p.accent_color, p.pastel_bg,
      p.logo_text, p.features_json
     FROM products p
     INNER JOIN categories c ON p.category_id = c.id
     WHERE p.slug = ? AND p.is_active = 1
     LIMIT 1`,
    [slug]
  );

  if (rows.length === 0) {
    throw new AppError('ไม่พบสินค้าที่คุณต้องการ', 404);
  }

  const prod = rows[0];
  const [plans] = await pool.execute(
    `SELECT id, product_id, plan_name, duration_days, price, original_price, stock, is_popular
     FROM product_plans
     WHERE product_id = ?
     ORDER BY duration_days ASC, price ASC`,
    [prod.id]
  );

  const features = prod.features_json
    ? (typeof prod.features_json === 'string' ? JSON.parse(prod.features_json) : prod.features_json)
    : [];

  return {
    ...prod,
    features,
    plans: plans.map((pl) => ({
      ...pl,
      price: Number(pl.price),
      original_price: pl.original_price ? Number(pl.original_price) : null,
      is_popular: Boolean(pl.is_popular),
    })),
  };
}

module.exports = {
  getCatalog,
  getProductBySlug,
};
