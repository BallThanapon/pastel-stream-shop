const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const env = require('./env');

const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  allowPublicKeyRetrieval: true
});

async function initializeDatabase() {
  let retries = 15;
  while (retries > 0) {
    try {
      const connection = await pool.getConnection();
      await connection.query("SET NAMES 'utf8mb4'");
      await connection.query(`CREATE TABLE IF NOT EXISTS expenses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        description VARCHAR(255) NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        expense_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

      const [existingDemo] = await connection.execute(
        'SELECT id FROM users WHERE email = ? LIMIT 1',
        ['demo@pastelstream.com']
      );

      if (existingDemo.length === 0) {
        const passwordHash = await bcrypt.hash('password123', 10);
        await connection.execute(
          'INSERT INTO users (username, email, password_hash, balance, role) VALUES (?, ?, ?, ?, ?)',
          ['ลูกค้าสายพาสเทล', 'demo@pastelstream.com', passwordHash, 500.0, 'user']
        );
        console.log('[DB] Seeded demo user: demo@pastelstream.com / password123');
      }

      const [existingAdmin] = await connection.execute(
        'SELECT id FROM users WHERE email = ? LIMIT 1',
        ['admin@pastelstream.com']
      );
      if (existingAdmin.length === 0) {
        const passwordHash = await bcrypt.hash('admin1234', 10);
        await connection.execute(
          'INSERT INTO users (username, email, password_hash, balance, role) VALUES (?, ?, ?, ?, ?)',
          ['ผู้ดูแลระบบ', 'admin@pastelstream.com', passwordHash, 0, 'admin']
        );
        console.log('[DB] Seeded admin user: admin@pastelstream.com / admin1234');
      }

      connection.release();
      console.log('[DB] MySQL Connection Pool initialized successfully.');
      return;
    } catch (err) {
      retries -= 1;
      console.log(`[DB] Waiting for MySQL... (${retries} retries left) - ${err.message}`);
      await new Promise((res) => setTimeout(res, 3000));
    }
  }
  throw new Error('Could not connect to MySQL database after multiple retries.');
}

module.exports = {
  pool,
  initializeDatabase,
};
