const express = require('express');
const orderController = require('../controllers/order.controller');
const { authenticateJWT } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticateJWT);
router.post('/', orderController.createOrder);
router.get('/my', orderController.listMyOrders);

module.exports = router;
