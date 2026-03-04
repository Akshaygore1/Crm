import { Request, Response, NextFunction } from "express";
import { AppointmentService } from "../services/appointment.service.js";
import { ApiResponse } from "../utils/response.js";

export class AppointmentController {
  constructor(private appointmentService: AppointmentService) {}

  createAppointment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const appointment = await this.appointmentService.createAppointment(req.body);
      return ApiResponse.success(res, appointment, "Appointment created successfully", 201);
    } catch (error) {
      next(error);
    }
  };

  getAppointment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const appointment = await this.appointmentService.getAppointmentById(id);
      return ApiResponse.success(res, appointment);
    } catch (error) {
      next(error);
    }
  };

  getAppointments = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        patientId: req.query.patientId as string,
        doctorId: req.query.doctorId as string,
        date: req.query.date as string,
        status: req.query.status as any,
      };

      const { appointments, total } = await this.appointmentService.getAppointments(query);
      return ApiResponse.paginated(res, appointments, query.page, query.limit, total);
    } catch (error) {
      next(error);
    }
  };

  updateAppointment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const appointment = await this.appointmentService.updateAppointment(id, req.body);
      return ApiResponse.success(res, appointment, "Appointment updated successfully");
    } catch (error) {
      next(error);
    }
  };

  deleteAppointment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      await this.appointmentService.deleteAppointment(id);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
