import { Router } from "express";
import { InvoiceController } from "../controllers/invoice.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

export function createInvoiceRoutes(controller: InvoiceController): Router {
  const router = Router();

  // All routes require authentication
  router.use(authenticate);

  // Get invoice stats
  router.get("/stats", controller.getStats);

  // Get invoices by patient
  router.get("/patient/:patientId", controller.getByPatient);

  // Record payment
  router.post("/:id/payment", controller.recordPayment);

  // CRUD operations
  router.post("/", controller.create);
  router.get("/", controller.getAll);
  router.get("/:id", controller.getById);
  router.put("/:id", controller.update);
  router.delete("/:id", controller.delete);

  return router;
}
