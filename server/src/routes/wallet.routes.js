const express = require('express');
const walletController = require('../controllers/wallet.controller');
const { authenticateJWT } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticateJWT);
router.post('/topup', walletController.topup);
router.get('/history', walletController.getHistory);

module.exports = router;
