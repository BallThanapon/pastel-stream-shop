const orderService = require('../services/order.service');

async function createOrder(req, res, next) {
  try {
    const result = await orderService.purchasePlan(req.user.id, req.body);
    res.status(201).json({
      success: true,
      message: 'สั่งซื้อแพ็กเกจสำเร็จ! รับข้อมูลเข้าใช้งานได้ทันที',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function listMyOrders(req, res, next) {
  try {
    const orders = await orderService.getUserOrders(req.user.id);
    res.status(200).json({
      success: true,
      data: { orders },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createOrder,
  listMyOrders,
};
