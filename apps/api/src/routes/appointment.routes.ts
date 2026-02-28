import { Router } from "express";
import { z } from "zod";
import { AppointmentController } from "../controllers/appointment.controller.js";
import { validate } from "../middleware/validation.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js";

const createAppointmentSchema = z.object({
  body: z.object({
    patientId: z.string().uuid(),
    doctorId: z.string().uuid(),
    appointmentDate: z.string(),
    appointmentTime: z.string(),
    duration: z.number().optional(),
    reason: z.string().min(1),
    notes: z.string().optional(),
  }),
});

const updateAppointmentSchema = z.object({
  body: z.object({
    appointmentDate: z.string().optional(),
    appointmentTime: z.string().optional(),
    duration: z.number().optional(),
    status: z
      .enum(["scheduled", "completed", "cancelled", "no-show"])
      .optional(),
    reason: z.string().min(1).optional(),
    notes: z.string().optional(),
  }),
});

export function createAppointmentRoutes(
  appointmentController: AppointmentController
): Router {
  const router = Router();

  // All routes require authentication
  router.use(authenticate);

  router.post(
    "/",
    validate(createAppointmentSchema),
    appointmentController.createAppointment
  );
  router.get("/", appointmentController.getAppointments);
  router.get("/:id", appointmentController.getAppointment);
  router.put(
    "/:id",
    validate(updateAppointmentSchema),
    appointmentController.updateAppointment
  );
  router.delete("/:id", appointmentController.deleteAppointment);

  return router;
}
