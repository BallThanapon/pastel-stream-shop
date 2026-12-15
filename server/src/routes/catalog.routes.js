const express = require('express');
const catalogController = require('../controllers/catalog.controller');

const router = express.Router();

router.get('/', catalogController.listCatalog);
router.get('/products/:slug', catalogController.getProductDetail);

module.exports = router;
