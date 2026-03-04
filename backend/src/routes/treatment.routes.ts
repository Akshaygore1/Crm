import { Router } from "express";
import { TreatmentController } from "../controllers/treatment.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

export function createTreatmentRoutes(controller: TreatmentController): Router {
  const router = Router();

  // All routes require authentication
  router.use(authenticate);

  // Get treatment stats
  router.get("/stats", controller.getStats);

  // Get treatments by patient
  router.get("/patient/:patientId", controller.getByPatient);

  // CRUD operations
  router.post("/", controller.create);
  router.get("/", controller.getAll);
  router.get("/:id", controller.getById);
  router.put("/:id", controller.update);
  router.delete("/:id", controller.delete);

  return router;
}
