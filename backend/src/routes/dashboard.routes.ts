import { Router } from "express";
import { DashboardController } from "../controllers/dashboard.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

export function createDashboardRoutes(controller: DashboardController): Router {
  const router = Router();

  // All dashboard routes require authentication
  router.use(authenticate);

  // Get dashboard stats (KPIs)
  router.get("/stats", controller.getStats);

  // Get revenue chart data
  router.get("/revenue-chart", controller.getRevenueChart);

  // Get appointment status distribution
  router.get("/appointment-chart", controller.getAppointmentStatusChart);

  // Get today's appointments
  router.get("/today-appointments", controller.getTodayAppointments);

  // Get recent activity
  router.get("/activity", controller.getRecentActivity);

  return router;
}
