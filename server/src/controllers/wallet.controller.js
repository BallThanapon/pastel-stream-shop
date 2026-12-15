const walletService = require('../services/wallet.service');

async function topup(req, res, next) {
  try {
    const result = await walletService.topupBalance(req.user.id, req.body);
    res.status(200).json({
      success: true,
      message: `เติมเงินสำเร็จ +${result.transaction.amount.toLocaleString()} บาท`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getHistory(req, res, next) {
  try {
    const history = await walletService.getTopupHistory(req.user.id);
    res.status(200).json({
      success: true,
      data: { history },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  topup,
  getHistory,
};
