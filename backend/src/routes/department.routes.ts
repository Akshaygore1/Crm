import { Router } from "express";
import { DepartmentController } from "../controllers/department.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

export function createDepartmentRoutes(
  controller: DepartmentController
): Router {
  const router = Router();

  // All routes require authentication
  router.use(authenticate);

  // Get all active departments (for dropdowns)
  router.get("/active", controller.getAllActive);

  // CRUD operations
  router.post("/", controller.create);
  router.get("/", controller.getAll);
  router.get("/:id", controller.getById);
  router.put("/:id", controller.update);
  router.delete("/:id", controller.delete);

  return router;
}
