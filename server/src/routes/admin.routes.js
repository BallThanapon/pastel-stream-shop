const express = require("express");
const controller = require("../controllers/admin.controller");
const {
  authenticateJWT,
  authorizeRoles,
} = require("../middlewares/auth.middleware");
const router = express.Router();
router.use(authenticateJWT, authorizeRoles("admin"));
router.get("/dashboard", controller.dashboard);
router.post("/expenses", controller.saveExpense);
router.get("/catalog", controller.catalog);
router.get("/customers", controller.customers);
router.get("/admins", controller.admins);
router.post("/categories", controller.saveCategory);
router.put("/categories/:id", controller.saveCategory);
router.post("/products", controller.saveProduct);
router.put("/products/:id", controller.saveProduct);
router.post("/plans", controller.savePlan);
router.put("/plans/:id", controller.savePlan);
router.delete(
  "/:entity(categories|products|plans)/:id",
  controller.deleteEntity,
);
router.post("/admins", controller.createAdmin);
router.put("/admins/:id", controller.updateAdmin);
router.delete("/admins/:id", controller.deleteAdmin);
module.exports = router;
