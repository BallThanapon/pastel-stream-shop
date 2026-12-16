const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/appError');

function authenticateJWT(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('กรุณาเข้าสู่ระบบก่อนทำรายการ (ไม่พบ Token ยืนยันตัวตน)', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.jwt.secret);

    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    console.log(req.user);
    

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง', 401));
    }
    if (error.name === 'JsonWebTokenError') {
      return next(new AppError('Token ไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่', 401));
    }
    next(error);
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('คุณไม่มีสิทธิ์เข้าถึงส่วนนี้', 403));
    }
    next();
  };
}

module.exports = {
  authenticateJWT,
  authorizeRoles,
};
