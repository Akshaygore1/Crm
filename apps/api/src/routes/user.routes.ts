import { Router } from "express";
import { z } from "zod";
import { UserController } from "../controllers/user.controller.js";
import { validate } from "../middleware/validation.middleware.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";

const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum([
      "admin",
      "doctor",
      "receptionist",
      "billing",
      "nurse",
      "staff",
    ]),
    departmentId: z.string().uuid().optional(),
    phone: z.string().optional(),
    specialization: z.string().optional(),
  }),
});

const updateUserSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    role: z
      .enum(["admin", "doctor", "receptionist", "billing", "nurse", "staff"])
      .optional(),
    departmentId: z.string().uuid().nullable().optional(),
    phone: z.string().optional(),
    specialization: z.string().optional(),
    isActive: z.boolean().optional(),
    permissions: z.record(z.any()).optional(),
  }),
});

export function createUserRoutes(userController: UserController): Router {
  const router = Router();

  // All routes require authentication
  router.use(authenticate);

  // Get all users (any authenticated user can list users)
  router.get("/", userController.getUsers);

  // Get single user
  router.get("/:id", userController.getUser);

  // Create user (admin only)
  router.post(
    "/",
    authorize("admin"),
    validate(createUserSchema),
    userController.createUser
  );

  // Update user (admin only)
  router.put(
    "/:id",
    authorize("admin"),
    validate(updateUserSchema),
    userController.updateUser
  );

  // Delete user (admin only)
  router.delete("/:id", authorize("admin"), userController.deleteUser);

  return router;
}
