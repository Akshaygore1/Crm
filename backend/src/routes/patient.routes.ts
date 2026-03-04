import { Router } from "express";
import { z } from "zod";
import { PatientController } from "../controllers/patient.controller.js";
import { validate } from "../middleware/validation.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js";

const createPatientSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    email: z.string().email().optional(),
    phone: z.string().min(1),
    dateOfBirth: z.string(),
    gender: z.enum(["male", "female", "other"]),
    address: z.string().optional(),
    bloodGroup: z.string().optional(),
    allergies: z.string().optional(),
    emergencyContactName: z.string().min(1),
    emergencyContactPhone: z.string().min(1),
  }),
});

const updatePatientSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    phone: z.string().min(1).optional(),
    dateOfBirth: z.string().optional(),
    gender: z.enum(["male", "female", "other"]).optional(),
    address: z.string().optional(),
    bloodGroup: z.string().optional(),
    allergies: z.string().optional(),
    emergencyContactName: z.string().min(1).optional(),
    emergencyContactPhone: z.string().min(1).optional(),
  }),
});

export function createPatientRoutes(
  patientController: PatientController
): Router {
  const router = Router();

  // All routes require authentication
  router.use(authenticate);

  router.post(
    "/",
    validate(createPatientSchema),
    patientController.createPatient
  );
  router.get("/", patientController.getPatients);
  router.get("/:id", patientController.getPatient);
  router.put(
    "/:id",
    validate(updatePatientSchema),
    patientController.updatePatient
  );
  router.delete("/:id", patientController.deletePatient);

  return router;
}
