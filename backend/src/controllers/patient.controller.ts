import { Request, Response, NextFunction } from "express";
import { PatientService } from "../services/patient.service.js";
import { ApiResponse } from "../utils/response.js";

export class PatientController {
  constructor(private patientService: PatientService) {}

  createPatient = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const patient = await this.patientService.createPatient(req.body, req.user!.userId);
      return ApiResponse.success(res, patient, "Patient created successfully", 201);
    } catch (error) {
      next(error);
    }
  };

  getPatient = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const patient = await this.patientService.getPatientById(id);
      return ApiResponse.success(res, patient);
    } catch (error) {
      next(error);
    }
  };

  getPatients = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;

      const { patients, total } = await this.patientService.getPatients(page, limit, search);
      return ApiResponse.paginated(res, patients, page, limit, total);
    } catch (error) {
      next(error);
    }
  };

  updatePatient = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const patient = await this.patientService.updatePatient(id, req.body);
      return ApiResponse.success(res, patient, "Patient updated successfully");
    } catch (error) {
      next(error);
    }
  };

  deletePatient = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      await this.patientService.deletePatient(id);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
