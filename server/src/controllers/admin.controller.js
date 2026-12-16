const service = require("../services/admin.service");
const respond = (res, data, status = 200) =>
  res.status(status).json({ success: true, data });
const action = (fn, status) => async (req, res, next) => {
  try {
    respond(res, await fn(req), status);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  dashboard: action(() => service.getDashboard()),
  saveExpense: action((req) => service.saveExpense(req.body), 201),
  catalog: action(() => service.getCatalogAdmin()),
  customers: action(() => service.getCustomers()),
  admins: action(() => service.getAdmins()),
  saveCategory: action(
    (req) => service.saveCategory(req.params.id, req.body),
    201,
  ),
  saveProduct: action(
    (req) => service.saveProduct(req.params.id, req.body),
    201,
  ),
  savePlan: action((req) => service.savePlan(req.params.id, req.body), 201),
  deleteEntity: action(async (req) => {
    await service.remove(req.params.entity, req.params.id);
    return {};
  }),
  createAdmin: action((req) => service.createAdmin(req.body), 201),
  updateAdmin: action(async (req) => {
    await service.updateAdmin(req.params.id, req.body, req.user.id);
    return {};
  }),
  deleteAdmin: action(async (req) => {
    await service.deleteAdmin(req.params.id, req.user.id);
    return {};
  }),
};
