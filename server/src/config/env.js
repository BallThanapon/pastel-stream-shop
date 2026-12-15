require('dotenv').config();

const env = {
  port: Number(process.env.PORT) || 5000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'appuser',
    password: process.env.DB_PASSWORD || 'apppassword123',
    database: process.env.DB_NAME || 'stream_shop_db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'super_secret_pastel_jwt_key_2025',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
};

module.exports = env;
