import { Router } from "express";
import { PrescriptionController } from "../controllers/prescription.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

export function createPrescriptionRoutes(
  controller: PrescriptionController
): Router {
  const router = Router();

  // All routes require authentication
  router.use(authenticate);

  // Get prescriptions by patient
  router.get("/patient/:patientId", controller.getByPatient);

  // CRUD operations
  router.post("/", controller.create);
  router.get("/", controller.getAll);
  router.get("/:id", controller.getById);
  router.put("/:id", controller.update);
  router.delete("/:id", controller.delete);

  return router;
}
