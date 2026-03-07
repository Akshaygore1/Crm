import { Request, Response, NextFunction } from "express";
import { PrescriptionService } from "../services/prescription.service.js";
import { successResponse, paginatedResponse } from "../utils/response.js";

export class PrescriptionController {
  constructor(private prescriptionService: PrescriptionService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user;
      const doctorId = user?.id;

      if (!doctorId) {
        throw new Error("User authentication required");
      }

      const prescription = await this.prescriptionService.createPrescription(
        req.body,
        doctorId
      );
      res
        .status(201)
        .json(successResponse(prescription, "Prescription created successfully"));
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const prescription = await this.prescriptionService.getPrescriptionById(
        req.params.id
      );
      res.json(successResponse(prescription));
    } catch (error) {
      next(error);
    }
  };

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { prescriptions, total } =
        await this.prescriptionService.getPrescriptions(
          {
            page: parseInt(req.query.page as string) || 1,
            limit: parseInt(req.query.limit as string) || 10,
            patientId: req.query.patientId as string,
            doctorId: req.query.doctorId as string,
            startDate: req.query.startDate as string,
            endDate: req.query.endDate as string,
          }
        );

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      res.json(paginatedResponse(prescriptions, page, limit, total));
    } catch (error) {
      next(error);
    }
  };

  getByPatient = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const prescriptions =
        await this.prescriptionService.getPatientPrescriptions(
          req.params.patientId
        );
      res.json(successResponse(prescriptions));
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const prescription = await this.prescriptionService.updatePrescription(
        req.params.id,
        req.body
      );
      res.json(
        successResponse(prescription, "Prescription updated successfully")
      );
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.prescriptionService.deletePrescription(req.params.id);
      res.json(successResponse(null, "Prescription deleted successfully"));
    } catch (error) {
      next(error);
    }
  };
}
