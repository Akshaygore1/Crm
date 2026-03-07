import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import { container } from "./di-container.js";
import { createAuthRoutes } from "./routes/auth.routes.js";
import { createPatientRoutes } from "./routes/patient.routes.js";
import { createAppointmentRoutes } from "./routes/appointment.routes.js";
import { createDashboardRoutes } from "./routes/dashboard.routes.js";
import { createDepartmentRoutes } from "./routes/department.routes.js";
import { createTreatmentRoutes } from "./routes/treatment.routes.js";
import { createInvoiceRoutes } from "./routes/invoice.routes.js";
import { createUserRoutes } from "./routes/user.routes.js";
import { createMedicineRoutes } from "./routes/medicine.routes.js";
import { createPrescriptionRoutes } from "./routes/prescription.routes.js";
import { errorHandler } from "./middleware/error-handler.js";
import { requestLogger } from "./middleware/logger.middleware.js";
import { closeDatabase } from "./config/database.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Trust proxy - required when behind nginx/load balancer
app.set("trust proxy", true);

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    credentials: true,
  })
);
app.use(compression());

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Request logging
app.use(requestLogger);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later",
  validate: {
    trustProxy: false, // Disable validation since we're behind nginx in Docker network
  },
});
app.use("/api", limiter);

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API Routes
app.use("/api/auth", createAuthRoutes(container.resolve("authController")));
app.use(
  "/api/patients",
  createPatientRoutes(container.resolve("patientController"))
);
app.use(
  "/api/appointments",
  createAppointmentRoutes(container.resolve("appointmentController"))
);
app.use(
  "/api/dashboard",
  createDashboardRoutes(container.resolve("dashboardController"))
);
app.use(
  "/api/departments",
  createDepartmentRoutes(container.resolve("departmentController"))
);
app.use(
  "/api/treatments",
  createTreatmentRoutes(container.resolve("treatmentController"))
);
app.use(
  "/api/invoices",
  createInvoiceRoutes(container.resolve("invoiceController"))
);
app.use("/api/users", createUserRoutes(container.resolve("userController")));
app.use(
  "/api/medicines",
  createMedicineRoutes(container.resolve("medicineController"))
);
app.use(
  "/api/prescriptions",
  createPrescriptionRoutes(container.resolve("prescriptionController"))
);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ status: "error", message: "Route not found" });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
const server = app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   Healthcare CRM API Server Started   ║
╠════════════════════════════════════════╣
║  Port: ${PORT.toString().padEnd(31)} ║
║  Environment: ${(process.env.NODE_ENV || "development").padEnd(23)} ║
║  Database: Connected                   ║
╚════════════════════════════════════════╝
  `);
});

// Graceful shutdown
const gracefulShutdown = async () => {
  console.log("\nShutting down gracefully...");
  server.close(async () => {
    await closeDatabase();
    console.log("Server closed");
    process.exit(0);
  });

  setTimeout(() => {
    console.error("Forcing shutdown...");
    process.exit(1);
  }, 10000);
};

process.on("SIGTERM", gracefulShutdown);
process.on("SIGINT", gracefulShutdown);
