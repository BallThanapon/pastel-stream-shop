const catalogService = require('../services/catalog.service');

async function listCatalog(req, res, next) {
  try {
    const { category, search } = req.query;
    const data = await catalogService.getCatalog(category, search);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function getProductDetail(req, res, next) {
  try {
    const product = await catalogService.getProductBySlug(req.params.slug);
    res.status(200).json({
      success: true,
      data: { product },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listCatalog,
  getProductDetail,
};
