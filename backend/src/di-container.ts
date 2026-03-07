import { pool } from "./config/database.js";
import { UserRepository } from "./repositories/user.repository.js";
import { PatientRepository } from "./repositories/patient.repository.js";
import { AppointmentRepository } from "./repositories/appointment.repository.js";
import { DepartmentRepository } from "./repositories/department.repository.js";
import { TreatmentRepository } from "./repositories/treatment.repository.js";
import { InvoiceRepository } from "./repositories/invoice.repository.js";
import { ActivityLogRepository } from "./repositories/activity-log.repository.js";
import { MedicineRepository } from "./repositories/medicine.repository.js";
import { PrescriptionRepository } from "./repositories/prescription.repository.js";
import { AuthService } from "./services/auth.service.js";
import { PatientService } from "./services/patient.service.js";
import { AppointmentService } from "./services/appointment.service.js";
import { DashboardService } from "./services/dashboard.service.js";
import { DepartmentService } from "./services/department.service.js";
import { TreatmentService } from "./services/treatment.service.js";
import { InvoiceService } from "./services/invoice.service.js";
import { UserService } from "./services/user.service.js";
import { MedicineService } from "./services/medicine.service.js";
import { PrescriptionService } from "./services/prescription.service.js";
import { AuthController } from "./controllers/auth.controller.js";
import { PatientController } from "./controllers/patient.controller.js";
import { AppointmentController } from "./controllers/appointment.controller.js";
import { DashboardController } from "./controllers/dashboard.controller.js";
import { DepartmentController } from "./controllers/department.controller.js";
import { TreatmentController } from "./controllers/treatment.controller.js";
import { InvoiceController } from "./controllers/invoice.controller.js";
import { UserController } from "./controllers/user.controller.js";
import { MedicineController } from "./controllers/medicine.controller.js";
import { PrescriptionController } from "./controllers/prescription.controller.js";

class Container {
  private instances = new Map<string, any>();

  register<T>(key: string, factory: () => T): void {
    this.instances.set(key, factory);
  }

  resolve<T>(key: string): T {
    const factory = this.instances.get(key);
    if (!factory) {
      throw new Error(`No factory registered for ${key}`);
    }
    return factory();
  }

  singleton<T>(key: string, factory: () => T): void {
    let instance: T;
    this.instances.set(key, () => {
      if (!instance) {
        instance = factory();
      }
      return instance;
    });
  }
}

export const container = new Container();

// Register database
container.singleton("db", () => pool);

// Register repositories
container.singleton(
  "userRepository",
  () => new UserRepository(container.resolve("db"))
);
container.singleton(
  "patientRepository",
  () => new PatientRepository(container.resolve("db"))
);
container.singleton(
  "appointmentRepository",
  () => new AppointmentRepository(container.resolve("db"))
);
container.singleton(
  "departmentRepository",
  () => new DepartmentRepository(container.resolve("db"))
);
container.singleton(
  "treatmentRepository",
  () => new TreatmentRepository(container.resolve("db"))
);
container.singleton(
  "invoiceRepository",
  () => new InvoiceRepository(container.resolve("db"))
);
container.singleton(
  "activityLogRepository",
  () => new ActivityLogRepository(container.resolve("db"))
);
container.singleton(
  "medicineRepository",
  () => new MedicineRepository(container.resolve("db"))
);
container.singleton(
  "prescriptionRepository",
  () => new PrescriptionRepository(container.resolve("db"))
);

// Register services
container.singleton(
  "authService",
  () => new AuthService(container.resolve("userRepository"))
);
container.singleton(
  "patientService",
  () => new PatientService(container.resolve("patientRepository"))
);
container.singleton(
  "appointmentService",
  () => new AppointmentService(container.resolve("appointmentRepository"))
);
container.singleton(
  "dashboardService",
  () => new DashboardService(container.resolve("db"))
);
container.singleton(
  "departmentService",
  () => new DepartmentService(container.resolve("departmentRepository"))
);
container.singleton(
  "treatmentService",
  () => new TreatmentService(container.resolve("treatmentRepository"))
);
container.singleton(
  "invoiceService",
  () => new InvoiceService(container.resolve("invoiceRepository"))
);
container.singleton(
  "userService",
  () => new UserService(container.resolve("userRepository"))
);
container.singleton(
  "medicineService",
  () => new MedicineService(container.resolve("medicineRepository"))
);
container.singleton(
  "prescriptionService",
  () => new PrescriptionService(container.resolve("prescriptionRepository"))
);

// Register controllers
container.register(
  "authController",
  () => new AuthController(container.resolve("authService"))
);
container.register(
  "patientController",
  () => new PatientController(container.resolve("patientService"))
);
container.register(
  "appointmentController",
  () => new AppointmentController(container.resolve("appointmentService"))
);
container.register(
  "dashboardController",
  () => new DashboardController(container.resolve("dashboardService"))
);
container.register(
  "departmentController",
  () => new DepartmentController(container.resolve("departmentService"))
);
container.register(
  "treatmentController",
  () => new TreatmentController(container.resolve("treatmentService"))
);
container.register(
  "invoiceController",
  () => new InvoiceController(container.resolve("invoiceService"))
);
container.register(
  "userController",
  () => new UserController(container.resolve("userService"))
);
container.register(
  "medicineController",
  () => new MedicineController(container.resolve("medicineService"))
);
container.register(
  "prescriptionController",
  () => new PrescriptionController(container.resolve("prescriptionService"))
);
