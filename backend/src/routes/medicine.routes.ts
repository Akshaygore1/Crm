import { Router } from "express";
import { MedicineController } from "../controllers/medicine.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

export function createMedicineRoutes(controller: MedicineController): Router {
  const router = Router();

  // All routes require authentication
  router.use(authenticate);

  // Get all categories
  router.get("/categories", controller.getCategories);

  // CRUD operations
  router.post("/", controller.create);
  router.get("/", controller.getAll);
  router.get("/:id", controller.getById);
  router.put("/:id", controller.update);
  router.delete("/:id", controller.delete);

  return router;
}
